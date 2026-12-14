import type { Config, Context } from "@netlify/functions";
import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";

interface GenerateIAPRequest {
  incident_metadata: Record<string, unknown>;
  operational_period: {
    day: number;
    date: string;
    briefing_time: string;
    operational_period: string;
    weather_agent_input: Record<string, unknown>;
    progression_agent_input: Record<string, unknown>;
    resources_agent_input: Record<string, unknown>;
  };
}

function parseModelJson<T>(raw: string, agentLabel: string): T {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  const startIdx = cleaned.indexOf("{");
  const endIdx = cleaned.lastIndexOf("}");
  const jsonCandidate =
    startIdx !== -1 && endIdx !== -1 && endIdx > startIdx
      ? cleaned.slice(startIdx, endIdx + 1)
      : cleaned;
  try {
    return JSON.parse(jsonCandidate) as T;
  } catch (err) {
    throw new Error(
      `${agentLabel} returned invalid/truncated JSON: ${
        err instanceof Error ? err.message : String(err)
      }`
    );
  }
}

async function runWeatherAgent(
  genAI: GoogleGenAI,
  weatherInput: Record<string, unknown>
) {
  const start = performance.now();
  const model = "gemini-3.5-flash";

  const prompt = `You are a Wildland Fire Behavior & IMET Agent.
Analyze the RAWS & NWS spot forecast JSON and return ONLY minified valid JSON (no markdown, no extra whitespace) matching this schema:
{"red_flag_active":boolean,"peak_burn_window":"string","critical_wind_shifts":["max 2 short strings"],"aviation_weather_constraints":["max 2 short strings"],"tactical_weather_summary":"max 2 short sentences"}

WEATHER DATA:
${JSON.stringify(weatherInput)}`;

  const response = await genAI.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      thinkingConfig: { thinkingBudget: 0 },
    },
  });

  const durationMs = Math.round(performance.now() - start);
  return {
    agent: "Fire Behavior & Weather Analyst",
    provider: "Google Gemini",
    model,
    latency_ms: durationMs,
    analysis: parseModelJson<Record<string, unknown>>(
      response.text || "{}",
      "Weather Agent (Gemini)"
    ),
  };
}

async function runProgressionAgent(
  openai: OpenAI,
  progressionInput: Record<string, unknown>,
  divisions: unknown
) {
  const start = performance.now();
  const model = "deepseek/deepseek-v4-flash-0731";

  const completion = await openai.chat.completions.create({
    model,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are a Wildland Fire Situation Unit & NIROPS Infrared Progression Agent.
Compare overnight fire perimeter growth against division values-at-risk. Return ONLY valid JSON matching this schema:
{
  "containment_delta_assessment": "string",
  "priority_divisions_ranked": [
    {
      "division_id": "string",
      "threat_level": "CRITICAL | HIGH | MODERATE | LOW",
      "primary_objective": "string",
      "time_sensitivity_note": "string"
    }
  ],
  "spot_fire_or_breach_alerts": ["string"]
}`,
      },
      {
        role: "user",
        content: JSON.stringify({ divisions, progression: progressionInput }),
      },
    ],
  });

  const durationMs = Math.round(performance.now() - start);
  const content = completion.choices[0]?.message?.content || "{}";
  return {
    agent: "Overnight Progression & IR Analyst",
    provider: "DeepSeek (AI Gateway)",
    model,
    latency_ms: durationMs,
    analysis: parseModelJson<Record<string, unknown>>(
      content,
      "Progression Agent (DeepSeek)"
    ),
  };
}

async function runResourcesAgent(
  openai: OpenAI,
  resourcesInput: Record<string, unknown>
) {
  const start = performance.now();
  const model = "gpt-5.4-mini";

  const completion = await openai.chat.completions.create({
    model,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are a Wildland Fire Logistics & Resources Unit Leader (RESL).
Audit crew work/rest fatigue, mechanical out-of-service flags, and aviation weather/visibility holds.
Return ONLY valid JSON matching this schema:
{
  "combat_ready_assets": ["string (ID + name + capability)"],
  "restricted_or_delayed_assets": [
    {
      "asset_id": "string",
      "constraint_type": "FATIGUE | MECHANICAL | WEATHER_HOLD | DEMOB",
      "operational_rule": "string (exact time or duty restriction)"
    }
  ],
  "reassignment_recommendations": ["string"]
}`,
      },
      {
        role: "user",
        content: JSON.stringify(resourcesInput),
      },
    ],
  });

  const durationMs = Math.round(performance.now() - start);
  const content = completion.choices[0]?.message?.content || "{}";
  return {
    agent: "Logistics & Resource Officer",
    provider: "OpenAI",
    model,
    latency_ms: durationMs,
    analysis: parseModelJson<Record<string, unknown>>(
      content,
      "Resources Agent (OpenAI)"
    ),
  };
}

async function runOperationsChiefAgent(
  openai: OpenAI,
  params: {
  incident_metadata: Record<string, unknown>;
  day: number;
  date: string;
  operational_period: string;
  weatherReport: Record<string, unknown>;
  progressionReport: Record<string, unknown>;
  resourcesReport: Record<string, unknown>;
}) {
  const start = performance.now();
  const model = "deepseek/deepseek-v4-flash-0731";

  const completion = await openai.chat.completions.create({
    model,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are the Operations Section Chief (OSC) leading the 06:00 AM IAP briefing.
Synthesize the Weather, Progression, and Resources reports into a tight, time-phased tactical battle plan.
Resolve conflicts explicitly (e.g., aerial/dozer attacks before peak winds, crew fatigue caps, aviation holds).
STRICT OUTPUT RULES (critical for speed & budget):
- Return ONLY minified single-line valid JSON (no markdown fences, no pretty-printing).
- commander_intent: 1-2 short sentences (<= 35 words).
- cross_agent_conflict_resolutions: 2 items max (<= 18 words per field).
- division_assignments: exactly 3 divisions (DIV-A, DIV-B, DIV-C).
  - assigned_resources: short IDs/names only (e.g. "VLAT-910", "C-1 Arrowhead IHC").
  - time_phased_orders: 2 orders max per division (<= 14 words each).
  - lces_safety_protocol: <= 6 words per field.
Schema:
{"commander_intent":"string","cross_agent_conflict_resolutions":[{"conflict":"string","resolution":"string"}],"division_assignments":[{"division_id":"DIV-A|DIV-B|DIV-C","division_name":"string","tactical_posture":"DIRECT ATTACK|INDIRECT / CONTINGENCY|STRUCTURE DEFENSE|MOP-UP & PATROL","assigned_resources":["string"],"time_phased_orders":[{"time_window":"string","action":"string"}],"lces_safety_protocol":{"lookouts":"string","communications":"string","escape_routes":"string","safety_zones":"string"}}]}`,
      },
      {
        role: "user",
        content: JSON.stringify(params),
      },
    ],
  });

  const durationMs = Math.round(performance.now() - start);
  const rawText = completion.choices[0]?.message?.content || "{}";
  const finishReason = completion.choices[0]?.finish_reason || "unknown";

  return {
    agent: "Operations Section Chief",
    provider: "DeepSeek (AI Gateway)",
    model,
    latency_ms: durationMs,
    iap: parseModelJson<Record<string, unknown>>(
      rawText,
      `Operations Chief (DeepSeek, finish_reason=${finishReason})`
    ),
  };
}

export default async (req: Request, _context: Context) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed. Use POST." }, { status: 405 });
  }

  const pipelineStart = performance.now();

  try {
    const body = (await req.json()) as GenerateIAPRequest;
    const { incident_metadata, operational_period } = body;

    if (!incident_metadata || !operational_period) {
      return Response.json(
        { error: "Missing incident_metadata or operational_period in request body." },
        { status: 400 }
      );
    }

    const missingEnv: string[] = [];
    if (!process.env.GEMINI_API_KEY) missingEnv.push("GEMINI_API_KEY");
    if (!process.env.OPENAI_API_KEY) missingEnv.push("OPENAI_API_KEY");

    if (missingEnv.length > 0) {
      return Response.json(
        {
          error: "Netlify AI Gateway credentials not injected yet",
          details: `Missing runtime env vars: ${missingEnv.join(", ")}. Ensure the project is on a credit-based Netlify plan with AI Features enabled, then redeploy to production once to activate the gateway.`,
        },
        { status: 503 }
      );
    }

    const genAI = new GoogleGenAI({});
    const openai = new OpenAI();

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (obj: Record<string, unknown>) => {
          controller.enqueue(encoder.encode(`${JSON.stringify(obj)}\n`));
        };

        const heartbeat = setInterval(() => {
          try {
            send({ type: "ping" });
          } catch {
            clearInterval(heartbeat);
          }
        }, 5000);

        try {
          send({
            type: "status",
            message: "Running Weather, IR Progression, and Logistics agents in parallel...",
          });

          const weatherPromise = runWeatherAgent(
            genAI,
            operational_period.weather_agent_input
          ).then((res) => {
            send({ type: "agent_done", agent: "weather", model: res.model, latency_ms: res.latency_ms });
            return res;
          });

          const progressionPromise = runProgressionAgent(
            openai,
            operational_period.progression_agent_input,
            incident_metadata.divisions
          ).then((res) => {
            send({ type: "agent_done", agent: "progression", model: res.model, latency_ms: res.latency_ms });
            return res;
          });

          const resourcesPromise = runResourcesAgent(
            openai,
            operational_period.resources_agent_input
          ).then((res) => {
            send({ type: "agent_done", agent: "resources", model: res.model, latency_ms: res.latency_ms });
            return res;
          });

          const [weatherSettled, progressionSettled, resourcesSettled] =
            await Promise.allSettled([
              weatherPromise,
              progressionPromise,
              resourcesPromise,
            ]);

          const weatherResult =
            weatherSettled.status === "fulfilled"
              ? weatherSettled.value
              : {
                  agent: "Fire Behavior & Weather Analyst",
                  provider: "Google Gemini (Fallback)",
                  model: "gemini-3.5-flash (unavailable)",
                  latency_ms: 0,
                  degraded: true,
                  analysis: {
                    red_flag_active: Boolean(
                      (operational_period.weather_agent_input as Record<string, unknown>)
                        ?.red_flag_warning
                    ),
                    peak_burn_window: "Unavailable (Agent timeout/fallback)",
                    critical_wind_shifts: [],
                    aviation_weather_constraints: [],
                    tactical_weather_summary: `Weather agent unavailable (${
                      weatherSettled.reason instanceof Error
                        ? weatherSettled.reason.message
                        : String(weatherSettled.reason)
                    }). Refer to raw RAWS/NWS input and prioritize LCES.`,
                  },
                };

          const progressionResult =
            progressionSettled.status === "fulfilled"
              ? progressionSettled.value
              : {
                  agent: "Overnight Progression & IR Analyst",
                  provider: "DeepSeek (Fallback)",
                  model: "deepseek/deepseek-v4-flash-0731 (unavailable)",
                  latency_ms: 0,
                  degraded: true,
                  analysis: {
                    containment_delta_assessment: `IR Progression agent unavailable (${
                      progressionSettled.reason instanceof Error
                        ? progressionSettled.reason.message
                        : String(progressionSettled.reason)
                    }). Synthesizing from remaining specialist reports.`,
                    priority_divisions_ranked: [],
                    spot_fire_or_breach_alerts: [],
                  },
                };

          const resourcesResult =
            resourcesSettled.status === "fulfilled"
              ? resourcesSettled.value
              : {
                  agent: "Logistics & Resource Officer",
                  provider: "OpenAI (Fallback)",
                  model: "gpt-5.4-mini (unavailable)",
                  latency_ms: 0,
                  degraded: true,
                  analysis: {
                    combat_ready_assets: [],
                    restricted_or_delayed_assets: [
                      {
                        asset_id: "LOGISTICS-FALLBACK",
                        constraint_type: "WEATHER_HOLD",
                        operational_rule: `Resources agent unavailable (${
                          resourcesSettled.reason instanceof Error
                            ? resourcesSettled.reason.message
                            : String(resourcesSettled.reason)
                        }). Verify crew work/rest caps manually.`,
                      },
                    ],
                    reassignment_recommendations: [],
                  },
                };

          send({
            type: "status",
            message: "Synthesizing 06:00 AM Action Plan with Operations Chief (DeepSeek)...",
          });

          const opsChiefResult = await runOperationsChiefAgent(openai, {
            incident_metadata,
            day: operational_period.day,
            date: operational_period.date,
            operational_period: operational_period.operational_period,
            weatherReport: weatherResult.analysis,
            progressionReport: progressionResult.analysis,
            resourcesReport: resourcesResult.analysis,
          });

          const totalPipelineMs = Math.round(performance.now() - pipelineStart);

          send({
            type: "done",
            payload: {
              meta: {
                day: operational_period.day,
                date: operational_period.date,
                briefing_time: operational_period.briefing_time,
                total_pipeline_ms: totalPipelineMs,
                gateway: "Netlify AI Gateway (Multi-Provider Parallel + Synthesis)",
              },
              specialist_agents: {
                weather: weatherResult,
                progression: progressionResult,
                resources: resourcesResult,
              },
              incident_action_plan: opsChiefResult,
            },
          });
        } catch (err) {
          console.error("IAP Generation Error:", err);
          send({
            type: "error",
            error: "Failed to generate 06:00 AM Incident Action Plan",
            details: err instanceof Error ? err.message : String(err),
          });
        } finally {
          clearInterval(heartbeat);
          controller.close();
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (err) {
    console.error("IAP Generation Error:", err);
    return Response.json(
      {
        error: "Failed to generate 06:00 AM Incident Action Plan",
        details: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  }
};

export const config: Config = {
  path: "/api/generate-iap",
};
