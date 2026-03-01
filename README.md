# Card Central 🃏

Card Central is a modern, high-performance e-commerce platform built specifically for Trading Card Game (TCG) hobby shops. It provides a robust architecture to handle the unique challenges of selling single cards, such as highly volatile pricing, single-stock inventory, and complex product variants (e.g., Near Mint, Lightly Played).

## 🚀 Features

- **Granular Inventory Management:** Handles diverse card conditions as distinct product variants, each with its own price and stock level.
- **Atomic Transactions:** Uses optimistic concurrency control and database transactions to prevent race conditions when multiple users try to buy the last copy of a rare card simultaneously.
- **Secure Payments:** Integrated with PayMongo for seamless and secure checkout experiences, utilizing webhooks for robust order fulfillment.
- **Admin Dashboard:** A dedicated, secure admin interface for managing inventory, tracking orders, and seeding initial data.
- **Modern UI/UX:** Built with Tailwind CSS and Framer Motion for a responsive, accessible, and engaging user experience.

## 🛠️ Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS, Framer Motion, Radix UI Primitives, Lucide Icons
- **Backend & Database:** Supabase (PostgreSQL), Edge Functions
- **Payments:** PayMongo API
- **Form Management & Validation:** React Hook Form, Zod

## 🏗️ Architecture

The project follows a clean architecture pattern to separate concerns:
- `/src/app`: Next.js App Router for all page routes (storefront and admin).
- `/src/components`: Reusable UI components organized by feature (e.g., `ui`, `admin`, `store`).
- `/src/lib` & `/src/utils`: Utility functions, database clients, and shared logic.
- `/supabase`: Database migrations, type definitions, and edge functions.

## 💻 Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Noymiii/Card-Central.git
   cd Card-Central/card-central
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   - Copy the `.env.example` file to `.env.local`:
     ```bash
     cp .env.example .env.local
     ```
   - Fill in the required variables in `.env.local` with your Supabase and PayMongo keys.

4. **Initialize Database:**
   - Follow the Supabase documentation to set up your local database and run the initial migrations located in the `/supabase` directory.
   - Alternatively, use the seeded demo data by running the provided `src/app/api/seed/route.ts` endpoint (ensure you are an admin).

5. **Start Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the application.

## 🔒 Security

- **Strict Environment Segregation:** Sensitive keys are never exposed to the client. See `.env.example` for the required configuration.
- **Security Headers:** The application employs strict HTTP security headers (e.g., `X-Frame-Options: DENY`, `Strict-Transport-Security`) configured in `next.config.ts`.
- **Server-Side Price Validation:** Final cart totals are *always* calculated on the server using authoritative database data to prevent payload manipulation attacks.
