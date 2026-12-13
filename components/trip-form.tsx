"use client";

import { useState, type FormEvent } from "react";
import { ItineraryCards } from "@/components/itinerary-cards";
import { WeatherButton } from "@/components/weather-button";
import { MAX_DAYS, MONTHS, type Itinerary } from "@/lib/itinerary";

type PlanState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; itinerary: Itinerary }
  | { status: "error"; message: string };

const input =
  "mt-1 w-full rounded-lg border border-white/20 bg-slate-950/60 px-3 py-2 text-sm text-white placeholder:text-white/40 focus-visible:outline-2 focus-visible:outline-amber-200";

/** The trip form. Sends the details to /api/plan and shows the plan. */
export function TripForm() {
  const [state, setState] = useState<PlanState>({ status: "idle" });
  const [startCity, setStartCity] = useState("");

  async function planTrip(event: FormEvent<HTMLFormElement>) {
    // Submitting through onSubmit keeps what was typed if planning fails.
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setState({ status: "loading" });

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          days: Number(form.days),
          budgetINR: Number(form.budgetINR),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.itinerary) {
        setState({
          status: "error",
          message: data.error ?? "Something went wrong. Try again.",
        });
        return;
      }
      setState({ status: "done", itinerary: data.itinerary });
    } catch {
      setState({
        status: "error",
        message: "Couldn't get a reply from the server. Try again.",
      });
    }
  }

  return (
    <div className="mt-10 space-y-6">
      <form
        onSubmit={planTrip}
        className="grid gap-4 rounded-xl border border-white/15 bg-slate-950/40 p-5 text-left text-sm backdrop-blur-sm sm:grid-cols-2"
      >
        <label className="sm:col-span-2">
          Region or cities
          <input name="region" required maxLength={200} placeholder="Rajasthan" className={input} />
        </label>
        <label>
          Starting city
          <input
            name="startCity"
            required
            maxLength={200}
            placeholder="Delhi"
            value={startCity}
            onChange={(event) => setStartCity(event.target.value)}
            className={input}
          />
        </label>
        <label>
          Month
          <select name="month" required defaultValue="" className={input}>
            <option value="" disabled>
              Choose a month
            </option>
            {MONTHS.map((month) => (
              <option key={month}>{month}</option>
            ))}
          </select>
        </label>
        <label>
          Days
          <input name="days" type="number" required min={1} max={MAX_DAYS} placeholder="7" className={input} />
        </label>
        <label>
          Budget (INR)
          <input name="budgetINR" type="number" required min={1} step={1} placeholder="150000" className={input} />
        </label>
        <label className="sm:col-span-2">
          Travelers (ages and mobility needs)
          <input name="travelers" required maxLength={200} placeholder="2 adults, 1 senior" className={input} />
        </label>
        <label className="sm:col-span-2">
          Interests
          <input name="interests" required maxLength={200} placeholder="Forts, food" className={input} />
        </label>
        <button
          type="submit"
          disabled={state.status === "loading"}
          className="rounded-full bg-amber-300 px-6 py-2.5 font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 disabled:cursor-wait disabled:opacity-70 sm:col-span-2"
        >
          {state.status === "loading" ? "Planning your trip…" : "Plan my trip"}
        </button>
      </form>

      {/* The key clears the old forecast when the city changes. */}
      <WeatherButton key={startCity.trim()} city={startCity.trim()} />

      <div aria-live="polite">
        {state.status === "done" && (
          <ItineraryCards itinerary={state.itinerary} />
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
