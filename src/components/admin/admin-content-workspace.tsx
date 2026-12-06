"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { AdminIcon } from "./admin-icon";

export type AdminContentResource = "packages" | "destinations" | "gallery" | "offers" | "blog";
type RecordData = Record<string, unknown>;
type FieldType = "text" | "number" | "textarea" | "list" | "id-list" | "reference" | "json" | "select" | "checkbox" | "date";
type Field = { key: string; label: string; type?: FieldType; required?: boolean; hint?: string; options?: Array<[string, string]>; wide?: boolean };
type ReferenceOption = { id: string; label: string };

const resourceLabels: Record<AdminContentResource, { singular: string; title: string; description: string }> = {
  packages: { singular: "Package", title: "Package Management", description: "Create, price, publish, and maintain tour packages shown on the public website." },
  destinations: { singular: "Destination", title: "Destination Management", description: "Maintain the destinations that appear in the public catalogue and package associations." },
  gallery: { singular: "Gallery item", title: "Travel Gallery", description: "Curate published travel imagery with accessible descriptions and optional content links." },
  offers: { singular: "Offer", title: "Offers & Promotions", description: "Manage approved promotional content and the dates when it is eligible to appear." },
  blog: { singular: "Blog post", title: "Blog Management", description: "Write and publish travel articles with public metadata and search details." },
};

const fields: Record<AdminContentResource, Field[]> = {
  packages: [
    { key: "title", label: "Package name", required: true }, { key: "slug", label: "URL slug", required: true, hint: "Lowercase words separated by hyphens." },
    { key: "category", label: "Category", type: "select", required: true, options: [["domestic", "Domestic"], ["international", "International"], ["pilgrimage", "Pilgrimage"], ["north_east", "North East"], ["group", "Group"]] },
    { key: "destinationIds", label: "Destination IDs", type: "id-list", required: true, hint: "One MongoDB destination ID per line. Use the destination list to find IDs." },
    { key: "durationDays", label: "Duration (days)", type: "number", required: true }, { key: "durationNights", label: "Duration (nights)", type: "number", required: true },
    { key: "startLocation", label: "Starting location" }, { key: "endLocation", label: "Ending location" },
    { key: "priceFromRupees", label: "Starting price (₹)", type: "number", hint: "Optional. Leave blank when the business has not supplied a price." },
    { key: "pricingNote", label: "Price note", type: "textarea", wide: true }, { key: "summary", label: "Short description", type: "textarea", wide: true },
    { key: "description", label: "Description", type: "textarea", wide: true }, { key: "highlights", label: "Highlights (one per line)", type: "list", wide: true },
    { key: "itinerary", label: "Day-wise itinerary (JSON)", type: "json", hint: 'Example: [{"dayNumber":1,"title":"...","description":"...","places":[],"meals":[]}]', wide: true },
    { key: "inclusions", label: "Inclusions (one per line)", type: "list", wide: true }, { key: "exclusions", label: "Exclusions (one per line)", type: "list", wide: true },
    { key: "transportation", label: "Transportation", type: "textarea" }, { key: "accommodation", label: "Accommodation", type: "textarea" },
    { key: "departureDates", label: "Departure dates (JSON)", type: "json", hint: 'Example: [{"startDate":"2027-01-01","endDate":"2027-01-05"}]', wide: true },
    { key: "images", label: "Images (JSON)", type: "json", hint: 'Each image needs altText and either url or storageKey. Example: [{"url":"/images/kashmir.webp","altText":"Dal Lake and snow-covered mountains in Kashmir","sortOrder":0,"isCover":true}]', wide: true },
    { key: "featured", label: "Feature on homepage", type: "checkbox" },
    { key: "status", label: "Publication", type: "select", options: [["draft", "Draft"], ["published", "Published"], ["archived", "Archived"]] },
    { key: "seo", label: "SEO metadata (JSON)", type: "json", wide: true },
  ],
  destinations: [
    { key: "name", label: "Destination name", required: true }, { key: "slug", label: "URL slug", required: true },
    { key: "category", label: "Category", type: "select", required: true, options: [["domestic", "Domestic"], ["international", "International"]] },
    { key: "region", label: "Region", required: true, hint: "Use the approved region key, for example north or north_east." }, { key: "country", label: "Country", required: true },
    { key: "shortDescription", label: "Short description", required: true, type: "textarea", wide: true }, { key: "description", label: "Description", type: "textarea", wide: true },
    { key: "bestTimeToVisit", label: "Best time to visit", type: "textarea", wide: true },
    { key: "attractions", label: "Attractions (JSON)", type: "json", wide: true },
    { key: "images", label: "Images (JSON)", type: "json", hint: 'Each image needs altText and either url or storageKey.', wide: true },
    { key: "relatedDestinationIds", label: "Related destination IDs (one per line)", type: "id-list", wide: true },
    { key: "status", label: "Publication", type: "select", options: [["draft", "Draft"], ["published", "Published"], ["archived", "Archived"]] }, { key: "seo", label: "SEO metadata (JSON)", type: "json", wide: true },
  ],
  gallery: [
    { key: "assetUrl", label: "Image URL", hint: "Use an approved site-relative path or HTTPS asset URL." }, { key: "storageKey", label: "Storage key", hint: "Optional media adapter identifier." },
    { key: "altText", label: "Image description (alt text)", required: true }, { key: "caption", label: "Caption" }, { key: "category", label: "Category" },
    { key: "packageId", label: "Related package", type: "reference" }, { key: "destinationId", label: "Related destination", type: "reference" }, { key: "sortOrder", label: "Display order", type: "number" }, { key: "isPublished", label: "Published on public site", type: "checkbox" },
  ],
  offers: [
    { key: "title", label: "Offer title", required: true }, { key: "slug", label: "URL slug", required: true },
    { key: "validFrom", label: "Valid from", type: "date", required: true }, { key: "validUntil", label: "Valid until", type: "date", required: true },
    { key: "description", label: "Approved offer details", type: "textarea", required: true, wide: true },
    { key: "packageIds", label: "Related package IDs (one per line)", type: "id-list", wide: true }, { key: "image", label: "Image (JSON)", type: "json", wide: true },
    { key: "status", label: "Publication", type: "select", options: [["draft", "Draft"], ["published", "Published"], ["archived", "Archived"]] },
  ],
  blog: [
    { key: "title", label: "Post title", required: true }, { key: "slug", label: "URL slug", required: true }, { key: "category", label: "Category" }, { key: "byline", label: "Byline (if approved)" },
    { key: "excerpt", label: "Summary", type: "textarea", wide: true }, { key: "body", label: "Article content", type: "textarea", required: true, wide: true, hint: "Plain text content. HTML is not rendered." },
    { key: "tags", label: "Tags (one per line)", type: "list", wide: true }, { key: "featuredImage", label: "Featured image (JSON)", type: "json", wide: true },
    { key: "publishedAt", label: "Publication date", type: "date" }, { key: "status", label: "Publication", type: "select", options: [["draft", "Draft"], ["published", "Published"], ["archived", "Archived"]] },
    { key: "seo", label: "SEO metadata (JSON)", type: "json", wide: true },
  ],
};

function labelResource(resource: AdminContentResource) { return resourceLabels[resource]; }
function display(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (Array.isArray(value)) return value.map((item) => typeof item === "object" && item !== null ? String((item as Record<string, unknown>).title ?? (item as Record<string, unknown>).name ?? "") : String(item)).filter(Boolean).join(", ") || "—";
  if (typeof value === "object") return String((value as Record<string, unknown>).title ?? (value as Record<string, unknown>).name ?? "—");
  return String(value);
}

function columnsFor(resource: AdminContentResource): Array<[string, string]> {
  switch (resource) {
    case "packages": return [["title", "Package"], ["category", "Category"], ["destinationIds", "Destinations"], ["status", "Status"], ["updatedAt", "Updated"]];
    case "destinations": return [["name", "Destination"], ["region", "Region"], ["country", "Country"], ["status", "Status"], ["updatedAt", "Updated"]];
    case "gallery": return [["caption", "Caption"], ["altText", "Image description"], ["category", "Category"], ["isPublished", "Published"], ["updatedAt", "Updated"]];
    case "offers": return [["title", "Offer"], ["validFrom", "Starts"], ["validUntil", "Ends"], ["status", "Status"], ["updatedAt", "Updated"]];
    case "blog": return [["title", "Article"], ["category", "Category"], ["byline", "Byline"], ["status", "Status"], ["updatedAt", "Updated"]];
  }
}

function displayCell(value: unknown, key: string) {
  if (key === "updatedAt" || key === "validFrom" || key === "validUntil" || key === "publishedAt") {
    const date = new Date(String(value ?? ""));
    if (!Number.isNaN(date.getTime())) return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(date);
  }
  if (key === "status") return display(value).replaceAll("_", " ");
  if (key === "isPublished") return value ? "Published" : "Draft";
  return display(value);
}

export function AdminContentList({ resource, records, total, page = 1, q = "", status = "all" }: { resource: AdminContentResource; records: RecordData[]; total: number; page?: number; q?: string; status?: string }) {
  const info = labelResource(resource);
  const columns = columnsFor(resource);
  return (
    <section>
      <div className="mb-7 flex flex-col gap-4 border-b border-[#d2d8d4] pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#546252]">Website Content</p>
          <h1 className="font-display text-4xl leading-tight text-[#171d1b] sm:text-5xl">{info.title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#59635e]">{info.description}</p>
        </div>
        <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#183f35] px-5 text-sm font-semibold text-white hover:bg-[#24584a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#183f35]" href={`/admin/${resource}/new`}>
          <span aria-hidden="true" className="text-lg leading-none">+</span> Add {info.singular}
        </Link>
      </div>
      <form className="mb-5 flex flex-col gap-3 rounded-xl border border-[#d2d8d4] bg-white p-4 sm:flex-row" method="get">
        <label className="sr-only" htmlFor="content-search">Search {info.singular.toLowerCase()} records</label><input className="min-h-11 flex-1 rounded-lg border border-[#c7d0cb] px-3 text-sm outline-none focus:border-[#183f35] focus:ring-2 focus:ring-[#183f35]/20" defaultValue={q} id="content-search" name="q" placeholder={`Search ${info.singular.toLowerCase()} records…`} />
        <label className="sr-only" htmlFor="content-status">Filter by publication state</label><select className="min-h-11 rounded-lg border border-[#c7d0cb] px-3 text-sm" defaultValue={status} id="content-status" name="status"><option value="all">All states</option>{resource === "gallery" ? <><option value="published">Published</option><option value="draft">Draft</option></> : <><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></>}</select>
        <button className="min-h-11 rounded-lg bg-[#183f35] px-5 text-sm font-semibold text-white hover:bg-[#24584a]" type="submit">Apply filters</button>
      </form>
      <div className="mb-4 flex items-center justify-between gap-3 text-sm text-[#59635e]"><span>{total} persisted {info.singular.toLowerCase()}{total === 1 ? "" : "s"}</span><span>Page {page}</span></div>
      {records.length ? (
        <div className="overflow-x-auto rounded-xl border border-[#d2d8d4] bg-white">
          <table className="min-w-[760px] w-full border-collapse text-left">
            <thead className="bg-[#eff5f1] text-xs uppercase tracking-wide text-[#546252]"><tr>{columns.map(([, title]) => <th className="px-5 py-4 font-bold" key={title}>{title}</th>)}<th className="px-5 py-4 text-right">Action</th></tr></thead>
            <tbody>{records.map((record) => <tr className="border-t border-[#e4e9e6] text-sm" key={String(record._id)}>{columns.map(([key]) => <td className="max-w-64 truncate px-5 py-4 text-[#414845]" key={key}>{displayCell(record[key], key)}</td>)}<td className="px-5 py-4 text-right"><Link className="font-semibold text-[#183f35] underline-offset-4 hover:underline" href={`/admin/${resource}/${String(record._id)}`}>Edit</Link></td></tr>)}</tbody>
          </table>
        </div>
      ) : (
        <div className="grid min-h-72 place-items-center rounded-xl border border-dashed border-[#aab7b0] bg-white px-6 py-12 text-center">
          <div className="max-w-lg"><span className="mx-auto grid size-14 place-items-center rounded-xl bg-[#eff5f1] text-[#546252]"><AdminIcon className="size-7" name={resource === "packages" ? "package" : resource === "destinations" ? "destination" : resource === "gallery" ? "gallery" : resource === "offers" ? "offer" : "blog"} /></span>
            <h2 className="mt-5 font-display text-2xl text-[#252b29]">No {info.singular.toLowerCase()} records yet</h2><p className="mt-2 text-sm leading-6 text-[#59635e]">This list is connected to MongoDB. Records you create here will be stored and shown according to their publication state.</p>
            <Link className="mt-5 inline-flex min-h-10 items-center rounded-lg border border-[#aab7b0] px-4 text-sm font-semibold text-[#183f35] hover:bg-[#eff5f1]" href={`/admin/${resource}/new`}>Create the first {info.singular.toLowerCase()}</Link>
          </div>
        </div>
      )}
      {page > 1 || records.length === 12 ? <div className="mt-5 flex justify-end gap-2">{page > 1 && <Link className="rounded-lg border border-[#c7d0cb] bg-white px-4 py-2 text-sm" href={`/admin/${resource}?page=${page - 1}`}>Previous</Link>}{records.length === 12 && <Link className="rounded-lg border border-[#c7d0cb] bg-white px-4 py-2 text-sm" href={`/admin/${resource}?page=${page + 1}`}>Next</Link>}</div> : null}
    </section>
  );
}

function initialFieldValue(resource: AdminContentResource, record: RecordData, key: string): string {
  let value: unknown = record[key];
  if (resource === "packages" && key === "durationDays") value = (record.duration as RecordData | undefined)?.days;
  if (resource === "packages" && key === "durationNights") value = (record.duration as RecordData | undefined)?.nights;
  if (resource === "packages" && key === "priceFromRupees") value = typeof record.priceFrom === "number" ? (record.priceFrom / 100).toFixed(2) : "";
  if (key === "isPublished" || key === "featured") return value === true ? "true" : "false";
  if (["validFrom", "validUntil", "publishedAt"].includes(key) && value) return String(value).slice(0, 10);
  if (["destinationIds", "relatedDestinationIds", "packageIds", "highlights", "inclusions", "exclusions", "tags"].includes(key)) {
    const values = Array.isArray(value) ? value : [];
    return values.map((item) => typeof item === "object" && item !== null ? String((item as RecordData)._id ?? "") : String(item)).filter(Boolean).join("\n");
  }
  if (["itinerary", "departureDates", "images", "attractions", "seo", "image", "featuredImage"].includes(key)) return value ? JSON.stringify(value, null, 2) : "";
  if (value === undefined || value === null || value === "") {
    const defaultOption = fields[resource].find((field) => field.key === key)?.options?.[0]?.[0];
    return defaultOption ?? "";
  }
  return String(value);
}

function InputField({ field, value, onChange, destinations, packages }: { field: Field; value: string; onChange: (value: string) => void; destinations: ReferenceOption[]; packages: ReferenceOption[] }) {
  const common = "mt-1.5 w-full rounded-lg border border-[#c7d0cb] bg-white px-3 py-2.5 text-sm text-[#171d1b] outline-none focus:border-[#183f35] focus:ring-2 focus:ring-[#183f35]/20";
  if (field.type === "checkbox") return <label className="flex min-h-12 items-center gap-3 text-sm font-medium text-[#414845]"><input checked={value === "true"} className="size-4 accent-[#183f35]" onChange={(event) => onChange(String(event.target.checked))} type="checkbox" />{field.label}</label>;
  if (field.type === "select") return <select className={common} id={`field-${field.key}`} onChange={(event) => onChange(event.target.value)} required={field.required} value={value || field.options?.[0]?.[0]}>{field.options?.map(([option, label]) => <option key={option} value={option}>{label}</option>)}</select>;
  if (field.type === "reference") {
    const choices = field.key === "packageId" ? packages : destinations;
    return <select className={common} id={`field-${field.key}`} onChange={(event) => onChange(event.target.value)} value={value}><option value="">No association</option>{choices.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>;
  }
  if (field.type === "id-list") {
    const choices = field.key === "packageIds" ? packages : destinations;
    if (!choices.length) return <textarea className={`${common} min-h-28 resize-y font-sans`} id={`field-${field.key}`} onChange={(event) => onChange(event.target.value)} required={field.required} value={value} />;
    return <select className={`${common} min-h-32`} id={`field-${field.key}`} multiple onChange={(event) => onChange(Array.from(event.target.selectedOptions, (option) => option.value).join("\n"))} required={field.required} value={value ? value.split("\n") : []}>{choices.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>;
  }
  if (field.type === "textarea" || field.type === "json" || field.type === "list") return <textarea className={`${common} min-h-28 resize-y font-sans`} id={`field-${field.key}`} onChange={(event) => onChange(event.target.value)} required={field.required} value={value} />;
  return <input className={common} id={`field-${field.key}`} min={field.type === "number" ? 0 : undefined} onChange={(event) => onChange(event.target.value)} required={field.required} step={field.key === "priceFromRupees" ? "0.01" : field.type === "number" ? "1" : undefined} type={field.type === "number" || field.type === "date" ? field.type : "text"} value={value} />;
}

export function AdminContentEditor({ resource, record, isNew, destinations = [], packages = [] }: { resource: AdminContentResource; record: RecordData; isNew: boolean; destinations?: ReferenceOption[]; packages?: ReferenceOption[] }) {
  const router = useRouter();
  const info = labelResource(resource);
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields[resource].map((field) => [field.key, initialFieldValue(resource, record, field.key)])));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const currentFields = useMemo(() => fields[resource], [resource]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setSaving(true);
    const payload: Record<string, unknown> = {};
    try {
      for (const field of currentFields) {
        const value = values[field.key] ?? "";
        if (field.type === "checkbox") payload[field.key] = value === "true";
        else if (field.type === "number") payload[field.key] = value === "" ? "" : Number(value);
        else if (field.type === "list" || field.type === "id-list") payload[field.key] = value.split("\n").map((line) => line.trim()).filter(Boolean);
        else if (field.type === "json") payload[field.key] = value.trim() ? JSON.parse(value) : (field.key === "seo" || field.key === "image" || field.key === "featuredImage" ? undefined : []);
        else payload[field.key] = value;
      }
      if (resource === "packages") payload.duration = { days: Number(values.durationDays), nights: Number(values.durationNights) };
      if (resource === "gallery" && values.packageId) payload.packageId = values.packageId;
      if (resource === "gallery" && values.destinationId) payload.destinationId = values.destinationId;
      const response = await fetch(isNew ? `/api/v1/admin/${resource}` : `/api/v1/admin/${resource}/${String(record._id)}`, {
        method: isNew ? "POST" : "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(payload),
      });
      const result = await response.json() as { success?: boolean; data?: RecordData; error?: { message?: string } };
      if (!response.ok || !result.success) throw new Error(result.error?.message ?? "The record could not be saved.");
      router.push(`/admin/${resource}`); router.refresh();
    } catch (reason) {
      setError(reason instanceof SyntaxError ? "Check that every JSON field contains valid JSON." : reason instanceof Error ? reason.message : "The record could not be saved.");
    } finally { setSaving(false); }
  }

  return <section className="mx-auto max-w-5xl">
    <div className="mb-7 border-b border-[#d2d8d4] pb-7"><Link className="text-sm font-semibold text-[#546252] hover:underline" href={`/admin/${resource}`}>← {info.title}</Link>
      <p className="mb-2 mt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#546252]">{isNew ? "New record" : "Edit record"}</p><h1 className="font-display text-4xl text-[#171d1b] sm:text-5xl">{isNew ? `Add ${info.singular}` : `Edit ${info.singular}`}</h1>
      <p className="mt-3 text-sm leading-6 text-[#59635e]">Changes are validated on the server and saved to MongoDB. Publishing makes content eligible for public display.</p>
    </div>
    <form className="rounded-xl border border-[#d2d8d4] bg-white p-5 sm:p-8" onSubmit={submit}>
      <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">{currentFields.map((field) => <div className={field.wide || field.type === "checkbox" ? "sm:col-span-2" : ""} key={field.key}>
        {field.type === "checkbox" ? <InputField destinations={destinations} packages={packages} field={field} onChange={(value) => setValues((current) => ({ ...current, [field.key]: value }))} value={values[field.key] ?? "false"} /> : <><label className="text-sm font-semibold text-[#303734]" htmlFor={`field-${field.key}`}>{field.label}{field.required ? <span aria-hidden="true" className="text-[#a63b32]"> *</span> : null}</label><InputField destinations={destinations} packages={packages} field={field} onChange={(value) => setValues((current) => ({ ...current, [field.key]: value }))} value={values[field.key] ?? ""} />{field.hint ? <p className="mt-1.5 text-xs leading-5 text-[#78817c]">{field.hint}</p> : null}</>}
      </div>)}</div>
      {error ? <p aria-live="polite" className="mt-5 rounded-lg border border-[#e8b7b2] bg-[#fff4f2] px-4 py-3 text-sm text-[#842b24]">{error}</p> : null}
      <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-[#e4e9e6] pt-5"><Link className="inline-flex min-h-11 items-center rounded-lg border border-[#c7d0cb] px-5 text-sm font-semibold text-[#414845] hover:bg-[#f5fbf7]" href={`/admin/${resource}`}>Cancel</Link><button className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#183f35] px-5 text-sm font-semibold text-white hover:bg-[#24584a] disabled:cursor-wait disabled:opacity-60" disabled={saving} type="submit">{saving ? "Saving…" : "Save changes"}<AdminIcon className="size-4" name="arrow" /></button></div>
    </form>
  </section>;
}
