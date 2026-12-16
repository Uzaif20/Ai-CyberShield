import { useState } from "react";

import {
  FileUp,
  FileCheck2,
  Database,
  Globe,
  Clock3,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  ScanSearch,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { analyzePcapFile } from "../services/api";

const MAX_FILE_SIZE = 25 * 1024 * 1024;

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

  return (bytes / Math.pow(1024, index)).toFixed(2) + " " + units[index];
}

function formatDuration(seconds = 0) {
  const value = Math.floor(seconds);

  const minutes = Math.floor(value / 60);
  const remaining = value % 60;

  return `${minutes}m ${remaining}s`;
}

function SummaryCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">{title}</span>

        <div className="rounded-lg bg-sky-500/10 p-3 text-sky-400">
          <Icon size={21} />
        </div>
      </div>

      <h3 className="mt-5 text-2xl font-bold text-white">{value}</h3>

      <p className="mt-2 text-[11px] text-slate-500">{description}</p>
    </div>
  );
}

export default function PcapAnalyzer() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleFileChange(event) {
    const selected = event.target.files?.[0];

    setError("");
    setResult(null);
    setFile(null);

    if (!selected) return;

    const extension = selected.name.split(".").pop().toLowerCase();

    if (!["pcap", "pcapng"].includes(extension)) {
      setError("Only .pcap and .pcapng files are supported.");
      event.target.value = "";
      return;
    }

    if (selected.size === 0) {
      setError("The selected file is empty.");
      event.target.value = "";
      return;
    }

    if (selected.size > MAX_FILE_SIZE) {
      setError("Maximum upload file size is 25 MB.");
      event.target.value = "";
      return;
    }

    setFile(selected);
  }

  async function handleAnalyze() {
    if (!file || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await analyzePcapFile(file);

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function resetAnalyzer() {
    setFile(null);
    setResult(null);
    setError("");

    const input = document.getElementById("pcap-file-input");

    if (input) {
      input.value = "";
    }
  }

  const protocols = (result?.protocols || []).map((item) => ({
    ...item,
    color: protocolColors[item.name] || protocolColors.Other,
  }));

  const recentPackets = result?.recentPackets || [];

  return (
    <div className="space-y-6">
      {/* Heading */}
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">PCAP File Analyzer</h2>

          <p className="mt-2 text-sm text-slate-400">
            Upload and analyze network packet capture files.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-lg border border-sky-500/20 bg-sky-500/10 px-3 py-2 text-[10px] font-bold text-sky-400">
          <ShieldCheck size={15} />
          OFFLINE FILE ANALYSIS
        </div>
      </section>

      {/* Upload panel */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-sky-500/10 p-3 text-sky-400">
            <FileUp size={22} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">
              Upload Network Capture
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Select a PCAP or PCAPNG file for inspection.
            </p>
          </div>
        </div>

        <label
          htmlFor="pcap-file-input"
          className="flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-700 bg-slate-950/50 px-5 py-8 text-center transition hover:border-sky-500 hover:bg-sky-500/5"
        >
          <div className="mb-4 rounded-full bg-sky-500/10 p-4 text-sky-400">
            <FileUp size={30} />
          </div>

          <p className="text-sm font-semibold text-white">
            {file ? file.name : "Choose a packet capture file"}
          </p>

          <p className="mt-2 text-xs text-slate-400">
            {file
              ? `${formatBytes(file.size)} selected`
              : "Click to browse PCAP or PCAPNG files"}
          </p>

          <span className="mt-4 rounded-md border border-slate-700 px-3 py-2 text-[10px] font-semibold text-sky-400">
            BROWSE FILES
          </span>

          <input
            id="pcap-file-input"
            type="file"
            accept=".pcap,.pcapng"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>

        <div className="mt-4 flex flex-wrap gap-4 text-[10px] text-slate-500">
          <span>Supported: .pcap, .pcapng</span>
          <span>Maximum file size: 25 MB</span>
          <span>Maximum analysis: 100,000 packets</span>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-300">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={handleAnalyze}
            disabled={!file || loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-6 py-3 text-xs font-bold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <ScanSearch size={16} />
            )}

            {loading ? "ANALYZING..." : "ANALYZE PCAP"}
          </button>

          <button
            onClick={resetAnalyzer}
            disabled={loading}
            className="rounded-lg border border-slate-700 px-5 py-3 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            RESET
          </button>
        </div>
      </section>

      {/* Analysis results */}
      {result && (
        <div className="space-y-6">
          <section className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <FileCheck2 className="text-emerald-400" size={22} />

              <div>
                <h3 className="text-sm font-semibold text-emerald-300">
                  Analysis completed successfully
                </h3>

                <p className="mt-1 text-xs text-slate-400">{result.filename}</p>
              </div>
            </div>

            <span className="text-xs text-slate-400">
              {formatBytes(result.fileSizeBytes)}
            </span>
          </section>

          {result.truncated && (
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-300">
              Analysis reached the 100,000-packet processing limit. The returned
              statistics represent the analyzed portion.
            </div>
          )}

          {/* Summary cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Total Packets"
              value={result.totalPackets.toLocaleString()}
              description="Successfully analyzed packets"
              icon={Database}
            />

            <SummaryCard
              title="Total Captured Data"
              value={formatBytes(result.totalBytes)}
              description="Sum of analyzed packet lengths"
              icon={FileCheck2}
            />

            <SummaryCard
              title="Unique Source IPs"
              value={result.uniqueSourceIps}
              description="Distinct source addresses"
              icon={Globe}
            />

            <SummaryCard
              title="Capture Duration"
              value={formatDuration(result.durationSeconds)}
              description="Based on packet timestamps"
              icon={Clock3}
            />
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <h3 className="text-sm font-semibold text-white">
                Packet Timeline
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Packets grouped by captured second
              </p>

              <div className="mt-5 h-[250px]">
                {result.trafficSeries.length === 0 ? (
                  <p className="flex h-full items-center justify-center text-xs text-slate-500">
                    No packet timestamps available.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.trafficSeries}>
                      <defs>
                        <linearGradient
                          id="pcapGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#38bdf8"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#38bdf8"
                            stopOpacity={0}
                          />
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
                        tick={{ fontSize: 10 }}
                        tickLine={false}
                      />

                      <YAxis
                        stroke="#94a3b8"
                        tick={{ fontSize: 10 }}
                        tickLine={false}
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
                        fill="url(#pcapGradient)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <h3 className="text-sm font-semibold text-white">
                Protocol Distribution
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Identified protocol counts
              </p>

              <div className="mt-4 h-[190px]">
                {protocols.length === 0 ? (
                  <p className="flex h-full items-center justify-center text-xs text-slate-500">
                    No protocols found.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={protocols}
                        dataKey="count"
                        nameKey="name"
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={3}
                      >
                        {protocols.map((item) => (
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
                {protocols.map((item) => (
                  <div key={item.name} className="flex justify-between text-xs">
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

          {/* IP summaries */}
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {[
              {
                title: "Top Source IP Addresses",
                items: result.topSources,
                color: "text-sky-400",
              },
              {
                title: "Top Destination IP Addresses",
                items: result.topDestinations,
                color: "text-emerald-400",
              },
            ].map((group) => (
              <div
                key={group.title}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <h3 className="text-sm font-semibold text-white">
                  {group.title}
                </h3>

                <div className="mt-5 space-y-3">
                  {group.items.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No IP information available.
                    </p>
                  ) : (
                    group.items.map((item) => (
                      <div
                        key={item.ip}
                        className="flex justify-between gap-3 border-b border-slate-800 pb-3 text-xs"
                      >
                        <span className="font-mono text-slate-300">
                          {item.ip}
                        </span>

                        <strong className={group.color}>
                          {item.count} packets
                        </strong>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </section>

          {/* Recent packets */}
          <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <h3 className="text-sm font-semibold text-white">
              Recent Analyzed Packets
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Latest 50 packet metadata records
            </p>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wide text-slate-500">
                    <th className="px-3 py-3">Timestamp</th>
                    <th className="px-3 py-3">Source</th>
                    <th className="px-3 py-3">Destination</th>
                    <th className="px-3 py-3">Protocol</th>
                    <th className="px-3 py-3">Application</th>
                    <th className="px-3 py-3">Length</th>
                  </tr>
                </thead>

                <tbody>
                  {recentPackets.map((packet) => (
                    <tr
                      key={packet.id}
                      className="border-b border-slate-800/70 hover:bg-slate-800/40"
                    >
                      <td className="px-3 py-4 text-slate-400">
                        {packet.time
                          ? new Date(packet.time).toLocaleString()
                          : "N/A"}
                      </td>

                      <td className="px-3 py-4 font-mono text-slate-300">
                        {packet.source}
                        {packet.sourcePort && `:${packet.sourcePort}`}
                      </td>

                      <td className="px-3 py-4 font-mono text-slate-300">
                        {packet.destination}
                        {packet.destinationPort && `:${packet.destinationPort}`}
                      </td>

                      <td className="px-3 py-4 text-sky-400">
                        {packet.protocol}
                      </td>

                      <td className="px-3 py-4 text-slate-300">
                        {packet.application}
                      </td>

                      <td className="px-3 py-4 text-slate-400">
                        {formatBytes(packet.bytes)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-4 text-[11px] leading-5 text-sky-200">
            <strong>Analysis note:</strong> These results represent parsed
            packet metadata. They are not AI threat classifications. The
            analysis is limited to the first 100,000 packets when a capture
            exceeds that limit.
          </div>
        </div>
      )}
    </div>
  );
}
