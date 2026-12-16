import { useEffect, useState } from "react";

import {
  Activity,
  Radio,
  Play,
  Square,
  RefreshCw,
  Network,
  Database,
  Gauge,
  Wifi,
  AlertCircle,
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

import {
  getNetworkInterfaces,
  getNetworkStats,
  startNetworkCapture,
  stopNetworkCapture,
} from "../services/api";

const initialStats = {
  status: "stopped",
  interface: null,
  durationSeconds: 0,
  totalPackets: 0,
  totalBytes: 0,
  packetsPerSecond: 0,
  protocols: [],
  topSources: [],
  topDestinations: [],
  recentPackets: [],
  trafficSeries: [],
};

const protocolColors = {
  TCP: "#38bdf8",
  UDP: "#a78bfa",
  ICMP: "#fbbf24",
  ARP: "#34d399",
  IPv4: "#94a3b8",
  IPv6: "#64748b",
  Other: "#f472b6",
};

function formatBytes(bytes = 0) {
  if (!bytes) return "0 B";

  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );

  return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
}

function formatDuration(seconds = 0) {
  const value = Math.floor(seconds);

  const hours = Math.floor(value / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  const secs = value % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(secs).padStart(2, "0"),
  ].join(":");
}

function MetricCard({ title, value, description, icon: Icon, color }) {
  const colorClasses = {
    blue: "bg-sky-500/10 text-sky-400",
    purple: "bg-violet-500/10 text-violet-400",
    green: "bg-emerald-500/10 text-emerald-400",
    orange: "bg-amber-500/10 text-amber-400",
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">{title}</span>

        <div className={`rounded-lg p-3 ${colorClasses[color]}`}>
          <Icon size={20} />
        </div>
      </div>

      <h3 className="mt-5 text-2xl font-bold text-white">{value}</h3>

      <p className="mt-2 text-[11px] text-slate-500">{description}</p>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex h-full min-h-36 items-center justify-center text-center text-xs text-slate-500">
      <div>
        <Activity className="mx-auto mb-3 text-slate-600" size={28} />
        {message}
      </div>
    </div>
  );
}

export default function NetworkMonitor() {
  const [interfaces, setInterfaces] = useState([]);
  const [selectedInterface, setSelectedInterface] = useState("");

  const [stats, setStats] = useState(initialStats);

  const [loadingInterfaces, setLoadingInterfaces] = useState(true);
  const [busy, setBusy] = useState(false);

  const [status, setStatus] = useState("stopped");
  const [error, setError] = useState("");

  const isRunning = status === "running";

  // Load network interfaces and current capture state.
  useEffect(() => {
    let active = true;

    async function initialize() {
      setLoadingInterfaces(true);
      setError("");

      try {
        const [interfaceData, statsData] = await Promise.all([
          getNetworkInterfaces(),
          getNetworkStats(),
        ]);

        if (!active) return;

        const available = interfaceData.interfaces || [];

        setInterfaces(available);
        setStats(statsData);
        setStatus(statsData.status || "stopped");

        if (statsData.interface) {
          setSelectedInterface(statsData.interface);
        } else if (available.length > 0) {
          setSelectedInterface(available[0].name);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoadingInterfaces(false);
        }
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, []);

  // Refresh actual statistics every 2 seconds during capture.
  useEffect(() => {
    if (!isRunning) return;

    let active = true;

    const refreshStats = async () => {
      try {
        const data = await getNetworkStats();

        if (!active) return;

        setStats(data);

        if (data.status !== "running") {
          setStatus("stopped");
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      }
    };

    refreshStats();

    const interval = setInterval(refreshStats, 2000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [isRunning]);

  async function handleStart() {
    if (!selectedInterface || busy) return;

    setBusy(true);
    setError("");

    try {
      const result = await startNetworkCapture(selectedInterface);

      setStatus(result.status);

      const updatedStats = await getNetworkStats();

      setStats(updatedStats);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleStop() {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      await stopNetworkCapture();

      const updatedStats = await getNetworkStats();

      setStats(updatedStats);
      setStatus("stopped");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function refreshInterfaces() {
    setLoadingInterfaces(true);
    setError("");

    try {
      const data = await getNetworkInterfaces();

      setInterfaces(data.interfaces || []);

      if (!selectedInterface && data.interfaces?.length > 0) {
        setSelectedInterface(data.interfaces[0].name);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingInterfaces(false);
    }
  }

  const protocolData = stats.protocols.map((item) => ({
    ...item,
    color: protocolColors[item.name] || protocolColors.Other,
  }));

  return (
    <div className="space-y-6">
      {/* Heading */}
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Live Network Monitoring
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Capture and inspect network packet metadata.
          </p>
        </div>

        <div
          className={`flex w-fit items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${
            isRunning
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
              : "border-slate-700 bg-slate-800 text-slate-400"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isRunning ? "animate-pulse bg-emerald-400" : "bg-slate-500"
            }`}
          />

          {isRunning ? "CAPTURE RUNNING" : "CAPTURE STOPPED"}
        </div>
      </section>

      {/* Interface controls */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-sky-500/10 p-3 text-sky-400">
            <Wifi size={21} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">
              Network Interface
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Select an available interface to monitor.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row">
          <select
            value={selectedInterface}
            onChange={(event) => setSelectedInterface(event.target.value)}
            disabled={isRunning || busy || loadingInterfaces}
            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-sky-500 disabled:opacity-60"
          >
            <option value="">Select network interface</option>

            {interfaces.map((item) => (
              <option key={item.name} value={item.name}>
                {item.label} — {item.addresses.join(", ") || "No IP"}
              </option>
            ))}
          </select>

          <button
            onClick={refreshInterfaces}
            disabled={isRunning || busy || loadingInterfaces}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>

          {!isRunning ? (
            <button
              onClick={handleStart}
              disabled={!selectedInterface || busy || loadingInterfaces}
              className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Play size={16} />
              {busy ? "STARTING..." : "START MONITORING"}
            </button>
          ) : (
            <button
              onClick={handleStop}
              disabled={busy}
              className="flex items-center justify-center gap-2 rounded-lg bg-rose-500 px-6 py-3 text-xs font-bold text-white transition hover:bg-rose-400 disabled:opacity-50"
            >
              <Square size={15} />
              {busy ? "STOPPING..." : "STOP MONITORING"}
            </button>
          )}
        </div>

        <p className="mt-4 text-[11px] text-slate-500">
          Capture is passive and restricted to the selected local interface.
          Monitoring uses packet metadata only.
        </p>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-300">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Packets"
          value={stats.totalPackets.toLocaleString()}
          description="Packets captured in this session"
          icon={Database}
          color="blue"
        />

        <MetricCard
          title="Captured Data"
          value={formatBytes(stats.totalBytes)}
          description="Total captured packet bytes"
          icon={Network}
          color="purple"
        />

        <MetricCard
          title="Packet Rate"
          value={`${stats.packetsPerSecond} pkt/s`}
          description="Estimated recent packets per second"
          icon={Gauge}
          color="green"
        />

        <MetricCard
          title="Monitoring Duration"
          value={formatDuration(stats.durationSeconds)}
          description="Current capture session"
          icon={Radio}
          color="orange"
        />
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
        {/* Traffic chart */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h3 className="text-sm font-semibold text-white">
            Live Packet Activity
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Captured packets per second
          </p>

          <div className="mt-5 h-[250px] w-full">
            {stats.trafficSeries.length === 0 ? (
              <EmptyState message="Start monitoring to display packet activity." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.trafficSeries}>
                  <defs>
                    <linearGradient
                      id="liveTrafficGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#38bdf8"
                        stopOpacity={0.35}
                      />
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
                    tick={{ fontSize: 10 }}
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    tick={{ fontSize: 10 }}
                    stroke="#94a3b8"
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "9px",
                      color: "#fff",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="packets"
                    name="Packets"
                    stroke="#38bdf8"
                    strokeWidth={2}
                    fill="url(#liveTrafficGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Protocol chart */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h3 className="text-sm font-semibold text-white">
            Protocol Distribution
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Actual captured protocol counts
          </p>

          <div className="mt-3 h-[180px]">
            {protocolData.length === 0 ? (
              <EmptyState message="No packets captured yet." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={protocolData}
                    dataKey="count"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {protocolData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "9px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="mt-4 space-y-3">
            {protocolData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-2 text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>

                <strong className="text-white">
                  {item.count.toLocaleString()}
                </strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* IP statistics */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h3 className="text-sm font-semibold text-white">
            Top Source IP Addresses
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Based on captured packet metadata
          </p>

          <div className="mt-5 space-y-3">
            {stats.topSources.length === 0 ? (
              <EmptyState message="No source IP information available." />
            ) : (
              stats.topSources.map((item) => (
                <div
                  key={item.ip}
                  className="flex justify-between gap-3 border-b border-slate-800 pb-3 text-xs"
                >
                  <span className="font-mono text-slate-300">{item.ip}</span>

                  <strong className="text-sky-400">{item.count} packets</strong>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h3 className="text-sm font-semibold text-white">
            Top Destination IP Addresses
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Based on captured packet metadata
          </p>

          <div className="mt-5 space-y-3">
            {stats.topDestinations.length === 0 ? (
              <EmptyState message="No destination IP information available." />
            ) : (
              stats.topDestinations.map((item) => (
                <div
                  key={item.ip}
                  className="flex justify-between gap-3 border-b border-slate-800 pb-3 text-xs"
                >
                  <span className="font-mono text-slate-300">{item.ip}</span>

                  <strong className="text-emerald-400">
                    {item.count} packets
                  </strong>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Recent packets */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Recent Captured Packets
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Latest packet metadata received from Scapy
            </p>
          </div>

          <span className="rounded-md border border-slate-700 px-2 py-1 text-[9px] font-bold text-slate-400">
            LATEST 50
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wide text-slate-500">
                <th className="px-3 py-3">Time</th>
                <th className="px-3 py-3">Source</th>
                <th className="px-3 py-3">Destination</th>
                <th className="px-3 py-3">Protocol</th>
                <th className="px-3 py-3">Length</th>
              </tr>
            </thead>

            <tbody>
              {stats.recentPackets.map((packet) => (
                <tr
                  key={packet.id}
                  className="border-b border-slate-800/70 hover:bg-slate-800/40"
                >
                  <td className="px-3 py-4 text-slate-400">
                    {new Date(packet.time).toLocaleTimeString()}
                  </td>

                  <td className="px-3 py-4 font-mono text-slate-300">
                    {packet.source}
                    {packet.sourcePort && `:${packet.sourcePort}`}
                  </td>

                  <td className="px-3 py-4 font-mono text-slate-300">
                    {packet.destination}
                    {packet.destinationPort && `:${packet.destinationPort}`}
                  </td>

                  <td className="px-3 py-4">
                    <span className="rounded-md bg-sky-500/10 px-2 py-1 text-sky-400">
                      {packet.protocol}
                    </span>
                  </td>

                  <td className="px-3 py-4 text-slate-400">
                    {formatBytes(packet.bytes)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {stats.recentPackets.length === 0 && (
            <EmptyState message="No packets captured. Select an interface and start monitoring." />
          )}
        </div>
      </section>

      <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-4 text-[11px] leading-5 text-sky-200">
        <strong>Monitoring information:</strong> Packet counts and protocol
        statistics come from actual captured traffic when monitoring is active.
        The application records selected packet metadata only and does not
        retain packet payloads.
      </div>
    </div>
  );
}
