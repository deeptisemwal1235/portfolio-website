import AdminNav from "@/components/admin/AdminNav";

// The admin menu lives in a shared layout so it stays on screen (and keeps
// its state) while the page below it changes.
export default function CmsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdminNav />
      {children}
    </>
  );
}
