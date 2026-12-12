import { z } from "zod";

const locationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

const forecastSchema = z.object({
  daily: z.object({
    time: z.array(z.string()),
    weather_code: z.array(z.number()),
    temperature_2m_max: z.array(z.number()),
    temperature_2m_min: z.array(z.number()),
    precipitation_probability_max: z.array(z.number().nullable()),
  }),
});

export type ForecastDay = {
  date: string;
  code: number;
  high: number;
  low: number;
  rainChance: number | null;
};

const UNAVAILABLE_MESSAGE =
  "The weather service isn't responding. Try again in a minute.";

/**
 * POST /api/weather
 *
 * Takes { latitude, longitude } and returns a 10-day forecast from
 * Open-Meteo (https://open-meteo.com), which needs no API key.
 */
export async function POST(request: Request) {
  const location = locationSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!location.success) {
    return Response.json({ error: "Invalid location." }, { status: 400 });
  }

  const params = new URLSearchParams({
    latitude: location.data.latitude.toFixed(2),
    longitude: location.data.longitude.toFixed(2),
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    forecast_days: "10",
    timezone: "auto",
  });

  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      return Response.json({ error: UNAVAILABLE_MESSAGE }, { status: 502 });
    }

    const { daily } = forecastSchema.parse(await res.json());
    const days: ForecastDay[] = daily.time.map((date, i) => ({
      date,
      code: daily.weather_code[i],
      high: daily.temperature_2m_max[i],
      low: daily.temperature_2m_min[i],
      rainChance: daily.precipitation_probability_max[i],
    }));
    return Response.json({ days });
  } catch {
    return Response.json({ error: UNAVAILABLE_MESSAGE }, { status: 502 });
  }
}
