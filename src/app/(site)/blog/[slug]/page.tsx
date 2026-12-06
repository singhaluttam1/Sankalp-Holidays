import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicBlogPost } from "../../../../modules/blog/services/public-blog.service";

export const dynamic = "force-dynamic";
type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params; const post = await getPublicBlogPost(slug);
  if (!post) return { title: "Article not found" };
  const seo = post.seo as { title?: string; description?: string } | undefined;
  return { title: seo?.title || post.title, description: seo?.description || post.excerpt, alternates: { canonical: `/blog/${post.slug}` }, robots: { index: true, follow: true } };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params; const post = await getPublicBlogPost(slug); if (!post) notFound();
  return <main className="catalog-page" id="main-content"><article className="container-shell max-w-4xl py-14 sm:py-20"><Link className="text-sm font-semibold text-[#355849] hover:underline" href="/travel-inspiration">← Travel inspiration</Link><header className="mt-8"><p className="eyebrow">{post.category || "Travel inspiration"}</p><h1 className="mt-3 font-display text-5xl leading-tight text-ink sm:text-6xl">{post.title}</h1>{post.excerpt ? <p className="mt-5 max-w-3xl text-lg leading-8 text-[#59635e]">{post.excerpt}</p> : null}<p className="mt-4 text-sm text-[#78817c]">{post.byline ? `${post.byline} · ` : ""}{post.publishedAt ? new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(new Date(post.publishedAt)) : ""}</p></header>{post.featuredImage?.url ? <div className="relative mt-8 aspect-[16/8] overflow-hidden rounded-xl"><Image alt={post.featuredImage.altText} className="object-cover" fill sizes="(max-width: 768px) 100vw, 900px" src={post.featuredImage.url} unoptimized={post.featuredImage.url.startsWith("http")} priority /></div> : null}<div className="mt-8 whitespace-pre-wrap text-base leading-8 text-[#414845]">{post.body}</div></article></main>;
}
