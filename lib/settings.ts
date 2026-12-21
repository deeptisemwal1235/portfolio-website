import { SITE } from "@/lib/content/site";

/**
 * Site copy is static (lib/content/site.ts) so public pages never call
 * Supabase for it. Edit that file and redeploy to change it.
 */
export type SettingKey = keyof typeof SITE;
export type Settings = Record<SettingKey, string>;

const SETTINGS: Settings = SITE;

/** Synchronous; kept as a function so existing `await getSettings()` calls still work. */
export function getSettings(): Settings {
  return SETTINGS;
}
