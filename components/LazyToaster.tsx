"use client";

import dynamic from "next/dynamic";

// Public-site toaster, loaded after hydration (ssr: false) so sonner is not
// part of the first-load bundle. Admin keeps its own eager <Toaster>.
const Toaster = dynamic(() => import("sonner").then((m) => m.Toaster), { ssr: false });

export default function LazyToaster() {
  return <Toaster position="bottom-right" />;
}
