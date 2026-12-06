export default function AdminDashboardLoading() {
  return (
    <main aria-busy="true" aria-live="polite" className="mx-auto w-full max-w-[1480px] px-4 py-7 sm:px-7 sm:py-9 xl:px-10 xl:py-12">
      <p className="text-sm font-semibold text-[#546252]">Loading dashboard metrics…</p>
    </main>
  );
}
