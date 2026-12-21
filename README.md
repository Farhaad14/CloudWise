# CloudWise

A cloud service-model and cost advisor for startups, built for the **ABES Cloud Hackathon 2026 (Problem 2)**.

> **Status:** Step 1 — Initial setup and foundation. Business logic, database integration, and interactive charts will be added in subsequent steps.

## Tech Stack

- **Frontend:** Next.js (App Router), React, JavaScript, Tailwind CSS
- **Icons & Charts:** `lucide-react`, `recharts`
- **Backend:** Next.js API Routes (serverless REST endpoints)
- **Database (upcoming):** Neon PostgreSQL
- **Deployment:** Vercel

## Project Structure

```text
cloudwise/
├── app/
│   ├── api/
│   │   ├── estimate/route.js
│   │   └── health/route.js
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── components/
│   ├── layout/Sidebar.js
│   └── ui/FeatureCard.js
├── lib/
│   ├── config.js
│   └── utils.js
├── public/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in your values (for example, your `ROLL_NO`).

3. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

4. **Build for production**

   ```bash
   npm run build
   npm start
   ```

## Available API Endpoints

- `GET /api/health` — Returns service status, `roll_no`, `problem`, and `commit`.
- `POST /api/estimate` — Placeholder endpoint that accepts and validates a JSON object body.
