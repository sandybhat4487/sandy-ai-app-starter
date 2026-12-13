"use client";

import { useState } from "react";
import type { ForecastDay } from "@/app/api/weather/route";

type WeatherState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; place: string; days: ForecastDay[] }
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
 * "Show local weather" button: fetches a 10-day forecast for the trip's
 * starting city from our /api/weather route.
 */
export function WeatherButton({ city }: { city: string }) {
  const [state, setState] = useState<WeatherState>({ status: "idle" });

  async function showWeather() {
    if (!city) {
      setState({ status: "error", message: "Enter a starting city first." });
      return;
    }
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/weather", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.days)) {
        setState({
          status: "error",
          message: data.error ?? "Something went wrong. Try again.",
        });
        return;
      }
      setState({ status: "done", place: data.place, days: data.days });
    } catch {
      setState({
        status: "error",
        message: "Couldn't reach the server. Is it running?",
      });
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={showWeather}
        disabled={state.status === "loading"}
        className="rounded-full bg-amber-300 px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 disabled:cursor-wait disabled:opacity-70"
      >
        {state.status === "loading" ? "Checking the sky…" : "🌦️ Show local weather"}
      </button>

      <div aria-live="polite" className="w-full">
        {state.status === "done" && (
          <div className="rounded-xl border border-white/15 bg-slate-950/40 p-4 text-left text-sm backdrop-blur-sm">
            <p className="font-medium text-amber-200">
              Next 10 days in {state.place}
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
                    {Math.round(day.high)}° / {Math.round(day.low)}°F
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
