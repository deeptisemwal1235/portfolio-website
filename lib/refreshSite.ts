"use client";

export type RefreshScope = {
  /** What changed. */
  type: "post" | "project" | "topic";
  /** Slugs of the changed items (old and new address after a rename). */
  slugs?: string[];
};

/**
 * Ask the server to rebuild only the public pages a CMS change affects, then
 * request those pages once from this browser so they are rebuilt now rather
 * than on a visitor's first click. Failure is not fatal: pages still refresh
 * on their own within a day.
 */
export async function refreshSite(scope: RefreshScope): Promise<boolean> {
  try {
    const res = await fetch("/api/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(scope),
    });
    if (!res.ok) return false;
    const { warm } = (await res.json()) as { warm?: string[] };
    // Fire and forget: each request makes Vercel rebuild that page in the
    // background, so the next visitor gets the new version from the cache.
    for (const path of warm ?? []) {
      fetch(path, { cache: "no-store", credentials: "omit" }).catch(() => {});
    }
    return true;
  } catch {
    return false;
  }
}
