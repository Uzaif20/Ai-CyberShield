import { Menu, Bell, ShieldCheck } from "lucide-react";

export default function Topbar({ title, onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-800 bg-slate-900/95 px-5 backdrop-blur-md sm:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div>
          <h1 className="text-lg font-semibold text-white">{title}</h1>

          <p className="mt-1 text-[11px] text-slate-400">
            Security Operations Center / {title}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 sm:flex">
          <span className="h-2 w-2 rounded-full bg-sky-400" />
          <span className="text-[10px] font-semibold tracking-wide text-slate-300">
            LOCAL ENVIRONMENT
          </span>
        </div>

        <button
          aria-label="Notifications not configured"
          title="Notifications will be implemented later"
          className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-white"
        >
          <Bell size={19} />
        </button>

        <div className="text-emerald-400">
          <ShieldCheck size={24} />
        </div>
      </div>
    </header>
  );
}
