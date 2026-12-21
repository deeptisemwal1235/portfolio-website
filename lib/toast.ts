// Loads sonner only when a notice is actually shown, so its code stays out of
// the first-load JavaScript of public pages. The <Toaster> itself is mounted
// lazily by components/LazyToaster.tsx.
type Kind = "success" | "error";
export async function notify(kind: Kind, message: string) {
  const { toast } = await import("sonner");
  toast[kind](message);
}
