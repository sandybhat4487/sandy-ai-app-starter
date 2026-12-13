import type { Itinerary } from "@/lib/itinerary";

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

const card =
  "rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm";

/** The finished plan: title, summary, one card per day, then tips. */
export function ItineraryCards({ itinerary }: { itinerary: Itinerary }) {
  return (
    <section className="space-y-4 text-left">
      <div>
        <h2 className="text-2xl font-semibold">{itinerary.tripTitle}</h2>
        <p className="mt-2 text-white/80">{itinerary.summary}</p>
        <p className="mt-2 text-xs text-white/60">
          Travel times, costs and season advice are AI estimates. Check them
          before booking.
        </p>
      </div>

      <ol className="space-y-4">
        {itinerary.days.map((day) => (
          <li key={day.day} className={card}>
            <p className="flex items-baseline gap-3">
              <span className="shrink-0 rounded-md bg-amber-300/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
                Day {day.day}
              </span>
              <span className="font-medium">{day.city}</span>
            </p>
            <p className="mt-1 text-sm text-amber-200">{day.theme}</p>

            {day.travel && (
              <p className="mt-3 text-sm text-sky-300">
                {day.travel.mode}: {day.travel.from} → {day.travel.to}, about{" "}
                {day.travel.hours} h (estimate)
              </p>
            )}

            <dl className="mt-3 space-y-2 text-sm">
              {(
                [
                  ["Morning", day.morning],
                  ["Afternoon", day.afternoon],
                  ["Evening", day.evening],
                ] as const
              ).map(([label, plan]) => (
                <div key={label}>
                  <dt className="font-medium text-white/60">{label}</dt>
                  <dd className="text-white/90">{plan}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-3 text-sm text-emerald-300">
              {rupees(day.estCostINR.min)}–{rupees(day.estCostINR.max)}{" "}
              (estimate)
            </p>
          </li>
        ))}
      </ol>

      {itinerary.tips.length > 0 && (
        <div className={card}>
          <h3 className="font-medium">Tips</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-white/80">
            {itinerary.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
