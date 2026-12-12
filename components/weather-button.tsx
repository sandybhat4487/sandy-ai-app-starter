"use client";

import { useState } from "react";
import type { ForecastDay } from "@/app/api/weather/route";

type WeatherState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; days: ForecastDay[] }
  | { status: "error"; message: string };

/** Turns a WMO weather code (what Open-Meteo returns) into words. */
function describeWeather(code: number) {
  if (code === 0) return "☀️ Clear";
  if (code <= 2) return "🌤️ Partly cloudy";
  if (code === 3) return "☁️ Overcast";
  if (code <= 48) return "🌫️ Fog";
  if (code <= 57) return "🌦️ Drizzle";
  if (code <= 67) return "🌧️ Rain";
  if (code <= 77) return "🌨️ Snow";
  if (code <= 82) return "🌧️ Rain showers";
  if (code <= 86) return "🌨️ Snow showers";
  return "⛈️ Thunderstorm";
}

function formatDate(date: string) {
  // The time part makes the browser read the date as local, not UTC.
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/**
 * "Show my weather" button: asks the browser for the visitor's location,
 * then fetches a 10-day forecast from our /api/weather route.
 */
export function WeatherButton() {
  const [state, setState] = useState<WeatherState>({ status: "idle" });

  async function loadForecast({ coords }: GeolocationPosition) {
    try {
      const res = await fetch("/api/weather", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Rounded to about 1 km: enough for a forecast.
        body: JSON.stringify({
          latitude: Math.round(coords.latitude * 100) / 100,
          longitude: Math.round(coords.longitude * 100) / 100,
        }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.days)) {
        setState({
          status: "error",
          message: data.error ?? "Something went wrong. Try again.",
        });
        return;
      }
      setState({ status: "done", days: data.days });
    } catch {
      setState({
        status: "error",
        message: "Couldn't reach the server. Is it running?",
      });
    }
  }

  function showWeather() {
    if (!navigator.geolocation) {
      setState({
        status: "error",
        message: "This browser can't share your location.",
      });
      return;
    }
    setState({ status: "loading" });
    navigator.geolocation.getCurrentPosition(
      loadForecast,
      (error) => {
        setState({
          status: "error",
          message:
            error.code === error.PERMISSION_DENIED
              ? "Location is blocked. Allow it for this site in your browser's address bar, then try again."
              : "Couldn't find your location. Try again.",
        });
      },
      { timeout: 10000 },
    );
  }

  return (
    <div className="mt-8 flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={showWeather}
        disabled={state.status === "loading"}
        className="rounded-full bg-amber-300 px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 disabled:cursor-wait disabled:opacity-70"
      >
        {state.status === "loading" ? "Checking the sky…" : "🌦️ Show my weather"}
      </button>

      <div aria-live="polite" className="w-full">
        {state.status === "done" && (
          <div className="rounded-xl border border-white/15 bg-slate-950/40 p-4 text-left text-sm backdrop-blur-sm">
            <p className="font-medium text-amber-200">
              Next 10 days where you are
            </p>
            <ul className="mt-2 divide-y divide-white/10">
              {state.days.map((day) => (
                <li
                  key={day.date}
                  className="grid grid-cols-2 gap-x-3 py-2 sm:grid-cols-[6.5rem_1fr_auto_4.5rem]"
                >
                  <span className="text-white/90">{formatDate(day.date)}</span>
                  <span className="text-white/80">
                    {describeWeather(day.code)}
                  </span>
                  <span className="text-white/90">
                    {Math.round(day.high)}° / {Math.round(day.low)}°C
                  </span>
                  <span className="text-sky-300 sm:text-right">
                    {day.rainChance === null ? "–" : `${day.rainChance}% rain`}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-white/60">
              Weather data by{" "}
              <a href="https://open-meteo.com" className="underline">
                Open-Meteo.com
              </a>
            </p>
          </div>
        )}
        {state.status === "error" && (
          <p className="rounded-xl border border-rose-300/30 bg-rose-950/50 p-4 text-left text-sm text-rose-100 backdrop-blur-sm">
            {state.message}
          </p>
        )}
      </div>
    </div>
  );
}
