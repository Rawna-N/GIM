# GIM – Girls in Motion

A mobile-first, bilingual (Arabic / English) sports discovery and booking web app for women in Jeddah.
Built as a hackathon MVP with **React + Vite**, **React Router**, **Lucide icons** and **localStorage** for persistence.

> **Demo notice:** all data is demo data stored in your browser. Payments are **simulated** (no real gateway, no card details).
> The Player / Organizer role switch is a demo role system, **not** secure authentication, and localStorage does not sync between users or devices.

---

## Features

**Entry**
- Welcome screen with GIM logo (uploaded Etna font), intro, and two role cards: *I'm a Player* / *I'm an Organizer*.
- Switch role any time from Profile → *Switch role*.

**Player**
- Home: greeting, search, sport shortcuts (Padel, Tennis, Running, Volleyball), featured events, your upcoming activities, recommendations.
- Discover: search, sport / skill level / location filters, sorting (soonest, price, spots left).
- Event details: photo, description, date & time, duration, location, organizer, price, spots, level.
- Booking flow: Review → Demo payment (Apple Pay / mada / STC Pay, simulated) → Success → added to *My Bookings*.
- My Bookings: Upcoming / Completed / Cancelled, booking + payment status, cancel with confirmation.
- Notifications: interactive (tap to open the related booking/event, mark all as read).
- Skill quizzes: separate 5-question banks per sport, one question at a time, auto-advance, progress bar, back button, score /15 → Beginner (≤8), Intermediate (9–12), Advanced (13–15). Results are saved to the profile.
- Profile: name (editable), preferred sports, skill levels, *My area* (used for "near me"), bookings count, settings.
- **Waitlist**: when an activity is full the player can join a waitlist (no payment yet). When someone cancels, or the organizer declines a request, the oldest waitlisted player moves in automatically, the demo payment is taken and both sides get a notification.
- **Level matching**: each event page compares the event level with the player's quiz result (matches / above / below / take the quiz). Booking an event outside her level needs an explicit acknowledgment. Discover has a *Fits my level* filter.
- **No double booking**: an activity that overlaps in time with one of the player's bookings shows a *Time clash* card and cannot be booked (also enforced in the booking flow and the assistant).
- **Ratings**: after a completed activity the player rates the organizer and the venue (1–5 stars + optional comment). Ratings feed the organizer's score and the venue rating on event pages.
- **AI assistant** (Home → *Ask the GIM assistant*, or the ✨ button in the header): the player writes a request in her own words, e.g. *"أبغى بادل مبتدئات الخميس المغرب قريب مني"*. The assistant understands sport, level ("my level" uses her quiz result), day(s), time of day (morning / afternoon / Maghrib / night), "near me" (distance from *My area*), budget or free. It shows the best matches, relaxes the search if nothing fits exactly (and says so), and books the best one after she confirms, with the level, time-clash and waitlist rules above. See *AI assistant setup* below.

**Organizer**
- Dashboard: total events, booking requests, confirmed bookings, upcoming events, capacity overview, recent activity.
- Manage events: view, edit, delete (with confirmation), view participants.
- Create event: full form with validation (title, sport, description, image, location (typed by the organizer), date, time, duration, price, capacity, level). New events appear immediately in the player's Discover.
- Booking requests: accept / decline / view details. Accepting updates the player's booking to *Confirmed* and sends an in-app notification. Declining frees the spot for the waitlist.
- **Weekly events**: *Repeat weekly* on the create form publishes 2–8 copies on the same weekday and time in one tap (shown as *Weekly 1/4* etc.).
- **Waitlist & attendance**: event details show the waitlist queue. After an event ends, the organizer marks each participant *Attended* / *No-show* and sees the ratings and comments players left.

**Settings (both roles)**
- Language: العربية (default, RTL, Tajawal) / English (LTR, DM Sans + Etna headings).
- Theme: Light / Dark (sun & moon toggle). First visit follows the device theme.
- Both persist independently in localStorage and apply instantly.
- *Reset demo data* restores the seeded demo state.

**Layout**
- Desktop / tablet: the app is shown inside a realistic phone frame (dynamic island, side buttons, status bar).
- Phones (< 700 px wide): the frame is hidden and the app runs full-screen with safe-area support.

---

## Run locally

Requirements: **Node.js 18+** (20 or 22 recommended) and npm.

```bash
npm install
npm run dev
```

Open the URL Vite prints (default http://localhost:5173).

Production build:

```bash
npm run build     # outputs to dist/
npm run preview   # serves the built app at http://localhost:4173
```

### AI assistant setup (optional)

The assistant works out of the box in **offline mode** (built-in Arabic/English keyword understanding, no network). To let **Claude** understand free-form requests, give the server an Anthropic API key:

- Get a key from the Claude Console (https://console.anthropic.com → API keys).
- Locally: create a file `.env.local` in the project root with
  ```
  ANTHROPIC_API_KEY=sk-ant-...
  ```
  then restart `npm run dev`. (`.env*` files are git-ignored.)
- The badge at the top of the assistant shows **Claude AI** when the key is active, or **Offline mode** otherwise.

How it works: `api/assistant.js` is a small serverless function (Vercel runs it, and `vite.config.js` serves the same file under `npm run dev` / `npm run preview`). It sends only the player's message and today's date to Claude (`claude-opus-5-5`, low effort, structured JSON output) and gets back a search intent (sport, level, dates, time of day, near me, budget, wants booking, a one-line reply). Matching and booking happen in the app, and nothing is booked until the player taps *Confirm*. If the key is missing or the call fails, the app falls back to the offline parser automatically. Optional: `ANTHROPIC_MODEL` overrides the model.

---

## Deploy to Vercel

1. Push this folder to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "GIM MVP"
   git branch -M main
   git remote add origin https://github.com/<your-user>/gim.git
   git push -u origin main
   ```
2. Go to https://vercel.com/new and import the repository.
3. Vercel detects **Vite** automatically:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Click **Deploy**.

`vercel.json` rewrites all routes (except `/api/*`) to `index.html`, so deep links such as `/player/discover` work after a refresh.

To enable Claude in the deployed assistant: Vercel → your project → **Settings → Environment Variables** → add `ANTHROPIC_API_KEY`, then redeploy. Without it, the deployed assistant runs in offline mode.

Other hosts (Netlify, Cloudflare Pages, etc.) work the same way: build with `npm run build`, publish `dist/`, and add an SPA fallback to `index.html`.

---

## Project structure

```
api/
  assistant.js              # serverless function: Claude intent extraction for the AI assistant
public/
  assets/
    fonts/etna.otf          # uploaded Etna font (logo + English headings)
    images/                 # uploaded padel & tennis photos
  favicon.svg
src/
  App.jsx                   # routes + role gates
  main.jsx
  context/AppContext.jsx    # state, actions (booking, waitlist, ratings, series...), i18n helpers, persistence
  assistant/engine.js       # assistant: offline parser, Claude call, event matching & ranking
  translations/ar.js, en.js # every UI string, in both languages
  data/
    sports.js               # sports, levels, Jeddah venues, organizers, image library
    events.js               # seed events (dates generated relative to today)
    quizzes.js              # sport-specific question banks, scoring, next steps
    seed.js                 # seed bookings, notifications, profile
  components/               # PhoneFrame, BottomNav, EventCard, Button, FormField, Modal, ...
  pages/
    Welcome.jsx
    player/                 # Home, Discover, EventDetails, BookingFlow, MyBookings, Skills, Quiz, Profile, ...
    organizer/              # Dashboard, ManageEvents, EventForm, OrganizerEventDetails, Requests, Profile, ...
  styles/
    theme.css               # design tokens (light + dark CSS variables, fonts)
    global.css, components.css, pages.css
  utils/                    # date formatting, safe localStorage
```

### Data & a future backend
All data lives in one object (`gim:data` in localStorage) with `events`, `bookings`, `notifications`, `profile` and `quizResults`.
Every change goes through an action in `AppContext.jsx` (`createBooking`, `cancelBooking`, `respondToRequest`, `saveEvent`, `rateBooking`, `setAttendance`, ...), so replacing localStorage with API calls later only touches that file. Waitlist promotion happens inside those actions. Note: this is a single-browser demo. localStorage does not sync between devices or users, and the role switch is not secure authentication; a real launch needs a backend for that.

LocalStorage keys: `gim:lang`, `gim:theme`, `gim:role`, `gim:data`.

### Fonts
- **Etna** – uploaded file, loaded with `@font-face` from `/assets/fonts/etna.otf`.
- **Tajawal** and **DM Sans** – Google Fonts (loaded in `index.html`). If offline, system fonts are used as fallbacks.

### Images
Event and welcome images use the uploaded padel and tennis photos. All four sports use the uploaded photos (padel, tennis, running, volleyball). Organizers can also upload their own image when creating an event (resized in the browser).

---

## Suggested demo path (2 minutes)

1. Open the app → *I'm a Player* → book **Padel Beginners Clinic** → pay (demo) → see it as *Pending* in My Bookings.
2. Take the **Padel** skill quiz → result appears on Profile.
3. Profile → *Switch role* → *I'm an Organizer* → Requests → **Accept** Reem's request.
4. Create a new event → it appears in the player's Discover.
5. Switch back to Player → the notification *Organizer accepted your request* is waiting and the booking is *Confirmed*.
6. Try Profile → English / العربية and Light / Dark in any combination.

New features (about 3 more minutes):

7. **Assistant**: Home → *Ask the GIM assistant* → tap *"أبغى بادل مبتدئات الخميس المغرب قريب مني"* → it finds **Thursday Padel for Beginners** and offers to book it → *Confirm*.
8. **Waitlist**: open **Beach Volleyball Fun Day** (full) → *Join waitlist*. Switch to Organizer → Requests → decline Dana's request → back as Player: you moved in and got a notification.
9. **Time clash**: open **Sunset Jog on the Corniche** → it overlaps your Tennis Fundamentals booking, so booking is blocked.
10. **Ratings & attendance**: My Bookings → Completed → *Rate activity*. As Organizer, open **Padel Ladies Morning** (Past) → mark attendance and read the reviews.
11. **Weekly event**: Organizer → Create event → tick *Repeat weekly* → 4 weeks.
