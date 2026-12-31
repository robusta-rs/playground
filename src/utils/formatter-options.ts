import { camelize } from "vue";
import type { RobustaFormatterOptions } from "robusta-playground";

/** The settings of the `format` section, with the names that `robusta.yaml` has for them. */
export interface FormatterConfig {
  [name: string]: unknown;
}

// `line-width` -> `lineWidth`
export function toFormatterOptions(config: FormatterConfig): RobustaFormatterOptions {
  return Object.fromEntries(
    Object.entries(config).map(([name, value]) => [
      camelize(name),
      value && typeof value === "object" && !Array.isArray(value)
        ? toFormatterOptions(value as FormatterConfig)
        : value,
    ]),
  );
}
