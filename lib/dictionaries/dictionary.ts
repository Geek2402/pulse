import type { Lang } from "../types";
import { fr } from "./fr";
import { en } from "./en";

/** Combined bilingual (fr/en) UI text dictionary, keyed by language. */
export const DICT = { fr, en } as const;

/** Shape of the combined `DICT` object. */
export type DictType = typeof DICT;

/**
 * Returns the translation dictionary for the given language.
 * @param lang - The active UI language.
 * @returns The matching dictionary (`fr` or `en`).
 */
export function getDict(lang: Lang) {
  return DICT[lang];
}
