# Traffic Rakshak (भारत सड़क सुरक्षा एवं यातायात शिक्षा)

A modern, native-feeling **Progressive Web App (PWA) & Capacitor-ready** Indian road safety education application.

## ✨ Features Built
- **Animated Wave Login & Sign Up Page** — Glassmorphic auth screen with multi-layered flowing SVG waves, password toggle, Sign Up fields (Name, Phone, Gmail, State, District, City/Village, Pin Code), Supabase Auth hook, and Guest mode.
- **Home Feed** — Latest educational updates, 3D animated videos, quick-access tiles, and emergency helpline ticker (`112`, `1033`, `108`).
- **Videos Library** — Searchable video courses (supports **Cloudinary**, **GitHub raw MP4**, and **YouTube Embed** URLs) with Favorites and **in-app Offline Vault** saving.
- **Interactive Revision Quiz** — Bilingual (English + Hindi) mock Learner/Permanent Driving Licence test with instant explanations & score tracker.
- **PDF Books (Book Reading Mode)** — Realistic textbook page-flip UI with font zoom, bookmarks, favorites, offline save, and hosted PDF links.
- **Notice Board & All-India Accident Case Studies** — Animated visual breakdowns (fog pileup, ghat braking, red-light T-bone, helmet safety) + live awareness notices.
- **Yatayat Symbols (यातायात चिह्न)** — High-definition vector SVG road signs (Mandatory, Cautionary, Informatory) with animated hover cards and detail modals.
- **Header Controls** — Dark/Light mode toggle, State-wise **Offline Maps** downloader & navigator, **Chat & Community**, **Donate Button** (`ritikgurumzp@axl` UPI + QR), and **Profile** modal (Name, Phone, Gmail, State, District, City/Village, Pin Code).
- **Left Hamburger Menu** —
  - **DigiCloud Local Vault** (IndexedDB on-device document storage + **JSON Export/Import** for install/uninstall backup)
  - **Favorite Videos** & **Favorite PDFs**
  - **Vehicle No. Verification** (RTO decoder, status & sample challan view)
  - **Traffic Important Links** (Parivahan, Sarathi, e-Challan, DigiLocker, MoRTH)
  - **Share Your Opinion** (auto-fills Name & Profile Photo, supports links & photo attachments)
  - **Offline App Vault** (all saved items stay locked inside the app)
- **Screen Record Prohibition** — Web-layer anti-capture shield (`ScreenGuard`: dynamic watermark, blur shield on tab/focus loss, PrintScreen/Ctrl+S/P/context-menu deterrence) + Android native `FLAG_SECURE` guide in `native/android-setup.md`.
- **Admin Operation Panel** — Accessible from Hamburger → **Admin Panel Login** (`admin@traffic.in` / `Admin@123`). Manage & publish live videos, PDF books, notices/case studies, offline state maps, and moderate community posts.

## 🗄️ Supabase / SQL Backend Setup
Ready-to-run PostgreSQL scripts are included in:
- [`supabase/schema.sql`](supabase/schema.sql) — Tables, indexes, triggers, and strict Row Level Security (RLS) policies.
- [`supabase/seed.sql`](supabase/seed.sql) — Starter seed rows for videos, notices, and offline maps.

To connect your friend's Supabase project:
1. Run `supabase/schema.sql` and `supabase/seed.sql` in the Supabase SQL Editor.
2. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Create an admin user in Supabase Auth and run:
   ```sql
   update public.profiles set role = 'admin' where email = 'admin@traffic.in';
   ```

> **Security Note:** Demo Admin credentials (`admin@traffic.in` / `Admin@123`) are included for immediate local testing only. When deploying to production with Supabase, switch Admin auth to Supabase Auth with the `is_admin()` RLS policy included in `supabase/schema.sql`.

## 🚀 Run Locally
```bash
npm install
npm run dev
```

## 📦 Build for Production
```bash
npm run build
```

## ❤️ Support Developer
UPI ID: **`ritikgurumzp@axl`**
