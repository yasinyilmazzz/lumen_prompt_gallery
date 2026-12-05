import Link from "next/link";

export default function Footer() {
  return (
    <footer id="site-footer" className="mt-20 border-t border-black/[0.07] bg-white">
      <div id="site-footer-grid" className="mx-auto grid max-w-[1600px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div id="site-footer-brand">
          <p id="site-footer-brand-name" className="font-display text-2xl font-semibold tracking-tight">
            LUMEN
          </p>
          <p id="site-footer-brand-desc" className="mt-3 max-w-xs text-sm leading-relaxed text-neutral-500">
            A curated AI visual prompt library. Discover cinematic imagery and copy the exact
            prompts behind every frame.
          </p>
        </div>
        <nav id="site-footer-nav-discover" aria-label="Discover">
          <p id="site-footer-nav-discover-heading" className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
            Discover
          </p>
          <ul id="site-footer-nav-discover-list" className="mt-4 space-y-2.5 text-sm font-medium text-neutral-700">
            <li id="site-footer-item-explore"><Link id="site-footer-link-explore" className="hover:text-black" href="/explore">Explore all</Link></li>
            <li id="site-footer-item-male"><Link id="site-footer-link-male" className="hover:text-black" href="/male">Male models</Link></li>
            <li id="site-footer-item-female"><Link id="site-footer-link-female" className="hover:text-black" href="/female">Female models</Link></li>
            <li id="site-footer-item-featured"><Link id="site-footer-link-featured" className="hover:text-black" href="/explore?featured=1">Featured</Link></li>
          </ul>
        </nav>
        <nav id="site-footer-nav-library" aria-label="Library">
          <p id="site-footer-nav-library-heading" className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
            Library
          </p>
          <ul id="site-footer-nav-library-list" className="mt-4 space-y-2.5 text-sm font-medium text-neutral-700">
            <li id="site-footer-item-models"><Link id="site-footer-link-models" className="hover:text-black" href="/models">Models</Link></li>
            <li id="site-footer-item-categories"><Link id="site-footer-link-categories" className="hover:text-black" href="/categories">Categories</Link></li>
            <li id="site-footer-item-tags"><Link id="site-footer-link-tags" className="hover:text-black" href="/tags">Tags</Link></li>
          </ul>
        </nav>
        <nav id="site-footer-nav-studio" aria-label="Studio">
          <p id="site-footer-nav-studio-heading" className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
            Studio
          </p>
          <ul id="site-footer-nav-studio-list" className="mt-4 space-y-2.5 text-sm font-medium text-neutral-700">
            <li id="site-footer-item-about"><Link id="site-footer-link-about" className="hover:text-black" href="/about">About</Link></li>
          </ul>
        </nav>
      </div>
      <div id="site-footer-bottom" className="border-t border-black/[0.06]">
        <div id="site-footer-bottom-inner" className="mx-auto flex max-w-[1600px] flex-col gap-2 px-4 py-5 text-xs text-neutral-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p id="site-footer-copyright">© {new Date().getFullYear()} LUMEN — AI Visual Prompt Library</p>
          <p id="site-footer-tagline">Crafted frames · Copyable prompts · Consistent models</p>
        </div>
      </div>
    </footer>
  );
}
