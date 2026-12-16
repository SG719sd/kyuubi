export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 p-4 md:p-8 animate-pulse">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="h-24 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-24 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />
          <div className="h-24 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />
          <div className="h-24 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="h-56 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />
          <div className="h-56 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />
          <div className="h-56 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />
        </div>
      </div>
    </div>
  );
}
