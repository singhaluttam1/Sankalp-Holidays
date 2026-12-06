import assert from "node:assert/strict";
import test from "node:test";
import mongoose, { Types, type PipelineStage } from "mongoose";
import * as databaseConnection from "../src/lib/db/mongoose";
import { toPublicImageReference } from "../src/lib/media/public-image";
import { GET as getDestinationBySlugRoute } from "../src/app/api/v1/destinations/[slug]/route";
import { GET as getPackageBySlugRoute } from "../src/app/api/v1/packages/[slug]/route";
import { parseObjectId, parseObjectIds } from "../src/lib/validation/object-id";
import { RequestValidationError, parsePublicSlug } from "../src/lib/validation/public-query";
import {
  buildPublicDestinationFilter,
} from "../src/modules/destinations/repositories/destination.repository";
import { DestinationModel, destinationSchema } from "../src/modules/destinations/models/destination.model";
import { parsePublicDestinationListQuery } from "../src/modules/destinations/schemas/public-query";
import { PackageModel, packageSchema } from "../src/modules/packages/models/package.model";
import {
  findPublicPackageBySlug,
  listPublicPackages,
  buildPublicPackageBasePipeline,
  buildPublicPackageDetailPipeline,
  buildPublicPackageListPipeline,
  type PublicPackageAggregate,
} from "../src/modules/packages/repositories/package.repository";
import { parsePublicPackageListQuery } from "../src/modules/packages/schemas/public-query";
import { isValidPaise, paiseToRupees, rupeesToPaise } from "../src/modules/packages/schemas/money";
import { toPublicPackageSummary } from "../src/modules/packages/services/package.service";
import * as destinationService from "../src/modules/destinations/services/destination.service";
import * as packageService from "../src/modules/packages/services/package.service";

const validDestination = {
  name: "Kashmir",
  slug: "kashmir",
  category: "domestic",
  region: "north",
  country: "India",
  shortDescription: "A destination overview supplied by the business.",
};

const validPackage = {
  title: "Kashmir tour",
  slug: "kashmir-tour",
  category: "domestic",
  destinationIds: [new Types.ObjectId()],
  duration: { days: 5, nights: 4 },
};

test("destination and package slugs accept valid slugs and reject malformed slugs", () => {
  assert.equal(parsePublicSlug("kashmir-family-tour"), "kashmir-family-tour");
  assert.throws(() => parsePublicSlug("Kashmir Family Tour"), RequestValidationError);
  assert.throws(() => parsePublicSlug("kashmir--tour"), RequestValidationError);
});

test("public image data excludes the internal media storage key", () => {
  const publicImage = toPublicImageReference({
    storageKey: "private/provider/internal-key",
    altText: "Approved public image description",
    sortOrder: 0,
  });

  assert.deepEqual(publicImage, {
    altText: "Approved public image description",
    sortOrder: 0,
  });
  assert.equal("storageKey" in publicImage, false);
});

test("Mongoose schemas validate slug syntax and required destination/package fields", async () => {
  const validDestinationDocument = new DestinationModel(validDestination);
  await assert.doesNotReject(validDestinationDocument.validate());

  const invalidDestination = new DestinationModel({
    ...validDestination,
    slug: "not a slug",
  });
  await assert.rejects(invalidDestination.validate());

  await assert.doesNotReject(new PackageModel(validPackage).validate());
  const invalidPackage = new PackageModel({ ...validPackage, slug: "bad/package" });
  await assert.rejects(invalidPackage.validate());
});

test("schemas declare unique slug indexes and query indexes without enabling automatic index creation", () => {
  const destinationIndexes = destinationSchema.indexes();
  const packageIndexes = packageSchema.indexes();

  assert.ok(destinationIndexes.some(([keys, options]) => keys.slug === 1 && options.unique === true));
  assert.ok(packageIndexes.some(([keys, options]) => keys.slug === 1 && options.unique === true));
  assert.ok(destinationIndexes.some(([keys]) => keys.category === 1 && keys.region === 1 && keys.status === 1));
  assert.ok(packageIndexes.some(([keys]) => keys.destinationIds === 1 && keys.status === 1));
  assert.equal(destinationSchema.options.autoIndex, false);
  assert.equal(packageSchema.options.autoIndex, false);
});

test("public destination filters can only select published records", () => {
  assert.deepEqual(buildPublicDestinationFilter({ category: "domestic", region: "north" }), {
    status: "published",
    category: "domestic",
    region: "north",
  });
  assert.deepEqual(buildPublicDestinationFilter(), { status: "published" });
});

test("destination query supports filters and pagination, and rejects invalid bounds", () => {
  assert.deepEqual(
    parsePublicDestinationListQuery(
      new URLSearchParams("page=2&limit=20&category=international&region=asia"),
    ),
    { page: 2, limit: 20, category: "international", region: "asia" },
  );
  assert.throws(
    () => parsePublicDestinationListQuery(new URLSearchParams("page=0&limit=51")),
    RequestValidationError,
  );
  assert.throws(
    () => parsePublicDestinationListQuery(new URLSearchParams("region=a")),
    RequestValidationError,
  );
});

test("package API price filters convert rupees to integer paise and validate ranges", () => {
  const query = parsePublicPackageListQuery(
    new URLSearchParams(
      "page=2&limit=10&category=pilgrimage&destination=kashmir&minPrice=10000&maxPrice=50000&sort=price_asc",
    ),
  );

  assert.deepEqual(query, {
    page: 2,
    limit: 10,
    sort: "price_asc",
    category: "pilgrimage",
    destinationSlug: "kashmir",
    minPricePaise: 1_000_000,
    maxPricePaise: 5_000_000,
  });
  assert.throws(
    () => parsePublicPackageListQuery(new URLSearchParams("minPrice=50001&maxPrice=50000")),
    RequestValidationError,
  );
  assert.throws(
    () => parsePublicPackageListQuery(new URLSearchParams("minPrice=100.123")),
    RequestValidationError,
  );
});

test("INR conversion is exact and package prices require non-negative safe integer paise", async () => {
  assert.equal(rupeesToPaise("10000"), 1_000_000);
  assert.equal(rupeesToPaise("10000.50"), 1_000_050);
  assert.equal(paiseToRupees(1_000_050), "10000.50");
  assert.equal(isValidPaise(1_000_000), true);
  assert.equal(isValidPaise(100.5), false);
  assert.equal(isValidPaise(-100), false);

  await assert.doesNotReject(new PackageModel({ ...validPackage, priceFrom: 1_000_000 }).validate());
  await assert.rejects(new PackageModel({ ...validPackage, priceFrom: 1_000_000.5 }).validate());
  await assert.rejects(new PackageModel({ ...validPackage, priceFrom: -1 }).validate());
});

test("package schemas reject invalid MongoDB ObjectId references", async () => {
  const document = new PackageModel({ ...validPackage, destinationIds: ["not-an-object-id"] });
  await assert.rejects(document.validate());
  assert.equal(parseObjectId("not-an-object-id"), null);

  const first = new Types.ObjectId();
  const second = new Types.ObjectId();
  assert.deepEqual(parseObjectIds([first, first.toHexString(), "bad", second]), [first, second]);
});

test("package listing and detail aggregation exclude drafts, archives, and unpublished destinations", () => {
  const listFilters = parsePublicPackageListQuery(new URLSearchParams("category=domestic"));
  const listPipeline = buildPublicPackageListPipeline(listFilters);
  const basePipeline = buildPublicPackageBasePipeline({ status: "published" });
  const detailPipeline = buildPublicPackageDetailPipeline("kashmir-tour");
  const lookup = basePipeline.find((stage) => "$lookup" in stage);

  assert.deepEqual(listPipeline[0], { $match: { status: "published", category: "domestic" } });
  assert.equal((detailPipeline[0] as { $match: { status: string } }).$match.status, "published");
  assert.ok(lookup && "$lookup" in lookup);
  if (lookup && "$lookup" in lookup) {
    const lookupPipeline = lookup.$lookup.pipeline;
    assert.ok(JSON.stringify(lookupPipeline).includes('"$status","published"'));
  }
  assert.ok(basePipeline.some((stage) => JSON.stringify(stage).includes('"destinations.0"')));
  assert.ok(listPipeline.some((stage) => "$facet" in stage));
});

test("package repository uses a mocked aggregation and exposes only its projected public fields", async (context) => {
  const destinationId = new Types.ObjectId();
  const packageId = new Types.ObjectId();
  const publishedDestination = {
    _id: destinationId,
    name: "Published destination",
    slug: "published-destination",
    category: "domestic",
    region: "north",
    country: "India",
    shortDescription: "Approved public summary.",
    images: [],
  };
  const aggregateRecord = {
    _id: packageId,
    title: "Published package",
    slug: "published-package",
    category: "domestic",
    summary: "Public summary.",
    duration: { days: 5, nights: 4 },
    priceFrom: 1_000_000,
    currency: "INR",
    images: [],
    featured: false,
    destinations: [publishedDestination],
    status: "published",
    destinationIds: [destinationId],
    createdBy: new Types.ObjectId(),
    updatedBy: new Types.ObjectId(),
  } as unknown as PublicPackageAggregate;
  let capturedPipeline: PipelineStage[] = [];

  context.mock.method(databaseConnection, "connectToDatabase", async () => mongoose);
  context.mock.method(
    PackageModel,
    "aggregate",
    ((pipeline: PipelineStage[]) => {
      capturedPipeline = pipeline;
      return Promise.resolve([{ data: [aggregateRecord], metadata: [{ total: 1 }] }]);
    }) as unknown as typeof PackageModel.aggregate,
  );

  const query = parsePublicPackageListQuery(new URLSearchParams("category=domestic&page=1&limit=12"));
  const result = await listPublicPackages(query);
  const publicRecord = toPublicPackageSummary(result.items[0]);

  assert.equal(result.total, 1);
  assert.equal(publicRecord.priceFrom, 1_000_000);
  assert.equal(publicRecord.destinations[0]?.slug, "published-destination");
  assert.equal("status" in publicRecord, false);
  assert.equal("createdBy" in publicRecord, false);
  assert.equal("updatedBy" in publicRecord, false);
  assert.equal("destinationIds" in publicRecord, false);
  assert.equal((capturedPipeline[0] as { $match: { status: string } }).$match.status, "published");
  assert.ok(JSON.stringify(capturedPipeline).includes('"$status","published"'));
});

test("package detail repository mock returns a record only through the published detail query", async (context) => {
  const aggregateRecord = {
    _id: new Types.ObjectId(),
    title: "Published package",
    slug: "published-package",
    category: "domestic",
    duration: { days: 5, nights: 4 },
    currency: "INR",
    images: [],
    featured: false,
    highlights: [],
    itinerary: [],
    inclusions: [],
    exclusions: [],
    departureDates: [],
    destinations: [],
  } as unknown as PublicPackageAggregate;
  let capturedPipeline: PipelineStage[] = [];

  context.mock.method(databaseConnection, "connectToDatabase", async () => mongoose);
  context.mock.method(
    PackageModel,
    "aggregate",
    ((pipeline: PipelineStage[]) => {
      capturedPipeline = pipeline;
      return Promise.resolve([aggregateRecord]);
    }) as unknown as typeof PackageModel.aggregate,
  );

  const record = await findPublicPackageBySlug("published-package");
  assert.equal(record?.slug, "published-package");
  assert.deepEqual(capturedPipeline[0], {
    $match: { slug: "published-package", status: "published" },
  });
  assert.ok(capturedPipeline.some((stage) => JSON.stringify(stage).includes('"destinations.0"')));
});

test("a package linked only to unpublished destinations is hidden by the public detail query", async (context) => {
  let capturedPipeline: PipelineStage[] = [];

  context.mock.method(databaseConnection, "connectToDatabase", async () => mongoose);
  context.mock.method(
    PackageModel,
    "aggregate",
    ((pipeline: PipelineStage[]) => {
      capturedPipeline = pipeline;
      return Promise.resolve([]);
    }) as unknown as typeof PackageModel.aggregate,
  );

  const result = await packageService.getPublishedPackageBySlug("package-with-private-destination");
  assert.equal(result, null);
  assert.equal((capturedPipeline[0] as { $match: { status: string } }).$match.status, "published");
  assert.ok(JSON.stringify(capturedPipeline).includes('"$status","published"'));
  assert.ok(capturedPipeline.some((stage) => JSON.stringify(stage).includes('"destinations.0"')));
});

test("destination detail route rejects invalid slugs and returns the valid public detail shape", async (context) => {
  let receivedSlug: string | undefined;
  const destinationData = {
    id: new Types.ObjectId().toHexString(),
    name: "Kashmir",
    slug: "kashmir",
    category: "domestic" as const,
    region: "north",
    country: "India",
    shortDescription: "Approved summary.",
    images: [],
    description: "Approved description.",
    attractions: [],
    relatedDestinations: [],
    packages: [],
  };

  context.mock.method(destinationService, "getPublishedDestinationBySlug", async (slug: string) => {
    receivedSlug = slug;
    return destinationData;
  });

  const invalid = await getDestinationBySlugRoute(new Request("http://localhost/api/v1/destinations/Kashmir%20Trip"), {
    params: Promise.resolve({ slug: "Kashmir Trip" }),
  });
  assert.equal(invalid.status, 400);
  assert.equal(receivedSlug, undefined);

  const valid = await getDestinationBySlugRoute(new Request("http://localhost/api/v1/destinations/kashmir"), {
    params: Promise.resolve({ slug: "kashmir" }),
  });
  assert.equal(valid.status, 200);
  assert.equal(receivedSlug, "kashmir");
  assert.equal((await valid.json() as { data: { slug: string } }).data.slug, "kashmir");
});

test("package detail route rejects invalid slugs and returns the valid public detail shape", async (context) => {
  let receivedSlug: string | undefined;
  const destination = {
    id: new Types.ObjectId().toHexString(),
    name: "Kashmir",
    slug: "kashmir",
    category: "domestic" as const,
    region: "north",
    country: "India",
    shortDescription: "Approved summary.",
    images: [],
  };
  const packageData = {
    id: new Types.ObjectId().toHexString(),
    title: "Kashmir tour",
    slug: "kashmir-tour",
    category: "domestic" as const,
    duration: { days: 5, nights: 4 },
    currency: "INR" as const,
    images: [],
    featured: false,
    destinations: [destination],
    highlights: [],
    itinerary: [],
    inclusions: [],
    exclusions: [],
    departureDates: [],
    relatedPackages: [],
  };

  context.mock.method(packageService, "getPublishedPackageBySlug", async (slug: string) => {
    receivedSlug = slug;
    return packageData;
  });

  const invalid = await getPackageBySlugRoute(new Request("http://localhost/api/v1/packages/Kashmir%20Tour"), {
    params: Promise.resolve({ slug: "Kashmir Tour" }),
  });
  assert.equal(invalid.status, 400);
  assert.equal(receivedSlug, undefined);

  const valid = await getPackageBySlugRoute(new Request("http://localhost/api/v1/packages/kashmir-tour"), {
    params: Promise.resolve({ slug: "kashmir-tour" }),
  });
  assert.equal(valid.status, 200);
  assert.equal(receivedSlug, "kashmir-tour");
  assert.equal((await valid.json() as { data: { slug: string } }).data.slug, "kashmir-tour");
});
