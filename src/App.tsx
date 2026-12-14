import { useState, useEffect, useRef } from "react";
import { WILDFIRE_SCENARIOS } from "./data/wildfireScenarios";
import {
  WildfireTacticalMap,
  type DayNumber,
} from "./components/WildfireTacticalMap";

type TwistId = "NONE" | "WIND_SPIKE" | "EXTRA_VLAT" | "CREW_FATIGUE";

const TWIST_OPTIONS: { id: TwistId; label: string; badgeLabel: string }[] = [
  { id: "NONE", label: "Baseline (No Twist)", badgeLabel: "BASELINE" },
  { id: "WIND_SPIKE", label: "🌪️ 55 mph Wind Spike", badgeLabel: "55 MPH WIND SPIKE" },
  { id: "EXTRA_VLAT", label: "✈️ Extra VLAT Tanker Arrival", badgeLabel: "EXTRA VLAT TANKER ARRIVAL" },
  { id: "CREW_FATIGUE", label: "🛑 Crew Fatigue Escalation", badgeLabel: "CREW FATIGUE ESCALATION" },
];

interface AgentResponse {
  meta: {
    day: number;
    date: string;
    briefing_time: string;
    total_pipeline_ms: number;
    gateway: string;
  };
  specialist_agents: {
    weather: { provider: string; model: string; latency_ms: number; analysis: any };
    progression: { provider: string; model: string; latency_ms: number; analysis: any };
    resources: { provider: string; model: string; latency_ms: number; analysis: any };
  };
  incident_action_plan: {
    provider: string;
    model: string;
    latency_ms: number;
    iap: {
      commander_intent: string;
      cross_agent_conflict_resolutions: { conflict: string; resolution: string }[];
      division_assignments: {
        division_id: string;
        division_name: string;
        tactical_posture: string;
        assigned_resources: string[];
        time_phased_orders: { time_window: string; action: string }[];
        lces_safety_protocol: {
          lookouts: string;
          communications: string;
          escape_routes: string;
          safety_zones: string;
        };
      }[];
    };
  };
}

const CACHE_STORAGE_KEY = "fireline-0600-iap-session-v3";

function loadPersistedCache(): Record<string, AgentResponse> {
  try {
    const raw = window.sessionStorage.getItem(CACHE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, AgentResponse>) : {};
  } catch {
    return {};
  }
}

function savePersistedCache(cache: Record<string, AgentResponse>) {
  try {
    window.sessionStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export default function App() {
  const [selectedDay, setSelectedDay] = useState<DayNumber>(1);
  const [mapDay, setMapDay] = useState<DayNumber>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeTwist, setActiveTwist] = useState<TwistId>("NONE");
  const [data, setData] = useState<AgentResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Running 3 Specialist Agents in parallel (Gemini + DeepSeek + OpenAI) → Synthesizing with DeepSeek..."
  );
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState<boolean>(false);
  const [speakingTarget, setSpeakingTarget] = useState<string | null>(null);
  const responseCache = useRef<Record<string, AgentResponse>>(loadPersistedCache());

  const stopRadioDispatch = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingTarget(null);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakDispatchText = (targetId: string, script: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    if (speakingTarget === targetId) {
      stopRadioDispatch();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.rate = 1.05;
    utterance.pitch = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.startsWith("en-US") && !v.localService) ||
      voices.find((v) => v.lang.startsWith("en"));
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onstart = () => setSpeakingTarget(targetId);
    utterance.onend = () => setSpeakingTarget(null);
    utterance.onerror = () => setSpeakingTarget(null);

    setSpeakingTarget(targetId);
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleRadioDispatch = () => {
    if (!data) return;
    const intent = data.incident_action_plan.iap.commander_intent;
    const conflicts = data.incident_action_plan.iap.cross_agent_conflict_resolutions ?? [];
    const conflictsScript = conflicts
      .map(
        (c, idx) =>
          `Conflict Resolution ${idx + 1}: ${c.conflict}. Action: ${c.resolution}.`
      )
      .join(" ");
    const script = [
      `0600 Incident Action Plan Dispatch, Day ${selectedDay}.`,
      intent,
      conflictsScript,
      "All divisions confirm LCES on tactical channel. Dispatch out.",
    ]
      .filter(Boolean)
      .join(" ");

    speakDispatchText("OPS_CHIEF", script);
  };

  const buildDivisionScript = (
    div: AgentResponse["incident_action_plan"]["iap"]["division_assignments"][number]
  ) => {
    const resources = div.assigned_resources?.length
      ? `Assigned resources: ${div.assigned_resources.join(", ")}.`
      : "";
    const orders = div.time_phased_orders?.length
      ? div.time_phased_orders
          .map((o) => `Window ${o.time_window}: ${o.action}.`)
          .join(" ")
      : "";
    const lces = div.lces_safety_protocol
      ? `LCES protocol. Lookouts: ${div.lces_safety_protocol.lookouts}. Communications: ${div.lces_safety_protocol.communications}. Escape routes: ${div.lces_safety_protocol.escape_routes}. Safety zones: ${div.lces_safety_protocol.safety_zones}.`
      : "";
    return `${div.division_name}. Tactical posture: ${div.tactical_posture}. ${resources} ${orders} ${lces}`;
  };

  const handleToggleDivisionDispatch = (
    div: AgentResponse["incident_action_plan"]["iap"]["division_assignments"][number]
  ) => {
    speakDispatchText(div.division_id, buildDivisionScript(div));
  };

  const handleToggleAllDivisionsDispatch = () => {
    const divisions = data?.incident_action_plan.iap.division_assignments;
    if (!divisions?.length) return;
    const fullScript = [
      `0600 Division Operations Dispatch, Day ${selectedDay}.`,
      ...divisions.map((div) => buildDivisionScript(div)),
      "End of division dispatch.",
    ].join(" ");
    speakDispatchText("ALL_DIVISIONS", fullScript);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setMapDay((prev) => (prev === 3 ? 1 : ((prev + 1) as DayNumber)));
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const runBriefingPipeline = async (
    day: DayNumber,
    twist: TwistId = "NONE",
    forceRefresh = false
  ) => {
    const cacheKey = `${day}:${twist}`;
    if (!forceRefresh && responseCache.current[cacheKey]) {
      setError(null);
      setData(responseCache.current[cacheKey]);
      setFromCache(true);
      return;
    }

    setLoading(true);
    setError(null);
    setFromCache(false);
    setStatusMessage(
      "Running 3 Specialist Agents in parallel (Gemini + DeepSeek + OpenAI) → Synthesizing with DeepSeek..."
    );
    const period = WILDFIRE_SCENARIOS.operational_periods.find((p) => p.day === day);
    if (!period) {
      setError(`No operational period found for Day ${day}`);
      setLoading(false);
      return;
    }

    const clonedPeriod = structuredClone(period);

    if (twist === "WIND_SPIKE") {
      clonedPeriod.weather_agent_input.red_flag_warning = true;
      clonedPeriod.weather_agent_input.current_0600.gusts_mph = 55;
      clonedPeriod.weather_agent_input.current_0600.wind_speed_mph = 34;
      clonedPeriod.weather_agent_input.forecast_windows.unshift({
        window: "07:00 - 13:00 (EMERGENCY SPOT UPDATE)",
        temp_f: "92-98",
        rh_percent: "7-10",
        wind: "ENE 34 mph, gusts to 55 mph",
        fire_behavior_note:
          "EXTREME CRITICAL BURN WINDOW: Gusts exceed 40 mph VLAT grounding threshold; rapid crown runs and 1.2-mile spotting.",
      });
    } else if (twist === "EXTRA_VLAT") {
      clonedPeriod.resources_agent_input.aviation.push({
        id: "VLAT-914",
        name: "Tanker 914 (Boeing 747 Supertanker - Regional Mutual Aid)",
        status: "AVAILABLE IMMEDIATELY at 06:30 (19,200 gal retardant capacity)",
        constraint: "Grounded if surface gusts exceed 40 mph; requires clear valley visibility",
      });
    } else if (twist === "CREW_FATIGUE") {
      clonedPeriod.resources_agent_input.hand_crews.forEach((crew) => {
        if (crew.id === "C-1" || crew.id === "C-2") {
          crew.fatigue_status =
            "RED - Mandatory NWCG 2:1 work/rest cap triggered overnight; restricted to ICP staging or light cold-trailing only";
          crew.consecutive_days_worked += 2;
        }
      });
    }

    try {
      const res = await fetch("/api/generate-iap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incident_metadata: WILDFIRE_SCENARIOS.incident_metadata,
          operational_period: clonedPeriod,
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("application/x-ndjson") && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let finalPayload: AgentResponse | null = null;
        const completed: string[] = [];

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line) continue;
            const event = JSON.parse(line);
            if (event.type === "status" && event.message) {
              setStatusMessage(event.message);
            } else if (event.type === "agent_done") {
              completed.push(`${event.agent} (${event.latency_ms}ms)`);
              setStatusMessage(`Completed: ${completed.join(" • ")}`);
            } else if (event.type === "error") {
              throw new Error(event.details || event.error || "API error");
            } else if (event.type === "done" && event.payload) {
              finalPayload = event.payload as AgentResponse;
            }
          }
        }

        if (!finalPayload) {
          throw new Error("Stream ended before the Incident Action Plan completed.");
        }
        responseCache.current[cacheKey] = finalPayload;
        savePersistedCache(responseCache.current);
        setData(finalPayload);
        setFromCache(false);
      } else {
        const rawText = await res.text();
        let json: any;
        try {
          json = JSON.parse(rawText);
        } catch {
          throw new Error(
            `HTTP ${res.status}: ${rawText.slice(0, 240) || res.statusText}`
          );
        }
        if (!res.ok) throw new Error(json.details || json.error || "API error");
        responseCache.current[cacheKey] = json;
        savePersistedCache(responseCache.current);
        setData(json);
        setFromCache(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run AI Gateway");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDay = (day: DayNumber) => {
    stopRadioDispatch();
    setIsPlaying(false);
    setMapDay(day);
    setSelectedDay(day);
    setActiveTwist("NONE");
  };

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleSelectTwist = (twist: TwistId) => {
    stopRadioDispatch();
    setActiveTwist(twist);
    runBriefingPipeline(selectedDay, twist);
  };

  useEffect(() => {
    setActiveTwist("NONE");
    runBriefingPipeline(selectedDay, "NONE");
  }, [selectedDay]);

  const activeTwistOption = TWIST_OPTIONS.find((t) => t.id === activeTwist);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6 font-sans text-base">
      <header className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 text-sm font-mono font-bold bg-orange-600 text-white rounded">
              IAP-0600
            </span>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              {WILDFIRE_SCENARIOS.incident_metadata.incident_name} (
              {WILDFIRE_SCENARIOS.incident_metadata.incident_number})
            </h1>
          </div>
          <p className="text-sm text-slate-400 mt-1.5">
            {WILDFIRE_SCENARIOS.incident_metadata.jurisdiction} • Multi-Agent Shift Briefing via Netlify AI Gateway
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
          {([1, 2, 3] as DayNumber[]).map((day) => (
            <button
              key={day}
              disabled={loading}
              onClick={() => handleSelectDay(day)}
              className={`px-4 py-2 text-sm font-bold rounded-lg transition cursor-pointer ${
                selectedDay === day && !isPlaying
                  ? "bg-orange-600 text-white shadow-lg"
                  : isPlaying && mapDay === day
                  ? "bg-orange-600/80 text-white shadow-lg"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Day {day} • 06:00 Shift
            </button>
          ))}
          <button
            onClick={handleTogglePlay}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition cursor-pointer border ${
              isPlaying
                ? "bg-amber-600 text-white border-amber-400 shadow-lg"
                : "bg-slate-800 text-emerald-300 border-slate-700 hover:bg-slate-700"
            }`}
            title={isPlaying ? "Pause map animation" : "Animate map through Days 1–3 (uses 0 AI credits)"}
          >
            {isPlaying ? "⏸ Pause" : "▶ Play"}
          </button>
        </div>
      </header>

      <section className="max-w-[1600px] mx-auto mt-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center gap-3 text-center">
          <span className="text-base font-mono uppercase tracking-wider text-amber-400 font-bold">
            Test Different Scenario
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {TWIST_OPTIONS.map((twist) => {
              const isActive = activeTwist === twist.id;
              const isOverride = twist.id !== "NONE";
              return (
                <button
                  key={twist.id}
                  disabled={loading}
                  onClick={() => handleSelectTwist(twist.id)}
                  className={`px-3.5 py-2 text-sm font-semibold rounded-full border transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    isActive
                      ? isOverride
                        ? "bg-amber-600 text-white border-amber-400 shadow"
                        : "bg-slate-800 text-white border-slate-600"
                      : "bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:border-slate-600"
                  }`}
                >
                  {twist.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {(loading || error) && (
        <section className="max-w-[1600px] mx-auto mt-4 space-y-3">
          {loading && (
            <div className="bg-slate-900/90 border border-orange-500/40 rounded-xl p-4 flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-orange-500 animate-ping shrink-0" />
              <span className="text-base font-mono text-orange-300">{statusMessage}</span>
            </div>
          )}

          {error && (
            <div className="bg-red-950/60 border border-red-500/50 text-red-200 p-4 rounded-xl text-base">
              <strong>Gateway Error:</strong> {error}
            </div>
          )}
        </section>
      )}

      <main className="max-w-[1600px] mx-auto mt-8 space-y-10">
        <div className="max-w-[76%] mx-auto">
          <WildfireTacticalMap
            selectedDay={mapDay}
            onSelectDay={handleSelectDay}
            isPlaying={isPlaying}
            onTogglePlay={handleTogglePlay}
          />
        </div>

        {/* Command Band — directly below the map with distinct warm-charcoal surface */}
        <section className="rounded-2xl bg-gradient-to-br from-[#231712] via-[#1c1a24] to-[#151c27] border border-orange-500/35 p-5 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-8 bg-[#1a1310]/80 border border-orange-500/25 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base md:text-lg font-mono font-bold uppercase tracking-wider text-orange-400">
                      Operations Chief • 06:00 Action Plan
                    </span>
                    {activeTwist !== "NONE" && (
                      <span className="px-2 py-0.5 text-xs font-mono font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-400/50 rounded">
                        LIVE OVERRIDE ACTIVE: {activeTwistOption?.badgeLabel}
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-mono text-amber-200/70">
                    {data?.meta.date ??
                      WILDFIRE_SCENARIOS.operational_periods.find((p) => p.day === selectedDay)?.date}
                  </span>
                </div>
                {data && !loading ? (
                  <>
                    <p className="text-base text-white font-medium mt-3 leading-relaxed">
                      {data.incident_action_plan.iap.commander_intent}
                    </p>
                    {typeof window !== "undefined" && "speechSynthesis" in window && (
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                          onClick={handleToggleRadioDispatch}
                          className={`px-4 py-2.5 text-sm font-mono font-bold rounded-xl border transition cursor-pointer flex items-center gap-2 shadow-md ${
                            speakingTarget === "OPS_CHIEF"
                              ? "bg-emerald-600/90 text-white border-emerald-400"
                              : "bg-slate-800/95 hover:bg-slate-700 text-amber-300 border-orange-500/50"
                          }`}
                          title="Read 06:00 Commander Intent & conflict resolutions aloud"
                        >
                          {speakingTarget === "OPS_CHIEF"
                            ? "⏹ Stop Radio Dispatch"
                            : "🔊 Play 06:00 Radio Dispatch"}
                        </button>
                        {speakingTarget === "OPS_CHIEF" && (
                          <div
                            className="flex items-end gap-1 h-8 px-3 py-1.5 rounded-lg bg-black/50 border border-emerald-500/40"
                            aria-label="Live radio audio waveform"
                          >
                            {[40, 85, 55, 100, 65, 90, 45, 80, 60].map((heightPct, idx) => (
                              <span
                                key={idx}
                                className="w-1.5 rounded-full bg-emerald-400 animate-pulse"
                                style={{
                                  height: `${heightPct}%`,
                                  animationDelay: `${idx * 90}ms`,
                                  animationDuration: "550ms",
                                }}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-base text-amber-200/80 font-mono mt-3 animate-pulse">
                    Loading...
                  </p>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-orange-500/20">
                <h4 className="text-xs font-mono uppercase text-amber-300/80 mb-2.5">
                  Cross-Agent Tactical Conflict Resolutions
                </h4>
                {data && !loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {data.incident_action_plan.iap.cross_agent_conflict_resolutions?.map(
                      (c, i) => (
                        <div key={i} className="bg-black/35 border border-orange-500/20 rounded-lg p-3 text-sm">
                          <div className="text-amber-300 font-semibold">⚡ {c.conflict}</div>
                          <div className="text-slate-200 mt-1">→ {c.resolution}</div>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <div className="bg-black/35 border border-orange-500/20 rounded-lg p-3 text-sm font-mono text-slate-400 animate-pulse">
                    Loading...
                  </div>
                )}
              </div>
            </div>

            <aside className="lg:col-span-4 flex flex-col gap-2.5 text-sm font-mono">
              <div className="bg-[#121926]/90 border border-sky-500/25 rounded-lg px-4 py-2.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-slate-400 text-xs">AGENT 1 • Weather Analysis</div>
                  <div className="text-sky-400 font-bold">
                    {data && !loading ? data.specialist_agents.weather.model : "gemini-3.5-flash"}
                  </div>
                </div>
                <div className="text-emerald-400 font-semibold shrink-0">
                  {data && !loading ? `${data.specialist_agents.weather.latency_ms} ms` : "Loading..."}
                </div>
              </div>
              <div className="bg-[#121926]/90 border border-purple-500/25 rounded-lg px-4 py-2.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-slate-400 text-xs">AGENT 2 • Infrared Fire Analysis</div>
                  <div className="text-purple-400 font-bold">
                    {data && !loading
                      ? data.specialist_agents.progression.model
                      : "deepseek/deepseek-v4-flash-0731"}
                  </div>
                </div>
                <div className="text-emerald-400 font-semibold shrink-0">
                  {data && !loading
                    ? `${data.specialist_agents.progression.latency_ms} ms`
                    : "Loading..."}
                </div>
              </div>
              <div className="bg-[#121926]/90 border border-amber-500/25 rounded-lg px-4 py-2.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-slate-400 text-xs">AGENT 3 • Logistics &amp; Personnel</div>
                  <div className="text-amber-400 font-bold">
                    {data && !loading ? data.specialist_agents.resources.model : "gpt-5.4-mini"}
                  </div>
                </div>
                <div className="text-emerald-400 font-semibold shrink-0">
                  {data && !loading
                    ? `${data.specialist_agents.resources.latency_ms} ms`
                    : "Loading..."}
                </div>
              </div>
              <div className="bg-[#121926]/90 border border-orange-500/25 rounded-lg px-4 py-2.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-slate-400 text-xs">Agent 4: Operations Chief Analysis</div>
                  <div className="text-orange-400 font-bold">
                    {data && !loading
                      ? data.incident_action_plan.model
                      : "deepseek/deepseek-v4-flash-0731"}
                  </div>
                </div>
                <div className="text-emerald-400 font-semibold shrink-0">
                  {data && !loading
                    ? `${data.incident_action_plan.latency_ms} ms`
                    : "Loading..."}
                </div>
              </div>
              <div className="bg-[#0e1e1c]/90 border border-emerald-500/35 rounded-lg px-4 py-2.5 flex items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-slate-300 text-xs">
                      {loading
                        ? "TOTAL PIPELINE"
                        : fromCache
                        ? "Cached from this session •"
                        : "TOTAL PIPELINE"}
                    </span>
                    <button
                      disabled={loading}
                      onClick={() => runBriefingPipeline(selectedDay, activeTwist, true)}
                      className="text-xs text-orange-400 hover:text-orange-300 underline cursor-pointer disabled:opacity-50"
                      title="Force a fresh AI Gateway call"
                    >
                      Re-run Live
                    </button>
                  </div>
                  <div className="text-white font-bold">4 Agent Passes</div>
                </div>
                <div className="text-emerald-400 font-semibold shrink-0">
                  {data && !loading
                    ? fromCache
                      ? "0 ms (cached)"
                      : `${data.meta.total_pipeline_ms} ms`
                    : "Loading..."}
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Intelligence & Division Orders Band — cooler slate surface for clear contrast */}
        <section className="rounded-2xl bg-[#0d1424] border border-slate-800/90 p-6 space-y-10">
          <div className="space-y-4">
            <h2 className="text-center text-lg md:text-xl font-mono font-bold uppercase tracking-widest text-slate-200">
              Current AI Analysis
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
                <span className="text-sm font-mono uppercase tracking-wider text-sky-400 font-bold">
                  1. Weather & Fire Behavior
                </span>
                {data && !loading ? (
                  <>
                    <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
                      {data.specialist_agents.weather.analysis.tactical_weather_summary}
                    </p>
                    <div className="mt-3 pt-2.5 border-t border-slate-800 text-sm font-mono text-amber-300">
                      Peak Burn: {data.specialist_agents.weather.analysis.peak_burn_window}
                    </div>
                  </>
                ) : (
                  <p className="text-sm font-mono text-slate-400 mt-2.5 animate-pulse">
                    Loading...
                  </p>
                )}
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
                <span className="text-sm font-mono uppercase tracking-wider text-purple-400 font-bold">
                  2. Overnight Infrared Fire Progression
                </span>
                {data && !loading ? (
                  <>
                    <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
                      {data.specialist_agents.progression.analysis.containment_delta_assessment}
                    </p>
                    <ul className="mt-2.5 space-y-1.5 text-sm text-red-300">
                      {data.specialist_agents.progression.analysis.spot_fire_or_breach_alerts?.map(
                        (alert: string, i: number) => (
                          <li key={i}>• {alert}</li>
                        )
                      )}
                    </ul>
                  </>
                ) : (
                  <p className="text-sm font-mono text-slate-400 mt-2.5 animate-pulse">
                    Loading...
                  </p>
                )}
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
                <span className="text-sm font-mono uppercase tracking-wider text-amber-400 font-bold">
                  3. Resource & Fatigue Audit
                </span>
                {data && !loading ? (
                  <ul className="mt-2.5 space-y-2 text-sm text-slate-300">
                    {data.specialist_agents.resources.analysis.restricted_or_delayed_assets?.map(
                      (item: any, i: number) => (
                        <li key={i} className="bg-slate-950 p-2.5 rounded border border-slate-800">
                          <span className="font-mono font-bold text-amber-300">
                            {item.asset_id} ({item.constraint_type}):
                          </span>{" "}
                          {item.operational_rule}
                        </li>
                      )
                    )}
                  </ul>
                ) : (
                  <p className="text-sm font-mono text-slate-400 mt-2.5 animate-pulse">
                    Loading...
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-6 border-t border-slate-800/70">
            <h2 className="text-center text-lg md:text-xl font-mono font-bold uppercase tracking-widest text-slate-200">
              Plans By Division
            </h2>
            {data && !loading && typeof window !== "undefined" && "speechSynthesis" in window && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={handleToggleAllDivisionsDispatch}
                  className={`px-4 py-2 text-sm font-mono font-bold rounded-xl border transition cursor-pointer flex items-center gap-2 shadow ${
                    speakingTarget === "ALL_DIVISIONS"
                      ? "bg-emerald-600/90 text-white border-emerald-400"
                      : "bg-slate-800/95 hover:bg-slate-700 text-amber-300 border-orange-500/40"
                  }`}
                  title="Play all three division plans in sequence"
                >
                  {speakingTarget === "ALL_DIVISIONS"
                    ? "⏹ Stop All Radio Dispatch"
                    : "🔊 Play All for Radio Dispatch"}
                </button>
                {speakingTarget === "ALL_DIVISIONS" && (
                  <div
                    className="flex items-end gap-1 h-7 px-2.5 py-1 rounded-lg bg-black/50 border border-emerald-500/40"
                    aria-label="Live radio audio waveform"
                  >
                    {[40, 85, 55, 100, 65, 90, 45, 80, 60].map((heightPct, idx) => (
                      <span
                        key={idx}
                        className="w-1 rounded-full bg-emerald-400 animate-pulse"
                        style={{
                          height: `${heightPct}%`,
                          animationDelay: `${idx * 90}ms`,
                          animationDuration: "550ms",
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {data && !loading
                ? data.incident_action_plan.iap.division_assignments?.map((div) => (
                    <div key={div.division_id} className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-3.5 flex flex-col justify-between">
                      <div className="space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-white">{div.division_name}</h3>
                          <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-slate-800 text-orange-300 rounded">
                            {div.tactical_posture}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {div.assigned_resources?.map((res, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 text-xs font-mono bg-slate-950 border border-slate-700 text-slate-200 rounded"
                            >
                              {res}
                            </span>
                          ))}
                        </div>

                        <div className="space-y-2">
                          {div.time_phased_orders?.map((order, idx) => (
                            <div key={idx} className="flex items-start gap-2.5 text-sm bg-slate-950/70 p-2.5 rounded">
                              <span className="font-mono font-bold text-sky-400 shrink-0">{order.time_window}</span>
                              <span className="text-slate-300">{order.action}</span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2.5 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                          <div>
                            <strong className="text-emerald-400">L:</strong> {div.lces_safety_protocol?.lookouts}
                          </div>
                          <div>
                            <strong className="text-emerald-400">C:</strong> {div.lces_safety_protocol?.communications}
                          </div>
                          <div>
                            <strong className="text-emerald-400">E:</strong> {div.lces_safety_protocol?.escape_routes}
                          </div>
                          <div>
                            <strong className="text-emerald-400">S:</strong> {div.lces_safety_protocol?.safety_zones}
                          </div>
                        </div>
                      </div>

                      {typeof window !== "undefined" && "speechSynthesis" in window && (
                        <div className="pt-2 border-t border-slate-800/70 flex flex-wrap items-center gap-2.5">
                          <button
                            onClick={() => handleToggleDivisionDispatch(div)}
                            className={`px-3.5 py-2 text-xs font-mono font-bold rounded-lg border transition cursor-pointer flex items-center gap-1.5 ${
                              speakingTarget === div.division_id
                                ? "bg-emerald-600/90 text-white border-emerald-400"
                                : "bg-slate-800/90 hover:bg-slate-700 text-amber-300 border-orange-500/40"
                            }`}
                            title={`Play ${div.division_id} radio dispatch`}
                          >
                            {speakingTarget === div.division_id
                              ? "⏹ Stop Dispatch"
                              : "🔊 Play Radio Dispatch"}
                          </button>
                          {speakingTarget === div.division_id && (
                            <div
                              className="flex items-end gap-0.5 h-6 px-2 py-1 rounded bg-black/50 border border-emerald-500/40"
                              aria-label="Live radio audio waveform"
                            >
                              {[40, 85, 55, 100, 65, 90, 45, 80, 60].map((heightPct, idx) => (
                                <span
                                  key={idx}
                                  className="w-1 rounded-full bg-emerald-400 animate-pulse"
                                  style={{
                                    height: `${heightPct}%`,
                                    animationDelay: `${idx * 90}ms`,
                                    animationDuration: "550ms",
                                  }}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                : WILDFIRE_SCENARIOS.incident_metadata.divisions.map((div) => (
                    <div key={div.id} className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-white">{div.name}</h3>
                        <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-slate-800 text-slate-400 rounded">
                          {div.id}
                        </span>
                      </div>
                      <p className="text-sm font-mono text-slate-400 animate-pulse">
                        Loading...
                      </p>
                    </div>
                  ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
