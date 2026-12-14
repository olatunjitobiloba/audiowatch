"use client";

import React, { useMemo, useState } from "react";

type ContextMode = "speech" | "music" | "quiet";
type MonitoringMode = "live" | "post_stream" | "historical";

interface AnomalyItem {
  id: string;
  timestamp: string;
  seconds: number;
  pctOffset: number;
  issue: string;
  severity: "critical" | "high" | "medium";
  duration: string;
  measured: string;
  cause: string;
  action: string;
}

const STREAM_ANOMALIES: AnomalyItem[] = [
  {
    id: "1",
    timestamp: "00:08:20",
    seconds: 500,
    pctOffset: 6.2,
    issue: "Background noise",
    severity: "medium",
    duration: "30s",
    measured: "-32.0 dBFS floor",
    cause: "Ambient HVAC / crowd bleed into open condenser mic.",
    action: "Engage high-pass filter at 80Hz and tighten noise gate.",
  },
  {
    id: "2",
    timestamp: "00:24:50",
    seconds: 1490,
    pctOffset: 18.4,
    issue: "Audio clipping",
    severity: "high",
    duration: "18s",
    measured: "-0.1 dBFS peak",
    cause: "Vocalist/speaker pushed preamp into digital full-scale.",
    action: "Lower channel preamp gain by 4 dB; enable master limiter.",
  },
  {
    id: "3",
    timestamp: "00:42:16",
    seconds: 2536,
    pctOffset: 31.3,
    issue: "Audio loss",
    severity: "critical",
    duration: "48s",
    measured: "-64.0 dBFS",
    cause: "Muted main bus or disconnected OBS audio interface.",
    action: "Check mixer main L/R output, OBS meters, and YouTube playback.",
  },
  {
    id: "4",
    timestamp: "01:18:02",
    seconds: 4682,
    pctOffset: 57.8,
    issue: "Electrical hum (50Hz)",
    severity: "medium",
    duration: "24s",
    measured: "42% 50Hz energy",
    cause: "Ground loop / generator inverter hum on stage snake.",
    action: "Engage DI box ground lift or 50Hz notch filter.",
  },
];

export default function AudioWatchConsole() {
  const [monitoringMode, setMonitoringMode] = useState<MonitoringMode>("live");
  const [contextMode, setContextMode] = useState<ContextMode>("speech");
  const [youtubeId, setYoutubeId] = useState("dQw4w9WgXcQ");
  const [selectedId, setSelectedId] = useState<string>("3");

  // Interactive 5s window tester
  const [simRms, setSimRms] = useState<number>(-18);
  const [simLufs, setSimLufs] = useState<number>(-16.2);
  const [simHum, setSimHum] = useState<number>(8);

  const selectedAnomaly = useMemo(
    () => STREAM_ANOMALIES.find((a) => a.id === selectedId) ?? STREAM_ANOMALIES[0],
    [selectedId]
  );

  const liveVerdict = useMemo(() => {
    if (simRms <= -50) {
      return { label: "CRITICAL: AUDIO LOSS", color: "text-red-400 border-red-500/40 bg-red-500/10" };
    }
    if (simHum >= 35) {
      return { label: "MEDIUM: 50Hz HUM", color: "text-amber-300 border-amber-500/40 bg-amber-500/10" };
    }
    if (contextMode !== "quiet" && simLufs < -30) {
      return { label: "HIGH: LOW VOLUME", color: "text-amber-400 border-amber-500/40 bg-amber-500/10" };
    }
    if (simLufs > -8) {
      return { label: "HIGH: EXCESSIVE LOUDNESS", color: "text-red-400 border-red-500/40 bg-red-500/10" };
    }
    return { label: "NOMINAL SIGNAL", color: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10" };
  }, [simRms, simLufs, simHum, contextMode]);

  const meterWidth = Math.max(4, Math.min(100, ((simRms + 65) / 65) * 100));

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#E8ECEF]">
      {/* Top Broadcast Bar */}
      <header className="border-b border-[#23272F] bg-[#14161A]/90 backdrop-blur px-4 py-3.5 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#10B981]" />
            <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">
              AUDIOWATCH
            </span>
            <span className="hidden sm:inline-block text-xs font-[family-name:var(--font-mono)] text-slate-400 border-l border-[#23272F] pl-3">
              MASTER CONTROL // YOUTUBE OBSERVABILITY
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["live", "post_stream", "historical"] as MonitoringMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setMonitoringMode(mode)}
                className={`rounded border px-3 py-1.5 text-xs font-[family-name:var(--font-mono)] uppercase tracking-wider transition ${
                  monitoringMode === mode
                    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                    : "border-[#23272F] bg-[#0B0C0E] text-slate-400 hover:text-slate-200"
                }`}
              >
                {mode === "live" ? "Real-Time" : mode === "post_stream" ? "Post-Stream" : "Historical"}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8">
        {/* Signature Element: Broadcast Timeline Strip */}
        <section className="rounded-lg border border-[#23272F] bg-[#14161A] p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-base font-semibold">
                Sunday Live Service — 2h 15m Broadcast Timeline
              </h1>
              <p className="text-xs text-slate-400">
                Click any incident marker on the timeline to inspect telemetry or jump to YouTube.
              </p>
            </div>
            <div className="flex items-center gap-3 font-[family-name:var(--font-mono)] text-xs">
              <span className="text-emerald-400">SCORE 92/100</span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-300">HEALTHY 99.2%</span>
            </div>
          </div>

          {/* Timeline Bar */}
          <div className="relative h-10 w-full rounded border border-[#23272F] bg-[#0B0C0E] px-2 flex items-center">
            <div className="h-1.5 w-full rounded-full bg-emerald-500/25 relative">
              {STREAM_ANOMALIES.map((item) => {
                const dotColor =
                  item.severity === "critical"
                    ? "bg-red-500 shadow-[0_0_10px_#EF4444]"
                    : item.severity === "high"
                    ? "bg-amber-400 shadow-[0_0_8px_#F59E0B]"
                    : "bg-yellow-300";
                const isSelected = item.id === selectedId;
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    title={`${item.timestamp} — ${item.issue}`}
                    style={{ left: `${item.pctOffset}%` }}
                    className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full ${dotColor} transition-transform ${
                      isSelected ? "scale-125 ring-2 ring-white" : "hover:scale-110"
                    }`}
                  />
                );
              })}
            </div>
          </div>
          <div className="mt-2 flex justify-between font-[family-name:var(--font-mono)] text-[11px] text-slate-500">
            <span>00:00:00</span>
            <span>00:45:00</span>
            <span>01:30:00</span>
            <span>02:15:00</span>
          </div>
        </section>

        {/* Two-Column Console: Left = Meters + 5s Simulator | Right = Incident Inspector & Telegram */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column */}
          <section className="lg:col-span-5 space-y-4">
            <div className="rounded-lg border border-[#23272F] bg-[#14161A] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-wider text-slate-300">
                  5s Window DSP Simulator
                </h2>
                <span className={`rounded border px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] ${liveVerdict.color}`}>
                  {liveVerdict.label}
                </span>
              </div>

              {/* Context Mode Switcher */}
              <div className="flex items-center justify-between border-y border-[#23272F] py-3">
                <span className="text-xs text-slate-400">Context Mode</span>
                <div className="flex gap-1.5">
                  {(["speech", "music", "quiet"] as ContextMode[]).map((ctx) => (
                    <button
                      key={ctx}
                      onClick={() => setContextMode(ctx)}
                      className={`rounded px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs uppercase transition ${
                        contextMode === ctx
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50"
                          : "bg-[#0B0C0E] text-slate-400 border border-[#23272F]"
                      }`}
                    >
                      {ctx}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live VU Bar */}
              <div>
                <div className="flex justify-between font-[family-name:var(--font-mono)] text-xs mb-1.5">
                  <span className="text-slate-400">RMS LEVEL</span>
                  <span>{simRms.toFixed(1)} dBFS</span>
                </div>
                <div className="h-3 w-full rounded bg-[#0B0C0E] border border-[#23272F] overflow-hidden">
                  <div
                    style={{ width: `${meterWidth}%` }}
                    className={`h-full transition-all duration-150 ${
                      simRms <= -50 ? "bg-red-500" : simRms > -3 ? "bg-amber-400" : "bg-emerald-500"
                    }`}
                  />
                </div>
              </div>

              {/* Sliders */}
              <div className="space-y-3 pt-1 font-[family-name:var(--font-mono)] text-xs">
                <label className="block">
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>RMS (dBFS)</span>
                    <span>{simRms} dBFS</span>
                  </div>
                  <input
                    type="range"
                    min={-65}
                    max={0}
                    step={1}
                    value={simRms}
                    onChange={(e) => setSimRms(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>Short-Term Loudness (LUFS)</span>
                    <span>{simLufs.toFixed(1)} LUFS</span>
                  </div>
                  <input
                    type="range"
                    min={-45}
                    max={-4}
                    step={0.5}
                    value={simLufs}
                    onChange={(e) => setSimLufs(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>50Hz / 60Hz Hum Energy</span>
                    <span>{simHum}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    step={1}
                    value={simHum}
                    onChange={(e) => setSimHum(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </label>
              </div>
            </div>
          </section>

          {/* Right Column */}
          <section className="lg:col-span-7 space-y-4">
            <div className="rounded-lg border border-[#23272F] bg-[#14161A] p-5 space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-wider text-slate-300">
                  Incident Inspector
                </h2>
                <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs">
                  <span className="text-slate-400">YT_ID:</span>
                  <input
                    value={youtubeId}
                    onChange={(e) => setYoutubeId(e.target.value)}
                    className="w-32 rounded border border-[#23272F] bg-[#0B0C0E] px-2 py-1 text-slate-200 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded border border-[#23272F] bg-[#0B0C0E] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-[family-name:var(--font-display)] text-base font-semibold text-white">
                    {selectedAnomaly.issue}
                  </span>
                  <a
                    href={`https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}&t=${selectedAnomaly.seconds}s`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-[family-name:var(--font-mono)] text-xs text-emerald-300 hover:bg-emerald-500/20"
                  >
                    Jump to {selectedAnomaly.timestamp} ↗
                  </a>
                </div>
                <p className="font-[family-name:var(--font-mono)] text-xs text-slate-400">
                  Measured: {selectedAnomaly.measured} · Duration: {selectedAnomaly.duration}
                </p>
                <p className="text-xs text-slate-300 pt-1">
                  <strong className="text-slate-400">Cause:</strong> {selectedAnomaly.cause}
                </p>
                <p className="text-xs text-emerald-300">
                  <strong className="text-slate-400">Action:</strong> {selectedAnomaly.action}
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
