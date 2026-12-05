import Image from "next/image";
import Link from "next/link";
import Gallery from "@/components/Gallery";
import { ModelAvatar, SectionHeading, ViewAllLink } from "@/components/ui";
import { getCategories, getCategoryCounts, getGalleryItems, getModelCounts, getModels } from "@/lib/queries";

export const revalidate = 60;

export default async function HomePage() {
  const [featured, latest, models, categories, catCounts, modelCounts] = await Promise.all([
    getGalleryItems({ featured: true }, 8),
    getGalleryItems({}, 12),
    getModels(),
    getCategories(),
    getCategoryCounts(),
    getModelCounts(),
  ]);

  const heroImages = [...featured, ...latest]
    .flatMap((card) => (card.images[0] ? [card.images[0]] : []))
    .slice(0, 5);
  const visualCount = latest.reduce((sum, card) => sum + card.images.length, 0);
  const maleModels = models.filter((m) => m.gender === "male");
  const femaleModels = models.filter((m) => m.gender === "female");

  return (
    <div id="home-page">
      {/* ================= HERO ================= */}
      <section id="home-hero-section" className="relative overflow-hidden border-b border-black/[0.07] bg-[#101012] text-white">
        <div id="home-hero-grid" className="mx-auto grid max-w-[1600px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:py-20">
          <div id="home-hero-content" className="fade-up relative z-10">
            <p id="home-hero-eyebrow" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
              <span id="home-hero-eyebrow-dot" className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              AI Visual Prompt Library
            </p>
            <h1 id="home-hero-title" className="mt-6 font-display text-[clamp(2.6rem,6vw,4.8rem)] font-medium leading-[1.02] tracking-tight">
              Every frame,
              <br id="home-hero-title-break" />
              <span id="home-hero-title-accent" className="italic text-[#d9b67c]">
                every prompt.
              </span>
            </h1>
            <p id="home-hero-description" className="mt-5 max-w-md text-[15px] leading-relaxed text-white/65">
              Discover cinematic AI visuals built on consistent models. Open any image, study the
              exact prompt — and copy it in one click.
            </p>
            <div id="home-hero-actions" className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                id="home-hero-explore-link"
                href="/explore"
                className="rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-neutral-200"
              >
                Explore the library
              </Link>
              <Link
                id="home-hero-models-link"
                href="/models"
                className="rounded-full border border-white/20 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-white hover:bg-white/10"
              >
                Meet the models
              </Link>
            </div>
            <dl id="home-hero-stats" className="mt-10 flex gap-8 text-sm">
              <div id="home-hero-stat-visuals">
                <dt id="home-hero-stat-visuals-label" className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                  Visuals
                </dt>
                <dd id="home-hero-stat-visuals-value" className="mt-1 font-display text-2xl">
                  {visualCount}+
                </dd>
              </div>
              <div id="home-hero-stat-models">
                <dt id="home-hero-stat-models-label" className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                  Models
                </dt>
                <dd id="home-hero-stat-models-value" className="mt-1 font-display text-2xl">
                  {models.length}
                </dd>
              </div>
              <div id="home-hero-stat-categories">
                <dt id="home-hero-stat-categories-label" className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                  Categories
                </dt>
                <dd id="home-hero-stat-categories-value" className="mt-1 font-display text-2xl">
                  {categories.length}
                </dd>
              </div>
            </dl>
          </div>

          {/* hero collage */}
          <div id="home-hero-collage" className="fade-up stagger-1 relative hidden grid-cols-3 gap-3 lg:grid" aria-hidden="true">
            {heroImages.slice(0, 3).map((img, i) => (
              <div
                id={`home-hero-collage-item-${i}`}
                key={img.imageId}
                className={`overflow-hidden rounded-2xl ${i === 1 ? "mt-10" : i === 2 ? "-mt-4" : ""}`}
              >
                <Image
                  id={`home-hero-collage-img-${i}`}
                  src={img.imageUrl}
                  alt=""
                  width={400}
                  height={560}
                  priority={i === 0}
                  className="h-72 w-full object-cover xl:h-80"
                />
              </div>
            ))}
            <div id="home-hero-collage-banner" className="col-span-3 mt-1 flex items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.05] p-4 backdrop-blur">
              <div id="home-hero-collage-avatars" className="flex -space-x-3">
                {models.slice(0, 4).map((m, idx) => (
                  <span id={`home-hero-collage-avatar-wrap-${idx}`} key={m.id} className="overflow-hidden rounded-full ring-2 ring-[#101012]">
                    <ModelAvatar id={`home-hero-collage-avatar-${idx}`} src={m.imageUrl} name={m.name} size={36} />
                  </span>
                ))}
              </div>
              <p id="home-hero-collage-caption" className="text-[13px] leading-snug text-white/70">
                Consistent characters across every shoot —{" "}
                <span id="home-hero-collage-caption-strong" className="font-semibold text-white">
                  one model, infinite stories.
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <div id="home-sections-container" className="mx-auto max-w-[1600px] space-y-20 px-4 py-14 sm:px-6">
        {/* ================= FEATURED ================= */}
        {featured.length > 0 && (
          <section id="home-featured-section" aria-labelledby="featured">
            <SectionHeading
              id="featured"
              eyebrow="Curator's selection"
              title="Featured frames"
              hint="Hand-picked shoots with the strongest prompts in the library."
              action={<ViewAllLink id="home-featured-view-all" href="/explore?featured=1">All featured</ViewAllLink>}
            />
            <Gallery id="home-featured-gallery" items={featured} eagerCount={4} />
          </section>
        )}

        {/* ================= CATEGORIES ================= */}
        <section id="home-categories-section" aria-labelledby="categories">
          <SectionHeading
            id="categories"
            eyebrow="Browse by mood"
            title="Categories"
            hint="From haute couture to night-city travel — every shelf is a new aesthetic."
            action={<ViewAllLink id="home-categories-view-all" href="/categories">All categories</ViewAllLink>}
          />
          <div id="home-categories-grid" className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {categories.slice(0, 8).map((cat, i) => (
              <Link
                id={`home-category-card-${cat.slug}`}
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className={`group relative overflow-hidden rounded-2xl bg-neutral-900 text-white ${
                  i === 0 ? "col-span-2 row-span-2 min-h-[280px] sm:min-h-[340px]" : "min-h-[150px] sm:min-h-[164px]"
                }`}
              >
                {cat.coverImageUrl && (
                  <Image
                    id={`home-category-card-img-${cat.slug}`}
                    src={cat.coverImageUrl}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    loading="lazy"
                    className="object-cover opacity-80 transition duration-500 group-hover:scale-[1.04] group-hover:opacity-70"
                  />
                )}
                <div id={`home-category-card-overlay-${cat.slug}`} className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" aria-hidden="true" />
                <div id={`home-category-card-body-${cat.slug}`} className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <p id={`home-category-card-title-${cat.slug}`} className={`font-display font-medium tracking-tight ${i === 0 ? "text-2xl sm:text-3xl" : "text-lg"}`}>
                    {cat.name}
                  </p>
                  <p id={`home-category-card-count-${cat.slug}`} className="mt-1 text-xs font-medium text-white/70">
                    {catCounts[cat.slug] ?? 0} visuals
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ================= MODELS ================= */}
        <section id="home-models-section" aria-labelledby="models" className="grid gap-10 lg:grid-cols-2">
          <div id="home-models-male-column">
            <SectionHeading
              id="models"
              eyebrow="Male muse"
              title="Alex's world"
              action={<ViewAllLink id="home-male-view-all" href="/male">Male gallery</ViewAllLink>}
            />
            <div id="home-models-male-list" className="space-y-4">
              {maleModels.map((m) => (
                <Link
                  id={`home-male-model-${m.slug}`}
                  key={m.id}
                  href={`/models/${m.slug}`}
                  className="group flex items-center gap-5 rounded-3xl border border-black/[0.07] bg-white p-5 transition hover:border-black/25 hover:shadow-[0_16px_40px_rgba(0,0,0,0.07)]"
                >
                  <ModelAvatar id={`home-male-model-avatar-${m.slug}`} src={m.imageUrl} name={m.name} size={88} />
                  <div id={`home-male-model-info-${m.slug}`} className="min-w-0 flex-1">
                    <p id={`home-male-model-name-${m.slug}`} className="font-display text-xl font-medium">
                      {m.name}
                    </p>
                    <p id={`home-male-model-desc-${m.slug}`} className="clamp-2 mt-1 text-sm leading-relaxed text-neutral-500">
                      {m.description}
                    </p>
                    <p id={`home-male-model-count-${m.slug}`} className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#9a6b2f]">
                      {modelCounts[m.slug] ?? 0} visuals →
                    </p>
                  </div>
                </Link>
              ))}
              {maleModels.length === 0 && (
                <p id="home-male-models-empty" className="text-sm text-neutral-500">
                  No male models yet.
                </p>
              )}
            </div>
          </div>
          <div id="home-models-female-column">
            <SectionHeading
              id="home-female-heading"
              eyebrow="Female muse"
              title="Emma's world"
              action={<ViewAllLink id="home-female-view-all" href="/female">Female gallery</ViewAllLink>}
            />
            <div id="home-models-female-list" className="space-y-4">
              {femaleModels.map((m) => (
                <Link
                  id={`home-female-model-${m.slug}`}
                  key={m.id}
                  href={`/models/${m.slug}`}
                  className="group flex items-center gap-5 rounded-3xl border border-black/[0.07] bg-white p-5 transition hover:border-black/25 hover:shadow-[0_16px_40px_rgba(0,0,0,0.07)]"
                >
                  <ModelAvatar id={`home-female-model-avatar-${m.slug}`} src={m.imageUrl} name={m.name} size={88} />
                  <div id={`home-female-model-info-${m.slug}`} className="min-w-0 flex-1">
                    <p id={`home-female-model-name-${m.slug}`} className="font-display text-xl font-medium">
                      {m.name}
                    </p>
                    <p id={`home-female-model-desc-${m.slug}`} className="clamp-2 mt-1 text-sm leading-relaxed text-neutral-500">
                      {m.description}
                    </p>
                    <p id={`home-female-model-count-${m.slug}`} className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#9a6b2f]">
                      {modelCounts[m.slug] ?? 0} visuals →
                    </p>
                  </div>
                </Link>
              ))}
              {femaleModels.length === 0 && (
                <p id="home-female-models-empty" className="text-sm text-neutral-500">
                  No female models yet.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ================= LATEST ================= */}
        <section id="home-latest-section" aria-labelledby="latest">
          <SectionHeading
            id="latest"
            eyebrow="Fresh from the studio"
            title="Latest additions"
            hint="The newest prompts and frames added to the collection."
            action={<ViewAllLink id="home-latest-view-all" href="/explore">Explore all</ViewAllLink>}
          />
          <Gallery id="home-latest-gallery" items={latest} eagerCount={0} />
        </section>

        {/* ================= CTA ================= */}
        <section id="home-cta-section" className="overflow-hidden rounded-3xl bg-[#101012] px-6 py-14 text-center text-white sm:px-12">
          <p id="home-cta-eyebrow" className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d9b67c]">
            Start creating
          </p>
          <h2 id="home-cta-title" className="mx-auto mt-3 max-w-xl font-display text-[clamp(1.8rem,4vw,2.8rem)] font-medium leading-tight">
            Find a frame you love. Copy the prompt. Make it yours.
          </h2>
          <div id="home-cta-actions" className="mt-8 flex flex-wrap justify-center gap-3">
            <Link id="home-cta-browse-link" href="/explore" className="rounded-full bg-white px-7 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200">
              Browse all visuals
            </Link>
            <Link id="home-cta-editorial-link" href="/categories/editorial" className="rounded-full border border-white/25 px-7 py-3 text-sm font-semibold transition hover:bg-white/10">
              Editorial picks
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
