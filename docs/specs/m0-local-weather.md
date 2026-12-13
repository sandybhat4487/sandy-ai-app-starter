# Spec: Local 10-day weather

**Milestone:** M0 · **Status:** Approved

## 1. Why
As a traveller, I want to see the next 10 days of weather in my starting city, so that I can decide when to set off.

## 2. Done when
- [ ] When I fill in "Starting city" and click "Show local weather", I see the matched place and 10 days, each with the date, conditions, high and low in °F, and chance of rain.
- [ ] When the starting city is empty, I see a message asking me to enter it.
- [ ] When the city can't be found, I see a friendly message.
- [ ] When the weather service fails, I see a friendly message, not a crash.

## 3. Not now
- Using the browser's location
- Weather for the travel month or for other stops on the trip
- AI summaries or travel advice about the weather
- Hourly forecasts or a °C/°F switch

---

## 4. Plan
- **Files:** `app/api/weather/route.ts`, `components/weather-button.tsx`, `components/trip-form.tsx`, `app/page.tsx`, `README.md` and the three rules files.
- **Weather source:** [Open-Meteo](https://open-meteo.com): its geocoding API turns the city name into coordinates, then its forecast API returns 10 days. No API key or new dependency. Free for non-commercial use, and the page credits it.
- **Data shapes:** Zod schemas for the request body (`city`) and for both Open-Meteo replies.
- **Model call:** none.

## 5. Tasks
- [x] Make `POST /api/weather` take a city name.
- [x] Rename the button and connect it to the "Starting city" field.
- [x] Update the changelog, README and rules files.

## 6. Check
- [ ] Every line in "Done when" is true
- [ ] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass
