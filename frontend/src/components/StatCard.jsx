export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}) {
  const colors = {
    blue: "bg-sky-500/10 text-sky-400",
    red: "bg-rose-500/10 text-rose-400",
    orange: "bg-amber-500/10 text-amber-400",
    green: "bg-emerald-500/10 text-emerald-400",
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 transition duration-200 hover:-translate-y-1 hover:border-slate-700">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400">{title}</span>

        <div className={`rounded-lg p-3 ${colors[color] || colors.blue}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2 className="mt-5 text-3xl font-bold tracking-tight text-white">
        {value}
      </h2>

      <p className="mt-2 text-xs text-slate-400">{subtitle}</p>

      <span className="mt-3 inline-block text-[10px] text-slate-500">
        Illustrative demo value
      </span>
    </div>
  );
}
