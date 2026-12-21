"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

/**
 * Old → new addresses for published items whose slug changed, kept as a JSON
 * file in Storage (no database migration needed). The detail pages read it
 * before returning a 404 (lib/slugRedirectsServer.ts).
 */
const BUCKET = "portfolio-media";
const PATH = "redirects/slugs.json";

export async function addSlugRedirect(base: "/analysis" | "/projects", from: string, to: string) {
  if (!from || from === to) return;
  const sb = createSupabaseBrowserClient();
  let map: Record<string, string> = {};
  const { data } = await sb.storage.from(BUCKET).download(PATH);
  if (data) {
    try { map = JSON.parse(await data.text()); } catch { map = {}; }
  }
  const oldPath = `${base}/${from}`;
  const newPath = `${base}/${to}`;
  // Point earlier redirects at the newest address, and never redirect a live address.
  for (const k of Object.keys(map)) if (map[k] === oldPath) map[k] = newPath;
  delete map[newPath];
  map[oldPath] = newPath;
  const body = new Blob([JSON.stringify(map, null, 2)], { type: "application/json" });
  const { error } = await sb.storage.from(BUCKET).upload(PATH, body, {
    upsert: true,
    cacheControl: "60",
    contentType: "application/json",
  });
  if (error) throw new Error(error.message);
}
