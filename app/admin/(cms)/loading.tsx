// Shown immediately on every admin click while the next page loads.
export default function Loading() {
  return (
    <main className="admin-main" aria-busy="true" aria-label="Loading">
      <div className="skel skel-title" />
      <div className="skel skel-sub" />
      <div className="admin-card">
        <div className="skel skel-row" />
        <div className="skel skel-row" />
        <div className="skel skel-row" />
        <div className="skel skel-row short" />
      </div>
    </main>
  );
}
