import { z } from "zod";

const requestSchema = z.object({
  city: z.string().trim().min(1).max(200),
});

// `results` is left out altogether when nothing matches.
const placesSchema = z.object({
  results: z
    .array(
      z.object({
        name: z.string(),
        latitude: z.number(),
        longitude: z.number(),
        country: z.string().optional(),
        admin1: z.string().optional(),
      }),
    )
    .optional(),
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

async function getJson(url: string) {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Open-Meteo returned ${res.status}`);
  return res.json();
}

/**
 * Looks a city name up with Open-Meteo's geocoding API. Anything after a
 * comma ("Paris, France") picks between places with the same name.
 */
async function findPlace(city: string) {
  const [name, hint] = city.split(",").map((part) => part.trim().toLowerCase());
  const params = new URLSearchParams({ name, count: "10", language: "en" });
  const { results = [] } = placesSchema.parse(
    await getJson(`https://geocoding-api.open-meteo.com/v1/search?${params}`),
  );
  if (!hint) return results[0];
  return (
    results.find((place) =>
      [place.country, place.admin1].some((area) => area?.toLowerCase() === hint),
    ) ?? results[0]
  );
}

/**
 * POST /api/weather
 *
 * Takes { city } and returns { place, days }: a 10-day forecast from
 * Open-Meteo (https://open-meteo.com), which needs no API key.
 */
export async function POST(request: Request) {
  const body = requestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "Enter a starting city." }, { status: 400 });
  }

  try {
    const place = await findPlace(body.data.city);
    if (!place) {
      return Response.json(
        { error: `Couldn't find "${body.data.city}". Check the spelling.` },
        { status: 404 },
      );
    }

    const params = new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      daily:
        "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      forecast_days: "10",
      temperature_unit: "fahrenheit",
      timezone: "auto",
    });
    const { daily } = forecastSchema.parse(
      await getJson(`https://api.open-meteo.com/v1/forecast?${params}`),
    );
    const days: ForecastDay[] = daily.time.map((date, i) => ({
      date,
      code: daily.weather_code[i],
      high: daily.temperature_2m_max[i],
      low: daily.temperature_2m_min[i],
      rainChance: daily.precipitation_probability_max[i],
    }));
    return Response.json({
      place: [place.name, place.country].filter(Boolean).join(", "),
      days,
    });
  } catch {
    return Response.json({ error: UNAVAILABLE_MESSAGE }, { status: 502 });
  }
}
