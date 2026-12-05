import { getGeneratorModelMeta } from "@/lib/generator-models";

type Props = {
  model: string | null | undefined;
  size?: number;
  className?: string;
  id?: string;
};

export function GeneratorModelIcon({ model, size = 16, className = "", id }: Props) {
  const meta = getGeneratorModelMeta(model);
  if (!meta) return null;

  const svgId = id || `generator-model-icon-${meta.value}`;

  switch (meta.value) {
    case "gpt":
      return (
        <svg
          id={svgId}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 2.75a4.5 4.5 0 0 0-3.9 2.25L4.4 11.4a4.5 4.5 0 0 0 0 4.5l2.2 3.8a4.5 4.5 0 0 0 3.9 2.25h3a4.5 4.5 0 0 0 3.9-2.25l2.2-3.8a4.5 4.5 0 0 0 0-4.5L15.9 5A4.5 4.5 0 0 0 12 2.75Z" />
          <path d="M12 7v10M7.7 9.5l8.6 5M16.3 9.5l-8.6 5" />
        </svg>
      );
    case "nano-banana":
      return (
        <svg
          id={svgId}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M4.5 16.5c4.5 2.5 11.5 1 14.5-6 .8-1.9.9-3.8.2-5.2-.9 2.6-2.9 5-5.7 6.5-3.2 1.7-6.6 2-9 1.2-.8-.3-1.4.4-1.2 1.2.2.9.6 1.8 1.2 2.3Z" />
          <path d="M18.5 5.3 19.7 3.5" />
          <path d="M7.5 6.5 8.2 4.5 8.9 6.5 10.9 7.2 8.9 7.9 8.2 9.9 7.5 7.9 5.5 7.2 7.5 6.5Z" />
        </svg>
      );
    case "midjourney":
      return (
        <svg
          id={svgId}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 4v12" />
          <path d="M12 4c3.8 2.4 6 6.2 6 11H12" />
          <path d="M12 7.5C9.2 9.4 7.5 12 7.5 15H12" />
          <path d="M3 18c2 1.4 4.5 1.4 6.5 0 2 1.4 4.5 1.4 6.5 0 2 1.4 3.5 1.2 5 0" />
        </svg>
      );
    case "flux":
      return (
        <svg
          id={svgId}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M4 17 12 4l8 13H4Z" />
          <path d="M8.5 17 12 11l3.5 6" />
          <path d="M2 20h20" />
        </svg>
      );
    case "muse":
      return (
        <svg
          id={svgId}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M4 18V7.5a1 1 0 0 1 1.7-.7L12 13l6.3-6.2A1 1 0 0 1 20 7.5V18" />
          <path d="M12 4v3.5" />
          <circle cx="12" cy="17.5" r="1.5" />
        </svg>
      );
    case "grok":
      return (
        <svg
          id={svgId}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="8" />
          <path d="M5 19 19 5" />
          <path d="M10.5 8.5c2.2-1 4.8.2 5.3 2.5" />
        </svg>
      );
    case "others":
    default:
      return (
        <svg
          id={svgId}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 3 14.2 8.8 20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z" />
          <path d="M19 4v3M20.5 5.5h-3" />
        </svg>
      );
  }
}

export function GeneratorModelBadge({
  model,
  id,
  showLabel = true,
}: {
  model: string | null | undefined;
  id?: string;
  showLabel?: boolean;
}) {
  const meta = getGeneratorModelMeta(model);
  if (!meta) return null;

  const badgeId = id || `generator-model-badge-${meta.value}`;

  return (
    <span
      id={badgeId}
      title={`Generated with ${meta.label}`}
      className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
    >
      <GeneratorModelIcon id={`${badgeId}-icon`} model={meta.value} size={14} className="shrink-0 text-black" />
      {showLabel && <span id={`${badgeId}-label`}>{meta.label}</span>}
    </span>
  );
}
