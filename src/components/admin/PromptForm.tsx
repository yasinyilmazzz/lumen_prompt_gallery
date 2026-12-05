"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addImageToPrompt,
  deleteImage,
  moveImage,
  updateImage,
  upsertPrompt,
  type StagedImageInput,
} from "@/lib/admin-actions";
import { GENERATOR_MODELS, type GeneratorModelValue } from "@/lib/generator-models";
import type { Category, Image as ImageRow, Model, Prompt } from "@/db/schema";

type Props = {
  mode: "create" | "edit";
  initial?: Prompt;
  initialImages?: ImageRow[];
  initialTagNames?: string[];
  models: Model[];
  categories: Category[];
  allTagNames: string[];
};

type StagedImageItem = StagedImageInput & {
  tempId: string;
};

const inputCls =
  "w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-black";
const labelCls = "text-[13px] font-semibold text-neutral-700";

function slugifyLive(v: string): string {
  return v
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

async function uploadImageFile(file: File): Promise<{
  imageUrl: string;
  width: number | null;
  height: number | null;
  cloudinaryPublicId: string | null;
}> {
  const configRes = await fetch("/api/admin/upload");
  const config = (await configRes.json()) as {
    configured?: boolean;
    signature?: string;
    timestamp?: number;
    apiKey?: string;
    cloudName?: string;
    folder?: string;
  };

  if (config.configured && config.signature && config.cloudName && config.apiKey && config.timestamp) {
    const cloudForm = new FormData();
    cloudForm.set("file", file);
    cloudForm.set("api_key", config.apiKey);
    cloudForm.set("timestamp", String(config.timestamp));
    cloudForm.set("signature", config.signature);
    cloudForm.set("folder", config.folder ?? "lumen");
    const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`, {
      method: "POST",
      body: cloudForm,
    });
    const cloudData = (await cloudRes.json()) as {
      secure_url?: string;
      public_id?: string;
      width?: number;
      height?: number;
      error?: { message?: string };
    };
    if (!cloudRes.ok || !cloudData.secure_url) {
      throw new Error(cloudData.error?.message || "Cloudinary upload failed.");
    }
    return {
      imageUrl: cloudData.secure_url,
      cloudinaryPublicId: cloudData.public_id ?? null,
      width: cloudData.width ?? null,
      height: cloudData.height ?? null,
    };
  }

  const form = new FormData();
  form.set("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: form });
  const data = (await res.json()) as {
    ok?: boolean;
    url?: string;
    publicId?: string;
    width?: number | null;
    height?: number | null;
    error?: string;
  };
  if (!res.ok || !data.url) throw new Error(data.error || "Upload failed.");
  return {
    imageUrl: data.url,
    cloudinaryPublicId: data.publicId ?? null,
    width: data.width ?? null,
    height: data.height ?? null,
  };
}

export default function PromptForm({
  mode,
  initial,
  initialImages = [],
  initialTagNames = [],
  models,
  categories,
  allTagNames,
}: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [prompt, setPrompt] = useState(initial?.prompt ?? "");
  const [negativePrompt, setNegativePrompt] = useState(initial?.negativePrompt ?? "");
  const [modelId, setModelId] = useState(initial?.modelId ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [status, setStatus] = useState<"draft" | "published">(initial?.status ?? "draft");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [tagNames, setTagNames] = useState<string[]>(initialTagNames);
  const [tagDraft, setTagDraft] = useState("");
  const [stagedImages, setStagedImages] = useState<StagedImageItem[]>([]);

  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggestions = useMemo(
    () => allTagNames.filter((t) => !tagNames.includes(t)).slice(0, 8),
    [allTagNames, tagNames]
  );

  function onTitle(v: string) {
    setTitle(v);
    if (!slugTouched) setSlug(slugifyLive(v));
  }

  function addTag(raw: string) {
    const clean = raw.trim().replace(/^#+/, "");
    if (!clean || tagNames.includes(clean)) return;
    setTagNames([...tagNames, clean]);
    setTagDraft("");
  }

  async function save(publish?: boolean) {
    setSaving(true);
    setError(null);
    const res = await upsertPrompt({
      id: initial?.id,
      title,
      slug,
      prompt,
      negativePrompt,
      modelId: modelId || null,
      categoryId: categoryId || null,
      status: publish !== undefined ? (publish ? "published" : "draft") : status,
      featured,
      seoTitle,
      seoDescription,
      tagNames,
      ...(mode === "create"
        ? {
            stagedImages: stagedImages.map(({ tempId: _tempId, ...rest }) => rest),
          }
        : {}),
    });
    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (mode === "create") {
      router.push(`/admin/prompts/${res.data.id}`);
    } else {
      setSavedFlash(true);
      router.refresh();
      setTimeout(() => setSavedFlash(false), 2500);
    }
  }

  return (
    <div id="prompt-form-grid" className="grid items-start gap-6 xl:grid-cols-[1fr_1.1fr]">
      {/* ============ LEFT: images ============ */}
      <section id="prompt-form-images-section" className="rounded-2xl border border-black/[0.07] bg-white p-5 sm:p-6">
        <h2 id="prompt-form-images-heading" className="font-display text-lg font-medium">
          Images
        </h2>
        {mode === "create" ? (
          <StagedImageManager items={stagedImages} onChange={setStagedImages} />
        ) : (
          initial && <ImageManager promptId={initial.id} images={initialImages} />
        )}
      </section>

      {/* ============ RIGHT: fields ============ */}
      <section id="prompt-form-fields-section" className="rounded-2xl border border-black/[0.07] bg-white p-5 sm:p-6">
        <div id="prompt-form-fields-grid" className="grid gap-4 sm:grid-cols-2">
          <label id="prompt-form-title-label" className="block sm:col-span-2">
            <span id="prompt-form-title-text" className={labelCls}>
              Title *
            </span>
            <input
              id="prompt-form-title-input"
              value={title}
              onChange={(e) => onTitle(e.target.value)}
              placeholder="Crimson Studio Authority"
              className={`${inputCls} mt-1.5`}
            />
          </label>
          <label id="prompt-form-slug-label" className="block sm:col-span-2">
            <span id="prompt-form-slug-text" className={labelCls}>
              Slug
            </span>
            <input
              id="prompt-form-slug-input"
              value={slug}
              onChange={(e) => {
                setSlug(slugifyLive(e.target.value));
                setSlugTouched(true);
              }}
              placeholder="crimson-studio-authority"
              className={`${inputCls} mt-1.5 font-mono text-[13px]`}
            />
          </label>
          <label id="prompt-form-model-label" className="block">
            <span id="prompt-form-model-text" className={labelCls}>
              Model
            </span>
            <select
              id="prompt-form-model-select"
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
              className={`${inputCls} mt-1.5`}
            >
              <option id="prompt-form-model-option-none" value="">
                — No model —
              </option>
              {models.map((m) => (
                <option id={`prompt-form-model-option-${m.id}`} key={m.id} value={m.id}>
                  {m.name} ({m.gender})
                </option>
              ))}
            </select>
          </label>
          <label id="prompt-form-category-label" className="block">
            <span id="prompt-form-category-text" className={labelCls}>
              Category
            </span>
            <select
              id="prompt-form-category-select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={`${inputCls} mt-1.5`}
            >
              <option id="prompt-form-category-option-none" value="">
                — No category —
              </option>
              {categories.map((c) => (
                <option id={`prompt-form-category-option-${c.id}`} key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label id="prompt-form-prompt-label" className="block sm:col-span-2">
            <span id="prompt-form-prompt-text" className={labelCls}>
              Prompt *
            </span>
            <textarea
              id="prompt-form-prompt-textarea"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={7}
              placeholder="Cinematic studio portrait of…, 85mm, photorealistic, 8k…"
              className={`${inputCls} prompt-body mt-1.5`}
            />
            <span id="prompt-form-prompt-char-count" className="mt-1 block text-right text-xs text-neutral-400">
              {prompt.length} chars
            </span>
          </label>
          <label id="prompt-form-negative-prompt-label" className="block sm:col-span-2">
            <span id="prompt-form-negative-prompt-text" className={labelCls}>
              Negative prompt
            </span>
            <textarea
              id="prompt-form-negative-prompt-textarea"
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              rows={2}
              placeholder="blurry, cartoon, watermark…"
              className={`${inputCls} prompt-body mt-1.5`}
            />
          </label>

          {/* tags */}
          <div id="prompt-form-tags-section" className="sm:col-span-2">
            <span id="prompt-form-tags-label" className={labelCls}>
              Tags
            </span>
            <div id="prompt-form-tags-list" className="mt-1.5 flex flex-wrap gap-1.5">
              {tagNames.map((t, idx) => (
                <span
                  id={`prompt-form-tag-chip-${idx}`}
                  key={t}
                  className="inline-flex items-center gap-1.5 rounded-full bg-black py-1 pl-3.5 pr-2 text-[13px] font-medium text-white"
                >
                  #{t}
                  <button
                    id={`prompt-form-tag-remove-${idx}`}
                    type="button"
                    aria-label={`Remove tag ${t}`}
                    onClick={() => setTagNames(tagNames.filter((x) => x !== t))}
                    className="rounded-full px-1 text-white/60 hover:text-white"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
            <input
              id="prompt-form-tags-input"
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag(tagDraft);
                }
              }}
              placeholder="Type a tag & press Enter…"
              className={`${inputCls} mt-2`}
            />
            {suggestions.length > 0 && (
              <div id="prompt-form-tag-suggestions" className="mt-2 flex flex-wrap gap-1.5">
                {suggestions.map((s, idx) => (
                  <button
                    id={`prompt-form-tag-suggestion-${idx}`}
                    key={s}
                    type="button"
                    onClick={() => addTag(s)}
                    className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium text-neutral-500 transition hover:border-black hover:text-black"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            )}
            <p id="prompt-form-tags-hint" className="mt-1.5 text-xs text-neutral-400">
              Tags apply to every image of this prompt.
            </p>
          </div>

          <label id="prompt-form-seo-title-label" className="block sm:col-span-2">
            <span id="prompt-form-seo-title-text" className={labelCls}>
              SEO title
            </span>
            <input
              id="prompt-form-seo-title-input"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="Defaults to “{Title} AI Image Prompt”"
              className={`${inputCls} mt-1.5`}
            />
          </label>
          <label id="prompt-form-seo-description-label" className="block sm:col-span-2">
            <span id="prompt-form-seo-description-text" className={labelCls}>
              SEO description
            </span>
            <textarea
              id="prompt-form-seo-description-input"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              rows={2}
              maxLength={320}
              placeholder="~150 chars, natural language"
              className={`${inputCls} mt-1.5`}
            />
          </label>

          <div id="prompt-form-flags" className="flex items-center gap-5 sm:col-span-2">
            <label id="prompt-form-published-label" className="flex items-center gap-2 text-sm font-medium">
              <input
                id="prompt-form-published-checkbox"
                type="checkbox"
                checked={status === "published"}
                onChange={(e) => setStatus(e.target.checked ? "published" : "draft")}
                className="h-4 w-4"
              />
              Published {status === "draft" && <span id="prompt-form-draft-hint" className="text-neutral-400">(draft)</span>}
            </label>
            <label id="prompt-form-featured-label" className="flex items-center gap-2 text-sm font-medium">
              <input
                id="prompt-form-featured-checkbox"
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4"
              />
              ★ Featured
            </label>
          </div>
        </div>

        {error && (
          <p id="prompt-form-error" role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
        {savedFlash && (
          <p id="prompt-form-saved-status" role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            Saved ✓
          </p>
        )}

        <div id="prompt-form-actions" className="mt-5 flex flex-wrap gap-2 border-t border-black/[0.07] pt-5">
          <button
            id="prompt-form-save-button"
            type="button"
            disabled={saving || !title.trim() || !prompt.trim()}
            onClick={() => save()}
            className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-40"
          >
            {saving ? "Saving…" : mode === "create" ? "Save & continue →" : "Save changes"}
          </button>
          {mode === "edit" && initial?.status === "draft" && (
            <button
              id="prompt-form-publish-button"
              type="button"
              disabled={saving}
              onClick={() => save(true)}
              className="rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-40"
            >
              Save & publish
            </button>
          )}
          {mode === "create" && (
            <button
              id="prompt-form-draft-button"
              type="button"
              disabled={saving || !title.trim() || !prompt.trim()}
              onClick={() => save(false)}
              className="rounded-full border border-black/15 px-6 py-3 text-sm font-medium transition hover:border-black disabled:opacity-40"
            >
              Save draft
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Staged Image manager (create mode)
// ---------------------------------------------------------------------------
function StagedImageManager({
  items,
  onChange,
}: {
  items: StagedImageItem[];
  onChange: React.Dispatch<React.SetStateAction<StagedImageItem[]>>;
}) {
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [selectedGenerator, setSelectedGenerator] = useState<GeneratorModelValue>("midjourney");
  const [error, setError] = useState<string | null>(null);
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "done" | "error">("idle");

  function addByUrl(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setError(null);
    onChange((prev) => [
      ...prev,
      {
        tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        imageUrl: url.trim(),
        altText: alt.trim(),
        generatorModel: selectedGenerator,
      },
    ]);
    setUrl("");
    setAlt("");
  }

  async function uploadFiles(files: FileList) {
    setUploadState("uploading");
    setError(null);
    try {
      const uploadedItems: StagedImageItem[] = [];
      for (const file of Array.from(files)) {
        const result = await uploadImageFile(file);
        uploadedItems.push({
          tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          imageUrl: result.imageUrl,
          altText: file.name.replace(/\.[^.]+$/, ""),
          width: result.width,
          height: result.height,
          cloudinaryPublicId: result.cloudinaryPublicId,
          generatorModel: selectedGenerator,
        });
      }
      onChange((prev) => [...prev, ...uploadedItems]);
      setUploadState("done");
      setTimeout(() => setUploadState("idle"), 2000);
    } catch (err) {
      setUploadState("error");
      setError(err instanceof Error ? err.message : "Upload failed.");
      setTimeout(() => setUploadState("idle"), 2500);
    }
  }

  function moveItem(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    onChange((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  }

  return (
    <div id="staged-image-manager" className="mt-3 space-y-4">
      <label id="staged-image-generator-label" className="block">
        <span id="staged-image-generator-text" className={labelCls}>
          Generated with AI model *
        </span>
        <select
          id="staged-image-generator-select"
          value={selectedGenerator}
          onChange={(e) => setSelectedGenerator(e.target.value as GeneratorModelValue)}
          className={`${inputCls} mt-1.5`}
        >
          {GENERATOR_MODELS.map((m) => (
            <option id={`staged-image-generator-option-${m.value}`} key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </label>

      <label
        id="staged-image-upload-dropzone"
        className={`block cursor-pointer rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
          uploadState === "uploading" ? "border-black/30 bg-black/[0.03]" : "border-black/15 hover:border-black/40"
        }`}
      >
        <input
          id="staged-image-upload-input"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) uploadFiles(e.target.files);
            e.target.value = "";
          }}
        />
        {uploadState === "uploading" ? (
          <p id="staged-image-upload-status" className="text-sm font-medium">
            Uploading…
          </p>
        ) : uploadState === "done" ? (
          <p id="staged-image-upload-done" className="text-sm font-medium text-emerald-700">
            Uploaded ✓
          </p>
        ) : (
          <>
            <p id="staged-image-upload-title" className="text-sm font-semibold">
              Drop or click to upload
            </p>
            <p id="staged-image-upload-hint" className="mt-1 text-xs text-neutral-400">
              JPEG · PNG · WebP · AVIF — max 8 MB (multi-select supported)
            </p>
          </>
        )}
      </label>

      <form id="staged-image-url-form" onSubmit={addByUrl} className="space-y-2 rounded-xl bg-black/[0.03] p-3">
        <p id="staged-image-url-heading" className="text-xs font-semibold uppercase tracking-[0.12em] text-neutral-400">
          Or attach by URL (Cloudinary / CDN)
        </p>
        <input
          id="staged-image-url-input"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://res.cloudinary.com/… or any image URL"
          className={inputCls}
        />
        <div id="staged-image-url-row" className="flex gap-2">
          <input
            id="staged-image-alt-input"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder="Alt text (descriptive)"
            className={`${inputCls} flex-1`}
          />
          <button
            id="staged-image-url-submit"
            type="submit"
            disabled={!url.trim()}
            className="shrink-0 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
          >
            Add
          </button>
        </div>
      </form>

      {error && (
        <p id="staged-image-error" role="alert" className="rounded-xl bg-red-50 px-3 py-2.5 text-[13px] font-medium text-red-700">
          {error}
        </p>
      )}

      <div id="staged-image-list" className="space-y-3">
        {items.map((img, i) => (
          <div id={`staged-image-item-${i}`} key={img.tempId} className="flex gap-3 rounded-xl border border-black/[0.08] p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              id={`staged-image-preview-${i}`}
              src={img.imageUrl}
              alt={img.altText || ""}
              className="h-20 w-16 shrink-0 rounded-lg object-cover"
            />
            <div id={`staged-image-meta-${i}`} className="min-w-0 flex-1 space-y-1.5">
              <p id={`staged-image-url-text-${i}`} className="truncate font-mono text-[11px] text-neutral-400">
                {img.imageUrl}
              </p>
              <div id={`staged-image-controls-grid-${i}`} className="grid gap-1.5 sm:grid-cols-2">
                <input
                  id={`staged-image-item-alt-${i}`}
                  value={img.altText ?? ""}
                  placeholder="Alt text…"
                  aria-label="Alt text"
                  onChange={(e) =>
                    onChange((prev) =>
                      prev.map((item) => (item.tempId === img.tempId ? { ...item, altText: e.target.value } : item))
                    )
                  }
                  className="w-full rounded-lg border border-black/10 px-2.5 py-1.5 text-[13px] outline-none focus:border-black"
                />
                <select
                  id={`staged-image-item-model-${i}`}
                  aria-label="Generated with AI model"
                  value={img.generatorModel}
                  onChange={(e) =>
                    onChange((prev) =>
                      prev.map((item) =>
                        item.tempId === img.tempId ? { ...item, generatorModel: e.target.value } : item
                      )
                    )
                  }
                  className="w-full rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-[13px] outline-none focus:border-black"
                >
                  {GENERATOR_MODELS.map((m) => (
                    <option id={`staged-image-item-model-${i}-option-${m.value}`} key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div id={`staged-image-actions-${i}`} className="flex items-center gap-1">
                <span id={`staged-image-order-${i}`} className="mr-1 text-[11px] font-medium text-neutral-400">
                  #{i + 1}
                </span>
                <button
                  id={`staged-image-move-up-${i}`}
                  type="button"
                  disabled={i === 0}
                  onClick={() => moveItem(i, -1)}
                  className="rounded-md px-2 py-1 text-[13px] hover:bg-black/[0.05] disabled:opacity-30"
                  aria-label="Move up"
                >
                  ↑
                </button>
                <button
                  id={`staged-image-move-down-${i}`}
                  type="button"
                  disabled={i === items.length - 1}
                  onClick={() => moveItem(i, 1)}
                  className="rounded-md px-2 py-1 text-[13px] hover:bg-black/[0.05] disabled:opacity-30"
                  aria-label="Move down"
                >
                  ↓
                </button>
                <button
                  id={`staged-image-remove-${i}`}
                  type="button"
                  onClick={() => onChange((prev) => prev.filter((item) => item.tempId !== img.tempId))}
                  className="ml-auto rounded-md px-2 py-1 text-[13px] font-medium text-red-600 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p
            id="staged-image-empty"
            className="rounded-xl border border-dashed border-black/15 px-4 py-6 text-center text-sm text-neutral-500"
          >
            No images yet — select an AI model and upload above.
          </p>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Image manager (edit mode)
// ---------------------------------------------------------------------------
function ImageManager({ promptId, images }: { promptId: string; images: ImageRow[] }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [selectedGenerator, setSelectedGenerator] = useState<GeneratorModelValue>("midjourney");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "done" | "error">("idle");

  async function refresh() {
    router.refresh();
  }

  async function addByUrl(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setBusy("url");
    setError(null);
    const res = await addImageToPrompt({
      promptId,
      imageUrl: url,
      altText: alt,
      generatorModel: selectedGenerator,
    });
    setBusy(null);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setUrl("");
    setAlt("");
    refresh();
  }

  async function uploadFiles(files: FileList) {
    setUploadState("uploading");
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const result = await uploadImageFile(file);
        const saved = await addImageToPrompt({
          promptId,
          imageUrl: result.imageUrl,
          altText: file.name.replace(/\.[^.]+$/, ""),
          width: result.width,
          height: result.height,
          cloudinaryPublicId: result.cloudinaryPublicId,
          generatorModel: selectedGenerator,
        });
        if (!saved.ok) throw new Error(saved.error);
      }
      setUploadState("done");
      refresh();
      setTimeout(() => setUploadState("idle"), 2000);
    } catch (err) {
      setUploadState("error");
      setError(err instanceof Error ? err.message : "Upload failed.");
      setTimeout(() => setUploadState("idle"), 2500);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this image record? The CDN asset is destroyed best-effort.")) return;
    setBusy(id);
    await deleteImage(id);
    setBusy(null);
    refresh();
  }

  async function move(id: string, dir: -1 | 1) {
    setBusy(id);
    await moveImage(id, dir);
    setBusy(null);
    refresh();
  }

  async function saveAlt(id: string, value: string) {
    await updateImage(id, { altText: value });
    refresh();
  }

  async function saveGeneratorModel(id: string, value: string) {
    setBusy(id);
    await updateImage(id, { generatorModel: value });
    setBusy(null);
    refresh();
  }

  const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div id="edit-image-manager" className="mt-3 space-y-4">
      <label id="edit-image-generator-label" className="block">
        <span id="edit-image-generator-text" className={labelCls}>
          Generated with AI model *
        </span>
        <select
          id="edit-image-generator-select"
          value={selectedGenerator}
          onChange={(e) => setSelectedGenerator(e.target.value as GeneratorModelValue)}
          className={`${inputCls} mt-1.5`}
        >
          {GENERATOR_MODELS.map((m) => (
            <option id={`edit-image-generator-option-${m.value}`} key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </label>

      {/* file upload */}
      <label
        id="edit-image-upload-dropzone"
        className={`block cursor-pointer rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
          uploadState === "uploading" ? "border-black/30 bg-black/[0.03]" : "border-black/15 hover:border-black/40"
        }`}
      >
        <input
          id="edit-image-upload-input"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) uploadFiles(e.target.files);
            e.target.value = "";
          }}
        />
        {uploadState === "uploading" ? (
          <p id="edit-image-upload-status" className="text-sm font-medium">
            Uploading…
          </p>
        ) : uploadState === "done" ? (
          <p id="edit-image-upload-done" className="text-sm font-medium text-emerald-700">
            Uploaded ✓
          </p>
        ) : (
          <>
            <p id="edit-image-upload-title" className="text-sm font-semibold">
              Drop or click to upload
            </p>
            <p id="edit-image-upload-hint" className="mt-1 text-xs text-neutral-400">
              JPEG · PNG · WebP · AVIF — max 8 MB (multi-select supported)
            </p>
          </>
        )}
      </label>

      {/* URL add */}
      <form id="edit-image-url-form" onSubmit={addByUrl} className="space-y-2 rounded-xl bg-black/[0.03] p-3">
        <p id="edit-image-url-heading" className="text-xs font-semibold uppercase tracking-[0.12em] text-neutral-400">
          Or attach by URL (Cloudinary / CDN)
        </p>
        <input
          id="edit-image-url-input"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://res.cloudinary.com/… or any image URL"
          className={inputCls}
        />
        <div id="edit-image-url-row" className="flex gap-2">
          <input
            id="edit-image-alt-input"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder="Alt text (descriptive)"
            className={`${inputCls} flex-1`}
          />
          <button
            id="edit-image-url-submit"
            type="submit"
            disabled={busy === "url" || !url.trim()}
            className="shrink-0 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
          >
            {busy === "url" ? "…" : "Add"}
          </button>
        </div>
      </form>

      {error && (
        <p id="edit-image-error" role="alert" className="rounded-xl bg-red-50 px-3 py-2.5 text-[13px] font-medium text-red-700">
          {error}
        </p>
      )}

      {/* list */}
      <div id="edit-image-list" className="space-y-3">
        {sorted.map((img, i) => (
          <div id={`edit-image-item-${img.id}`} key={img.id} className="flex gap-3 rounded-xl border border-black/[0.08] p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              id={`edit-image-preview-${img.id}`}
              src={img.thumbnailUrl || img.imageUrl}
              alt=""
              className="h-20 w-16 shrink-0 rounded-lg object-cover"
            />
            <div id={`edit-image-meta-${img.id}`} className="min-w-0 flex-1">
              <p id={`edit-image-url-text-${img.id}`} className="truncate font-mono text-[11px] text-neutral-400">
                {img.imageUrl}
              </p>
              <div id={`edit-image-inputs-${img.id}`} className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                <input
                  id={`edit-image-alt-${img.id}`}
                  defaultValue={img.altText ?? ""}
                  placeholder="Alt text…"
                  aria-label="Alt text"
                  onBlur={(e) => {
                    if (e.target.value !== (img.altText ?? "")) saveAlt(img.id, e.target.value);
                  }}
                  className="w-full rounded-lg border border-black/10 px-2.5 py-1.5 text-[13px] outline-none focus:border-black"
                />
                <select
                  id={`edit-image-model-${img.id}`}
                  aria-label="Generated with AI model"
                  value={img.generatorModel ?? "others"}
                  disabled={busy === img.id}
                  onChange={(e) => saveGeneratorModel(img.id, e.target.value)}
                  className="w-full rounded-lg border border-black/10 bg-white px-2.5 py-1.5 text-[13px] outline-none focus:border-black"
                >
                  {GENERATOR_MODELS.map((m) => (
                    <option id={`edit-image-model-${img.id}-option-${m.value}`} key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div id={`edit-image-actions-${img.id}`} className="mt-1.5 flex items-center gap-1">
                <span id={`edit-image-order-${img.id}`} className="mr-1 text-[11px] font-medium text-neutral-400">
                  #{i + 1}
                </span>
                <button
                  id={`edit-image-move-up-${img.id}`}
                  type="button"
                  disabled={busy === img.id || i === 0}
                  onClick={() => move(img.id, -1)}
                  className="rounded-md px-2 py-1 text-[13px] hover:bg-black/[0.05] disabled:opacity-30"
                  aria-label="Move up"
                >
                  ↑
                </button>
                <button
                  id={`edit-image-move-down-${img.id}`}
                  type="button"
                  disabled={busy === img.id || i === sorted.length - 1}
                  onClick={() => move(img.id, 1)}
                  className="rounded-md px-2 py-1 text-[13px] hover:bg-black/[0.05] disabled:opacity-30"
                  aria-label="Move down"
                >
                  ↓
                </button>
                <button
                  id={`edit-image-delete-${img.id}`}
                  type="button"
                  disabled={busy === img.id}
                  onClick={() => remove(img.id)}
                  className="ml-auto rounded-md px-2 py-1 text-[13px] font-medium text-red-600 hover:bg-red-50"
                >
                  {busy === img.id ? "…" : "Delete"}
                </button>
              </div>
            </div>
          </div>
        ))}
        {sorted.length === 0 && (
          <p
            id="edit-image-empty"
            className="rounded-xl border border-dashed border-black/15 px-4 py-6 text-center text-sm text-neutral-500"
          >
            No images yet — select an AI model and upload above.
          </p>
        )}
      </div>
    </div>
  );
}
