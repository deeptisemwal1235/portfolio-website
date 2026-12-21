"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard", match: (p: string) => p === "/admin/dashboard" },
  { href: "/admin/dashboard#articles", label: "Articles", match: (p: string) => p.startsWith("/admin/analysis") },
  { href: "/admin/dashboard#research", label: "Research", match: (p: string) => p.startsWith("/admin/projects") },
  { href: "/admin/topics", label: "Topics", match: (p: string) => p.startsWith("/admin/topics") },
];

export default function AdminNav() {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const [unread, setUnread] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sb = createSupabaseBrowserClient();
    sb.from("contacts").select("id", { count: "exact", head: true }).eq("read", false)
      .then(({ count }) => setUnread(count ?? 0));
  }, [pathname]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  async function signOut() {
    const sb = createSupabaseBrowserClient();
    await sb.auth.signOut();
    router.push("/admin");
    router.refresh();
  }

  return (
    <nav className="admin-nav">
      <Link className="brand" href="/admin/dashboard">
        Deepti Semwal <small>CMS</small>
      </Link>
      <div className="links">
        {LINKS.map((l) => (
          <Link key={l.label} href={l.href} className={l.match(pathname) ? "active" : undefined}>{l.label}</Link>
        ))}
        <Link href="/admin/messages" className={pathname.startsWith("/admin/messages") ? "active" : undefined}>
          Messages{unread ? <span className="nav-badge" aria-label={`${unread} unread`}>{unread}</span> : null}
        </Link>
        <a href="/" target="_blank" rel="noreferrer">View site ↗</a>
        <div className="account" ref={menuRef}>
          <button type="button" className="account-btn" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
            Account ▾
          </button>
          {menu && (
            <div className="account-menu" role="menu">
              <Link role="menuitem" href="/admin/reset-password" onClick={() => setMenu(false)}>Change password</Link>
              <button role="menuitem" type="button" onClick={signOut}>Sign out</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
