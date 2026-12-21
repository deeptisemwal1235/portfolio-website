/** Server side of lib/slugRedirects.ts: where an old slug should now go. */
export async function findSlugRedirect(path: string): Promise<string | null> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  try {
    const res = await fetch(`${base}/storage/v1/object/public/portfolio-media/redirects/slugs.json`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const map = (await res.json()) as Record<string, string>;
    const to = map[path];
    return typeof to === "string" && to.startsWith("/") && to !== path ? to : null;
  } catch {
    return null;
  }
}
