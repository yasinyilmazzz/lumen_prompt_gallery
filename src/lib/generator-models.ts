export const GENERATOR_MODELS = [
  { value: "gpt", label: "GPT" },
  { value: "nano-banana", label: "Nano Banana" },
  { value: "midjourney", label: "Midjourney" },
  { value: "flux", label: "Flux" },
  { value: "muse", label: "Muse" },
  { value: "grok", label: "Grok" },
  { value: "others", label: "Others" },
] as const;

export type GeneratorModelValue = (typeof GENERATOR_MODELS)[number]["value"];

const MODEL_MAP = new Map<string, (typeof GENERATOR_MODELS)[number]>(
  GENERATOR_MODELS.map((m) => [m.value, m])
);

export function isValidGeneratorModel(value: string | null | undefined): value is GeneratorModelValue {
  return Boolean(value && MODEL_MAP.has(value));
}

export function getGeneratorModelMeta(value: string | null | undefined) {
  if (!value) return null;
  return MODEL_MAP.get(value) ?? { value: "others" as const, label: "Others" };
}
