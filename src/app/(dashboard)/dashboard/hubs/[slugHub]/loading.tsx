export default function HubRouteLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-pulse">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-2">
            <div className="h-6 w-48 sm:w-64 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-3.5 w-36 sm:w-52 rounded-lg bg-slate-100 dark:bg-slate-900" />
          </div>
        </div>
      </div>

      <div className="h-14 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="h-44 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />
        <div className="h-44 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />
        <div className="h-44 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800" />
      </div>
    </div>
  );
}
