import { z } from "zod";

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MAX_DAYS = 21;

const text = z.string().trim().min(1).max(200);

/** What the trip form sends to /api/plan. */
export const TripRequest = z.object({
  region: text,
  startCity: text,
  month: z.enum(MONTHS),
  days: z.number().int().min(1).max(MAX_DAYS),
  travelers: text,
  budgetINR: z.number().int().positive(),
  interests: text,
});
export type TripRequest = z.infer<typeof TripRequest>;

/** What Gemini must return. */
export const Itinerary = z.object({
  tripTitle: z.string(),
  summary: z.string(),
  days: z.array(
    z.object({
      day: z.number().describe("Day number, starting at 1"),
      city: z.string().describe("Where the day ends"),
      theme: z.string(),
      morning: z.string(),
      afternoon: z.string(),
      evening: z.string(),
      travel: z
        .object({
          mode: z.string().describe("For example train, car or flight"),
          from: z.string(),
          to: z.string(),
          hours: z.number().describe("Estimated door-to-door hours"),
        })
        .nullable()
        .describe("null when there is no journey between cities that day"),
      estCostINR: z
        .object({ min: z.number(), max: z.number() })
        .describe("Estimated cost of this day in INR for the whole group"),
    }),
  ),
  tips: z.array(z.string()),
});
export type Itinerary = z.infer<typeof Itinerary>;
