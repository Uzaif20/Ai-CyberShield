import { ShieldCheck, ArrowRight } from "lucide-react";

export default function PlaceholderPage({ title, description, nextPhase }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 py-12 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-sky-500/20 bg-sky-500/10 text-sky-400">
        <ShieldCheck size={38} />
      </div>

      <span className="text-[10px] font-bold tracking-[2px] text-sky-400">
        DEVELOPMENT IN PROGRESS
      </span>

      <h2 className="mt-4 text-2xl font-bold tracking-tight text-white">
        {title}
      </h2>

      <p className="mt-3 max-w-lg text-sm leading-7 text-slate-400">
        {description}
      </p>

      <div className="mt-8 w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 text-left">
        <span className="text-[10px] font-bold tracking-wider text-slate-500">
          PLANNED IMPLEMENTATION
        </span>

        <h3 className="mt-3 text-sm font-semibold text-sky-400">{nextPhase}</h3>

        <p className="mt-2 text-xs leading-6 text-slate-400">
          This module will be implemented in its dedicated development
          milestone.
        </p>
      </div>

      <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
        <ArrowRight size={15} className="text-sky-400" />
        Dashboard foundation is ready.
      </div>
    </div>
  );
}
