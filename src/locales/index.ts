import { en } from './en';
import { id } from './id';

export const dictionaries = {
  en,
  id,
};

export type Language = keyof typeof dictionaries;
export type TranslationKey = keyof typeof en;
