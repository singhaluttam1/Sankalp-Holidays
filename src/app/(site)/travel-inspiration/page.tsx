import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { listPublicBlogPosts } from "../../../modules/blog/services/public-blog.service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Travel Inspiration", description: "Read travel articles published by Sankalp Holidays.", alternates: { canonical: "/travel-inspiration" } };

type PageProps = { searchParams: Promise<{ page?: string }> };

export default async function TravelInspirationPage({ searchParams }: PageProps) {
  const query = await searchParams; const candidate = Number(query.page ?? 1); const page = Number.isSafeInteger(candidate) && candidate > 0 ? candidate : 1;
  const result = await listPublicBlogPosts({ page, limit: 12 }); const pages = Math.max(1, Math.ceil(result.total / 12));
  return <main className="catalog-page" id="main-content"><section className="catalog-section"><div className="container-shell"><p className="eyebrow">Sankalp Holidays journal</p><h1 className="mt-3 font-display text-5xl text-ink sm:text-6xl">Travel inspiration</h1><p className="section-description mt-4">Articles and travel guidance published by Sankalp Holidays.</p></div></section><section className="catalog-section pt-0"><div className="container-shell">{result.items.length ? <><div className="inspiration-grid">{result.items.map((post) => <Link className="inspiration-card" href={`/blog/${post.slug}`} key={post.id}><div className="inspiration-card__image">{post.featuredImage?.url ? <Image alt={post.featuredImage.altText} className="object-cover" fill sizes="(max-width: 768px) 100vw, 33vw" src={post.featuredImage.url} unoptimized={post.featuredImage.url.startsWith("http")} /> : <div className="grid h-full place-items-center bg-[#e3ebe5] text-sm text-[#546252]">Sankalp Holidays</div>}</div>{post.category ? <p className="eyebrow">{post.category}</p> : null}<h2>{post.title}</h2>{post.excerpt ? <p>{post.excerpt}</p> : null}</Link>)}</div>{pages > 1 ? <nav aria-label="Article pages" className="mt-8 flex justify-center gap-3">{page > 1 ? <Link className="rounded-lg border px-4 py-2" href={`?page=${page - 1}`}>Previous</Link> : null}<span className="px-4 py-2 text-sm">Page {page} of {pages}</span>{page < pages ? <Link className="rounded-lg border px-4 py-2" href={`?page=${page + 1}`}>Next</Link> : null}</nav> : null}</> : <div className="rounded-xl border border-dashed border-[#aab7b0] bg-white p-12 text-center"><h2 className="font-display text-3xl">No articles published</h2><p className="mt-3 text-sm text-[#59635e]">Travel articles will appear here when approved and published.</p></div>}</div></section></main>;
}
