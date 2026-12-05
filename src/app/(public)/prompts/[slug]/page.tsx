import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import Gallery from "@/components/Gallery";
import { GeneratorModelBadge } from "@/components/GeneratorModelIcon";
import ShareButtons from "@/components/ShareButtons";
import ZoomableImage from "@/components/ZoomableImage";
import { SectionHeading, TagBadge } from "@/components/ui";
import { CLOUDINARY_SIZES } from "@/lib/cloudinary";
import { getPromptBySlug, getRelatedPrompts } from "@/lib/queries";
import { siteUrl, timeAgo, truncate } from "@/lib/utils";
import { db } from "@/db";
import { prompts } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPromptBySlug(slug).catch(() => null);
  if (!data) return { title: "Prompt not found" };
  const { prompt, model, category } = data;
  const title = prompt.seoTitle || `${prompt.title} AI Image Prompt`;
  const description =
    prompt.seoDescription ||
    truncate(
      `${prompt.title} — a ${category?.name ?? "curated"} AI image prompt${model ? ` featuring ${model.name}` : ""}. View and copy the exact prompt.`,
      160
    );
  const cover = data.images[0];
  return {
    title,
    description,
    alternates: { canonical: `${siteUrl()}/prompts/${prompt.slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      ...(cover ? { images: [{ url: cover.imageUrl, alt: cover.altText || prompt.title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(cover ? { images: [cover.imageUrl] } : {}),
    },
  };
}

export default async function PromptPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPromptBySlug(slug).catch(() => null);
  if (!data) notFound();
  const { prompt, model, category, images, tags } = data;

  // Fire-and-forget view counter (analytics-ready)
  db.update(prompts)
    .set({ viewCount: sql`${prompts.viewCount} + 1` })
    .where(eq(prompts.id, prompt.id))
    .catch(() => {});

  const related = await getRelatedPrompts(prompt.id, prompt.categoryId, 8).catch(() => []);
  const [cover, ...rest] = images;
  const generatorModels = [
    ...new Set(images.map((img) => img.generatorModel).filter((m): m is string => Boolean(m))),
  ];

  return (
    <div id="prompt-detail-page" className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:py-12">
      {/* breadcrumbs */}
      <nav id="prompt-detail-breadcrumb" aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] text-neutral-500">
        <Link id="prompt-detail-breadcrumb-home" href="/" className="hover:text-black">
          Home
        </Link>
        <span id="prompt-detail-breadcrumb-sep-1" aria-hidden="true">/</span>
        <Link id="prompt-detail-breadcrumb-explore" href="/explore" className="hover:text-black">
          Explore
        </Link>
        {category && (
          <>
            <span id="prompt-detail-breadcrumb-sep-2" aria-hidden="true">/</span>
            <Link id="prompt-detail-breadcrumb-category" href={`/categories/${category.slug}`} className="hover:text-black">
              {category.name}
            </Link>
          </>
        )}
        <span id="prompt-detail-breadcrumb-sep-3" aria-hidden="true">/</span>
        <span id="prompt-detail-breadcrumb-current" className="font-medium text-black" aria-current="page">
          {prompt.title}
        </span>
      </nav>

      <div id="prompt-detail-grid" className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr] xl:gap-14">
        {/* ------- images ------- */}
        <div id="prompt-detail-images-column" className="min-w-0">
          {cover ? (
            <ZoomableImage
              id="prompt-detail-cover-image"
              src={cover.imageUrl}
              alt={cover.altText || prompt.title}
              width={cover.width || 960}
              height={cover.height || 1200}
              sizes={CLOUDINARY_SIZES.detail}
              priority
              roundedClassName="rounded-3xl"
            />
          ) : (
            <div id="prompt-detail-no-images" className="grid h-96 place-items-center rounded-3xl bg-neutral-100 text-sm text-neutral-500">
              No images yet
            </div>
          )}
          {rest.length > 0 && (
            <div id="prompt-detail-gallery-grid" className="mt-4 grid grid-cols-2 gap-4">
              {rest.map((img, idx) => (
                <div id={`prompt-detail-extra-image-wrap-${idx}`} key={img.id} className="relative">
                  <ZoomableImage
                    id={`prompt-detail-extra-image-${idx}`}
                    src={img.imageUrl}
                    alt={img.altText || prompt.title}
                    width={img.width || 640}
                    height={img.height || 800}
                    sizes="(max-width: 1024px) 50vw, 30vw"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ------- prompt panel ------- */}
        <div id="prompt-detail-info-column" className="min-w-0">
          <div id="prompt-detail-top-bar" className="flex flex-wrap items-center justify-between gap-2">
            <div id="prompt-detail-badges-left" className="flex flex-wrap items-center gap-2">
              {category && (
                <Link
                  id="prompt-detail-category-badge"
                  href={`/categories/${category.slug}`}
                  className="rounded-full bg-black px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
                >
                  {category.name}
                </Link>
              )}
              {model && (
                <Link
                  id="prompt-detail-model-badge"
                  href={`/models/${model.slug}`}
                  className="rounded-full border border-black/12 bg-white px-3.5 py-1.5 text-xs font-semibold transition hover:border-black"
                >
                  {model.name} · {model.gender}
                </Link>
              )}
              {prompt.featured && (
                <span id="prompt-detail-featured-badge" className="rounded-full bg-[#f3e7d3] px-3.5 py-1.5 text-xs font-semibold text-[#9a6b2f]">
                  ★ Featured
                </span>
              )}
            </div>
            {generatorModels.length > 0 && (
              <div id="prompt-detail-generator-models" className="ml-auto flex flex-wrap items-center gap-1.5">
                {generatorModels.map((gm) => (
                  <GeneratorModelBadge key={gm} id={`prompt-detail-generator-${gm}`} model={gm} />
                ))}
              </div>
            )}
          </div>

          <h1 id="prompt-detail-title" className="mt-4 font-display text-[clamp(1.9rem,3.5vw,2.8rem)] font-medium leading-tight tracking-tight">
            {prompt.title}
          </h1>
          <p id="prompt-detail-meta" className="mt-2 text-[13px] text-neutral-400">
            Published {timeAgo(prompt.publishedAt ?? prompt.createdAt)}
            {prompt.copyCount > 0 && <> · Copied {prompt.copyCount}×</>}
          </p>

          {/* prompt block */}
          <div id="prompt-detail-prompt-card" className="mt-6 overflow-hidden rounded-2xl border border-black/10 bg-[#141416]">
            <div id="prompt-detail-prompt-header" className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <p id="prompt-detail-prompt-label" className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">
                Text-to-image prompt
              </p>
              <span id="prompt-detail-prompt-char-count" className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/70">
                {prompt.prompt.length} chars
              </span>
            </div>
            <p id="prompt-detail-prompt-text" className="prompt-body whitespace-pre-wrap px-5 py-5 text-neutral-100">
              {prompt.prompt}
            </p>
            <div id="prompt-detail-prompt-actions" className="flex flex-col gap-2 border-t border-white/10 p-4 sm:flex-row">
              <div id="prompt-detail-copy-wrapper" className="flex-1">
                <CopyButton id="prompt-detail-copy-button" text={prompt.prompt} promptId={prompt.id} label="Copy Prompt" size="lg" variant="light" />
              </div>
            </div>
          </div>

          {/* negative prompt */}
          {prompt.negativePrompt && (
            <div id="prompt-detail-negative-card" className="mt-4 overflow-hidden rounded-2xl border border-black/10 bg-white">
              <p id="prompt-detail-negative-label" className="border-b border-black/[0.07] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                Negative prompt
              </p>
              <p id="prompt-detail-negative-text" className="prompt-body whitespace-pre-wrap px-5 py-4 text-neutral-700">
                {prompt.negativePrompt}
              </p>
              <div id="prompt-detail-negative-actions" className="px-4 pb-4">
                <CopyButton id="prompt-detail-copy-negative-button" text={prompt.negativePrompt} label="Copy negative" size="md" variant="outline" />
              </div>
            </div>
          )}

          {/* meta grid */}
          <dl id="prompt-detail-meta-grid" className="mt-6 grid grid-cols-2 gap-3">
            {model && (
              <div id="prompt-detail-meta-model" className="rounded-2xl border border-black/[0.07] bg-white p-4">
                <dt id="prompt-detail-meta-model-label" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                  Model
                </dt>
                <dd id="prompt-detail-meta-model-value" className="mt-1.5">
                  <Link id="prompt-detail-meta-model-link" href={`/models/${model.slug}`} className="text-sm font-semibold hover:underline">
                    {model.name}
                  </Link>
                </dd>
              </div>
            )}
            {category && (
              <div id="prompt-detail-meta-category" className="rounded-2xl border border-black/[0.07] bg-white p-4">
                <dt id="prompt-detail-meta-category-label" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                  Category
                </dt>
                <dd id="prompt-detail-meta-category-value" className="mt-1.5">
                  <Link id="prompt-detail-meta-category-link" href={`/categories/${category.slug}`} className="text-sm font-semibold hover:underline">
                    {category.name}
                  </Link>
                </dd>
              </div>
            )}
          </dl>

          {/* tags */}
          {tags.length > 0 && (
            <div id="prompt-detail-tags" className="mt-5 flex flex-wrap gap-2">
              {tags.map((t) => (
                <TagBadge key={t.slug} id={`prompt-detail-tag-${t.slug}`} slug={t.slug} name={t.name} />
              ))}
            </div>
          )}

          {/* share */}
          <ShareButtons
            id="prompt-detail-share"
            title={prompt.title}
            url={`${siteUrl()}/prompts/${prompt.slug}`}
            imageUrl={cover?.imageUrl}
          />
        </div>
      </div>

      {/* ------- related ------- */}
      {related.length > 0 && (
        <section id="prompt-detail-related-section" className="mt-16" aria-labelledby="related">
          <SectionHeading
            id="related"
            eyebrow="Keep discovering"
            title="Related visuals"
            hint={category ? `More from ${category.name} and beyond.` : "More frames you may love."}
          />
          <Gallery id="prompt-detail-related-gallery" items={related} eagerCount={0} />
        </section>
      )}

      <script
        id="prompt-detail-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ImageObject",
            name: prompt.title,
            description: truncate(prompt.prompt, 200),
            ...(cover ? { contentUrl: cover.imageUrl, thumbnailUrl: cover.thumbnailUrl || cover.imageUrl } : {}),
            author: { "@type": "Organization", name: "LUMEN" },
          }),
        }}
      />
    </div>
  );
}
