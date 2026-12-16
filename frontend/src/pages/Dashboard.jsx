import { useEffect, useState } from "react";

import {
  Activity,
  ShieldAlert,
  Globe,
  Radio,
  Clock3,
  AlertTriangle,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import StatCard from "../components/StatCard";

import { getBackendHealth, getAIHealth } from "../services/api";

// DEMO DATA ONLY: Not actual captured network traffic.
const trafficData = [
  { time: "00:00", packets: 320, suspicious: 24 },
  { time: "03:00", packets: 450, suspicious: 32 },
  { time: "06:00", packets: 380, suspicious: 18 },
  { time: "09:00", packets: 760, suspicious: 65 },
  { time: "12:00", packets: 920, suspicious: 80 },
  { time: "15:00", packets: 690, suspicious: 42 },
  { time: "18:00", packets: 1100, suspicious: 105 },
  { time: "21:00", packets: 850, suspicious: 56 },
];

const threatData = [
  { name: "Normal", value: 72, color: "#34d399" },
  { name: "Suspicious", value: 18, color: "#fbbf24" },
  { name: "Malicious", value: 10, color: "#fb7185" },
];

// Documentation IP ranges used for illustrative events only.
const recentEvents = [
  {
    id: 1,
    source: "192.0.2.41",
    type: "Port Scan",
    severity: "High",
    time: "10:42:15",
  },
  {
    id: 2,
    source: "198.51.100.22",
    type: "Unusual Traffic",
    severity: "Medium",
    time: "10:38:42",
  },
  {
    id: 3,
    source: "203.0.113.19",
    type: "Repeated Login Attempts",
    severity: "High",
    time: "10:31:08",
  },
  {
    id: 4,
    source: "192.0.2.67",
    type: "Protocol Anomaly",
    severity: "Low",
    time: "10:25:36",
  },
];

function ServiceStatus({ name, status }) {
  const connected = status === "Connected";
  const checking = status === "Checking";

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 text-xs text-slate-300">
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${
            connected
              ? "bg-emerald-400"
              : checking
                ? "animate-pulse bg-amber-400"
                : "bg-rose-400"
          }`}
        />
        {name}
      </div>

      <span
        className={`text-[11px] font-medium ${
          connected ? "text-emerald-400" : "text-rose-400"
        }`}
      >
        {status}
      </span>
    </div>
  );
}

export default function Dashboard() {
  const [services, setServices] = useState({
    backend: "Checking",
    database: "Checking",
    ai: "Checking",
  });

  const [checkedAt, setCheckedAt] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function checkServices() {
      const [backendResult, aiResult] = await Promise.allSettled([
        getBackendHealth(),
        getAIHealth(),
      ]);

      if (cancelled) return;

      const backendData =
        backendResult.status === "fulfilled" ? backendResult.value : null;

      const aiData = aiResult.status === "fulfilled" ? aiResult.value : null;

      setServices({
        backend:
          backendData?.success && backendData?.status === "Healthy"
            ? "Connected"
            : "Unavailable",

        database:
          backendData?.database === "Connected" ? "Connected" : "Unavailable",

        ai:
          aiData?.success && aiData?.aiEngine?.status === "Healthy"
            ? "Connected"
            : "Unavailable",
      });

      setCheckedAt(new Date().toLocaleTimeString());
    }

    checkServices();

    return () => {
      cancelled = true;
    };
  }, []);

  const connectedCount = [
    services.backend,
    services.database,
    services.ai,
  ].filter((item) => item === "Connected").length;

  const allConnected = connectedCount === 3;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Security Overview
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Monitor your security environment and network activity.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />

          <span className="text-[10px] font-bold tracking-wide text-amber-300">
            DEMO MODE — SAMPLE DATA
          </span>
        </div>
      </section>

      {/* Statistics cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Packets Analyzed"
          value="28,460"
          subtitle="Sample monitoring value"
          icon={Activity}
          color="blue"
        />

        <StatCard
          title="Threats Detected"
          value="18"
          subtitle="Example threat count"
          icon={ShieldAlert}
          color="red"
        />

        <StatCard
          title="Suspicious Sources"
          value="07"
          subtitle="Example source count"
          icon={Globe}
          color="orange"
        />

        <StatCard
          title="Network Status"
          value="Demo"
          subtitle="Live capture not connected"
          icon={Radio}
          color="green"
        />
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
        {/* Traffic chart */}
        <div className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Network Traffic Overview
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Illustrative packet activity across 24 hours
              </p>
            </div>

            <span className="rounded-md border border-slate-700 px-2 py-1 text-[9px] font-bold text-slate-400">
              SAMPLE DATA
            </span>
          </div>

          <div className="mt-6 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficData}>
                <defs>
                  <linearGradient
                    id="packetGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#263348"
                  vertical={false}
                />

                <XAxis
                  dataKey="time"
                  stroke="#94a3b8"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10 }}
                  tickMargin={10}
                />

                <YAxis
                  stroke="#94a3b8"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10 }}
                  width={38}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "10px",
                    color: "#e2e8f0",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="packets"
                  name="Packets"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fill="url(#packetGradient)"
                />

                <Area
                  type="monotone"
                  dataKey="suspicious"
                  name="Suspicious"
                  stroke="#fbbf24"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-6 text-[11px] text-slate-400">
            <span className="flex items-center gap-2">
              <i className="h-2 w-2 rounded-full bg-sky-400" />
              Packets
            </span>

            <span className="flex items-center gap-2">
              <i className="h-2 w-2 rounded-full bg-amber-400" />
              Suspicious traffic
            </span>
          </div>
        </div>

        {/* Threat distribution */}
        <div className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Threat Distribution
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Illustrative traffic classification
            </p>
          </div>

          <div className="mt-3 h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={threatData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {threatData.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "10px",
                    color: "#e2e8f0",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 space-y-4">
            {threatData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-2 text-slate-300">
                  <i
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>

                <strong className="text-white">{item.value}%</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent events and system health */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.65fr_1fr]">
        {/* Events table */}
        <div className="min-w-0 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Recent Security Events
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Example events for dashboard preview
              </p>
            </div>

            <span className="rounded-md border border-slate-700 px-2 py-1 text-[9px] font-bold text-slate-400">
              DEMO
            </span>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-3 font-semibold">Source IP</th>
                  <th className="px-3 py-3 font-semibold">Event Type</th>
                  <th className="px-3 py-3 font-semibold">Severity</th>
                  <th className="px-3 py-3 font-semibold">Time</th>
                </tr>
              </thead>

              <tbody>
                {recentEvents.map((event) => (
                  <tr
                    key={event.id}
                    className="border-b border-slate-800/70 transition hover:bg-slate-800/40"
                  >
                    <td className="px-3 py-4 font-mono text-slate-300">
                      {event.source}
                    </td>

                    <td className="px-3 py-4 text-slate-300">{event.type}</td>

                    <td className="px-3 py-4">
                      <span
                        className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                          event.severity === "High"
                            ? "bg-rose-500/10 text-rose-400"
                            : event.severity === "Medium"
                              ? "bg-amber-500/10 text-amber-400"
                              : "bg-emerald-500/10 text-emerald-400"
                        }`}
                      >
                        {event.severity}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-slate-400">{event.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* System health */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">
                System Health
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Actual service connectivity checks
              </p>
            </div>

            <div
              className={allConnected ? "text-emerald-400" : "text-amber-400"}
            >
              <Radio size={21} />
            </div>
          </div>

          <div className="my-6 flex items-baseline gap-2">
            <strong className="text-3xl font-bold text-white">
              {connectedCount}/3
            </strong>

            <span className="text-xs text-slate-400">Services connected</span>
          </div>

          <div className="space-y-5">
            <ServiceStatus name="Node.js Backend" status={services.backend} />

            <ServiceStatus name="MongoDB Database" status={services.database} />

            <ServiceStatus name="Python AI Engine" status={services.ai} />
          </div>

          <div className="mt-7 flex items-center gap-2 border-t border-slate-800 pt-4 text-[10px] text-slate-400">
            <Clock3 size={14} />
            Last checked: {checkedAt || "Checking..."}
          </div>
        </div>
      </section>

      {/* Demo data warning */}
      <div className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-[11px] leading-5 text-amber-300">
        <AlertTriangle size={16} className="mt-0.5 shrink-0" />

        <p>
          Dashboard charts, statistics and security events currently use sample
          data. Actual network monitoring and AI threat detection will be
          integrated in the upcoming development phases.
        </p>
      </div>
    </div>
  );
}
