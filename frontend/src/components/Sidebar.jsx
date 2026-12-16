import { NavLink } from "react-router";

import {
  Shield,
  LayoutDashboard,
  Activity,
  Upload,
  ShieldAlert,
  BarChart3,
  FileText,
  Settings,
  X,
} from "lucide-react";

const navigation = [
  {
    heading: "MAIN MENU",
    items: [
      { name: "Overview", path: "/", icon: LayoutDashboard, end: true },
      { name: "Network Monitor", path: "/network", icon: Activity },
      { name: "PCAP Analyzer", path: "/pcap", icon: Upload },
      { name: "Threat Detection", path: "/threats", icon: ShieldAlert },
    ],
  },
  {
    heading: "ANALYSIS",
    items: [
      { name: "Analytics", path: "/analytics", icon: BarChart3 },
      { name: "Security Reports", path: "/reports", icon: FileText },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <button
          aria-label="Close navigation backdrop"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-slate-900 px-4 py-6 transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="mb-10 flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-400 text-slate-950">
              <Shield size={25} />
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-tight text-white">
                CyberShield
              </h2>
              <p className="mt-1 text-[9px] font-semibold tracking-[1.5px] text-slate-400">
                SECURITY OPERATIONS
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <p className="mb-4 px-3 text-[10px] font-bold tracking-widest text-slate-500">
          WORKSPACE
        </p>

        <nav className="flex-1 space-y-8 overflow-y-auto">
          {navigation.map((group) => (
            <div key={group.heading}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-widest text-slate-500">
                {group.heading}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg border px-3 py-3 text-[13px] font-medium transition ${
                          isActive
                            ? "border-sky-800/70 bg-sky-500/10 text-sky-400"
                            : "border-transparent text-slate-400 hover:bg-slate-800 hover:text-white"
                        }`
                      }
                    >
                      <Icon size={18} />
                      <span>{item.name}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar bottom */}
        <div className="border-t border-slate-800 pt-4">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] transition ${
                isActive
                  ? "bg-sky-500/10 text-sky-400"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Settings size={18} />
            Settings
          </NavLink>

          <div className="mt-5 flex items-center gap-3 rounded-lg bg-slate-800/60 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-900 text-xs font-bold text-sky-300">
              AC
            </div>

            <div>
              <p className="text-xs font-semibold text-white">Administrator</p>
              <p className="mt-1 text-[10px] text-slate-400">
                Local development
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
