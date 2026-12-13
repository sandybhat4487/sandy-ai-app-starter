# Spec: Trip form and itinerary

**Milestone:** M1 · **Status:** Approved

## 1. Why
As a traveller, I want to enter my trip details and get a day-by-day plan, so that I can see whether the trip is realistic.

## 2. Done when
- [ ] When I open the home page, I see a form for region or cities, starting city, month, days, travelers, budget (INR) and interests.
- [ ] When I leave a field empty, I see which field needs filling.
- [ ] When I submit a valid form, I see a title, a summary, one card per day and some tips.
- [ ] Travel hours and costs are labelled as estimates.
- [ ] When Gemini fails or the key is missing, I see a friendly message.

## 3. Not now
- Budgets in USD
- Travel times and seasons from `data/*.json` (the files aren't in the repo yet)
- Follow-up questions or chat
- Saving or sharing trips

---

## 4. Plan
- **Files:** add `lib/itinerary.ts`, `lib/prompts.ts`, `app/api/plan/route.ts`, `components/trip-form.tsx`, `components/itinerary-cards.tsx`; update `app/page.tsx`, `README.md` and the three rules files.
- **Data shapes:** Zod `TripRequest` (the form) and `Itinerary` (`tripTitle`, `summary`, `days[] { day, city, theme, morning, afternoon, evening, travel { mode, from, to, hours } | null, estCostINR { min, max } }`, `tips[]`).
- **Model call:** `GEMINI_MODEL` with the trip planner system prompt and structured output. `estCostINR` is a range per day for the whole group.
- **Known gap:** travel hours and season advice come from the model, so they are estimates to verify.

## 5. Tasks
- [x] Add the schemas and prompts.
- [x] Add `POST /api/plan`.
- [x] Add the form and day cards to the home page.
- [x] Update the changelog, README and rules files.

## 6. Check
- [ ] Every line in "Done when" is true
- [ ] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass
