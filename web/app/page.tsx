"use client";

import React, { useState } from "react";

type ContextMode = "speech" | "music" | "quiet";
type MonitoringMode = "live" | "post_stream" | "historical";

interface AnomalyItem {
  id: string;
  timestamp: string;
  seconds: number;
  issue: string;
  severity: "critical" | "high" | "medium";
  duration: string;
  measured: string;
  status: "active" | "resolved";
}

const SAMPLE_ANOMALIES: AnomalyItem[] = [
  {
    id: "1",
    timestamp: "00:08:20",
    seconds: 500,
    issue: "Background noise",
    severity: "medium",
    duration: "30s",
    measured: "-32 dBFS noise floor",
    status: "resolved",
  },
  {
    id: "2",
    timestamp: "00:24:50",
    seconds: 1490,
    issue: "Audio clipping",
    severity: "high",
    duration: "18s",
    measured: "-0.1 dBFS peak",
    status: "resolved",
  },
  {
    id: "3",
    timestamp: "00:42:16",
    seconds: 2536,
    issue: "Audio loss",
    severity: "critical",
    duration: "48s",
    measured: "-64.0 dBFS",
    status: "resolved",
  },
  {
    id: "4",
    timestamp: "01:18:02",
    seconds: 4682,
    issue: "Electrical hum (50Hz)",
    severity: "medium",
    duration: "24s",
    measured: "42% 50Hz energy",
    status: "resolved",
  },
];

export default function AudioWatchDashboard() {
  const [monitoringMode, setMonitoringMode] = useState<MonitoringMode>("live");
  const [contextMode, setContextMode] = useState<ContextMode>("speech");
  const [youtubeId, setYoutubeId] = useState("dQw4w9WgXcQ");

  const severityBadge = (severity: AnomalyItem["severity"]) => {
    if (severity === "critical")
      return "bg-red-500/15 text-red-400 border border-red-500/30";
    if (severity === "high")
      return "bg-amber-500/15 text-amber-400 border border-amber-500/30";
    return "bg-yellow-500/15 text-yellow-300 border border-yellow-500/30";
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <h1 className="text-2xl font-bold tracking-tight text-white">
                AudioWatch
              </h1>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400 border border-emerald-500/30">
                Live Observability
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-400">
              Hybrid DSP + AI broadcast audio monitoring for YouTube livestreams &amp; archives.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["live", "post_stream", "historical"] as MonitoringMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setMonitoringMode(mode)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  monitoringMode === mode
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800"
                }`}
              >
                {mode === "live"
                  ? "Real-Time Stream"
                  : mode === "post_stream"
                  ? "Post-Stream Report"
                  : "Historical Audit"}
              </button>
            ))}
          </div>
        </header>

        {/* KPI Grid */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Short-Term Loudness</p>
            <p className="mt-1 text-2xl font-semibold text-white">-16.2 LUFS</p>
            <p className="mt-1 text-xs text-emerald-400">Target: -14 to -18 LUFS</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Speech Quality (MOS)</p>
            <p className="mt-1 text-2xl font-semibold text-white">4.2 / 5.0</p>
            <p className="mt-1 text-xs text-emerald-400">NISQA + Silero VAD</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Audio Quality Score</p>
            <p className="mt-1 text-2xl font-semibold text-white">92 / 100</p>
            <p className="mt-1 text-xs text-slate-400">Healthy time: 99.2%</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Context Mode</p>
            <div className="mt-2 flex gap-1.5">
              {(["speech", "music", "quiet"] as ContextMode[]).map((ctx) => (
                <button
                  key={ctx}
                  onClick={() => setContextMode(ctx)}
                  className={`rounded px-2 py-1 text-xs capitalize transition ${
                    contextMode === ctx
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {ctx}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Timestamped Anomaly Report */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Detected Anomalies — Sunday Live Service
              </h2>
              <p className="text-xs text-slate-400">
                Click any timestamp to jump directly to the issue on YouTube.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="yt-id" className="text-xs text-slate-400">
                YouTube ID:
              </label>
              <input
                id="yt-id"
                value={youtubeId}
                onChange={(e) => setYoutubeId(e.target.value)}
                className="w-36 rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400">
                  <th className="py-2.5 pr-4">Timestamp</th>
                  <th className="py-2.5 pr-4">Issue</th>
                  <th className="py-2.5 pr-4">Severity</th>
                  <th className="py-2.5 pr-4">Duration</th>
                  <th className="py-2.5 pr-4">Measured</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {SAMPLE_ANOMALIES.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40">
                    <td className="py-3 pr-4 font-mono text-xs">
                      <a
                        href={`https://www.youtube.com/watch?v=${encodeURIComponent(
                          youtubeId
                        )}&t=${item.seconds}s`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-indigo-400 hover:underline"
                      >
                        {item.timestamp}
                      </a>
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-200">
                      {item.issue}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs capitalize ${severityBadge(
                          item.severity
                        )}`}
                      >
                        {item.severity}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{item.duration}</td>
                    <td className="py-3 pr-4 text-xs text-slate-400">
                      {item.measured}
                    </td>
                    <td className="py-3 text-xs text-emerald-400 capitalize">
                      {item.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
