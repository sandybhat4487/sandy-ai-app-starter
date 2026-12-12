# Spec: Local 10-day weather

**Milestone:** M0 · **Status:** Approved

<!-- Sections 1-3 are suggested from the request "change the quote to local weather 10 days". Edit them freely. -->

## 1. Why
As a traveller, I want to see the next 10 days of weather where I am, so that I can decide when to set off.

## 2. Done when
- [ ] When I click "Show my weather" and allow location, I see 10 days, each with the date, conditions, high and low in °C, and chance of rain.
- [ ] When I block location access, I see a friendly message saying how to allow it.
- [ ] When the weather service fails, I see a friendly message, not a crash.

## 3. Not now
- Searching for another city, or showing the city's name
- AI summaries or travel advice about the weather
- Saving the location or forecast
- Hourly forecasts or °F

---

## 4. Plan
- **Files:**
  - Add `app/api/weather/route.ts` and `components/weather-button.tsx`.
  - Remove `app/api/quote/route.ts` and `components/quote-button.tsx`.
  - Update `app/page.tsx` (button and changelog), `README.md`, and the Commands list in `CLAUDE.md`, `AGENTS.md` and `GEMINI.md`.
- **Weather source:** [Open-Meteo](https://open-meteo.com) forecast API with `forecast_days=10` and `timezone=auto`. It needs no API key and no new dependency. It is free for non-commercial use, and the page credits it.
- **Location:** the browser asks for permission. The coordinates are rounded to 2 decimals (about 1 km), sent to our server, and passed on to Open-Meteo. They are not stored.
- **Data shapes:** Zod schemas for the request body (`latitude` -90 to 90, `longitude` -180 to 180) and for Open-Meteo's daily reply (dates, weather code, max and min temperature, rain probability).
- **Model call:** none. A model would invent a forecast, so the numbers come from the weather service. `/api/health` remains the way to check the Gemini key.

## 5. Tasks
- [x] Add `POST /api/weather`, with validation, a timeout and friendly errors.
- [x] Add the "Show my weather" button and the 10-day list.
- [x] Swap it into the home page, then remove the quote files.
- [x] Update the changelog, README and the three rules files.

## 6. Check
- [ ] Every line in "Done when" is true
- [ ] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass
