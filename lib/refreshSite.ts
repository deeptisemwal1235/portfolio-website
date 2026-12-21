"use client";

/**
 * Ask the server to rebuild public pages after a CMS change. Failure is not
 * fatal: pages still refresh on their own within a day.
 */
export async function refreshSite(): Promise<boolean> {
  try {
    const res = await fetch("/api/revalidate", { method: "POST" });
    return res.ok;
  } catch {
    return false;
  }
}
