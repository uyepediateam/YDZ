# YANZ Digital Commerce Dashboard (YDCD)

This is a multi-product, multi-channel inventory & sales management system built with Next.js 14, TypeScript, Tailwind CSS, and Supabase.

## Features

- **Inventory Management**: Game Accounts, Game Items, Digital Services.
- **Sales Channels**: Manage fees and profit formulas for different marketplaces.
- **Sales Workflow**: Auto-sell from inventory or manual custom sales.
- **Finance Dashboard**: Revenue, Profit, and Margin analytics.
- **Security**: Role-based access (Admin/Staff), Encryption for sensitive data, Audit Logs.
- **Hybrid Mode**: Supports both a Mock Mode (local dev) and Production Mode (Supabase).

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```

### Configuration (.env)

Create a `.env` file in the root directory. See `.env.example` for reference.

**Mock Mode (Default for Demo):**
```env
USE_MOCK=true
ENCRYPTION_KEY=0000000000000000000000000000000000000000000000000000000000000000
```

**Production Mode (Supabase):**
```env
USE_MOCK=false
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
ENCRYPTION_KEY=your_32_byte_hex_key
```

### Running the App

```bash
npm run dev
```
Access the app at `http://localhost:3000`.

**Credentials:**
- **Admin Email**: `uyepediateam@gmail.com`
- **Password**: `diwan31xtc`

### Setting up Production (Supabase)

1. **Create Supabase Project**: Go to [supabase.com](https://supabase.com) and create a new project.
2. **Apply Schema**: Run the SQL commands from `database/schema.sql` in the Supabase SQL Editor.
3. **Apply Policies**: Run the SQL commands from `database/rls_policies.sql`.
4. **Seed Admin**:
   Update `.env` with your Supabase keys.
   Run the seed script:
   ```bash
   npx tsx scripts/seed-admin.ts
   ```

### Security Notes

- **Encryption**: Sensitive fields (passwords, notes) are encrypted at the application level using AES-256-GCM before being stored in the database. The `ENCRYPTION_KEY` is critical for decryption.
- **Auth**: Sessions are persistent via HttpOnly cookies.
- **Logs**: All sensitive actions are logged in the `audit_logs` table.

## Deployment (Vercel)

1. Push to GitHub.
2. Import project in Vercel.
3. Add Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, etc.).
4. Deploy.
