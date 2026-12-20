# Velora Aabarna — Supabase Setup & Security Guide

This guide walks you through connecting **Supabase** to Velora Aabarna for real Email/Password Auth, Google OAuth, persistent per-user **Cart**, **Wishlist**, **Orders**, **Addresses**, **Contact Enquiries**, and **Admin Image Uploads**.

---

## Step 1: Create a Supabase Project
1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard) and click **New Project**.
2. Name it `velora-aabarna`, choose the **Mumbai (`ap-south-1`)** region for fastest India speed, and set a strong database password.

## Step 2: Run the Database Schema & RLS Policies
1. In your Supabase dashboard, open **SQL Editor → New Query**.
2. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql).
3. Paste and click **Run**.
4. Verify under **Table Editor** that all 11 tables were created:
   - `profiles`
   - `categories`
   - `collections`
   - `hero_slides`
   - `products`
   - `addresses`
   - `cart_items`
   - `wishlist_items`
   - `orders`
   - `order_items`
   - `contact_enquiries`
5. Verify under **Storage** that the public bucket `velora-media` was created (admin-only uploads/deletes).

## Step 3: Enable Email/Password & Google Login
1. Go to **Authentication → Providers → Email** — ensure it is enabled.
2. Go to **Authentication → Providers → Google**:
   - Toggle **Enable Sign in with Google**.
   - Create an OAuth 2.0 Client ID in [Google Cloud Console](https://console.cloud.google.com/apis/credentials):
     - **Authorized JavaScript origins:** `https://velora-aabarna.vercel.app` and `http://localhost:3000`
     - **Authorized redirect URI:** copy the exact **Callback URL** shown inside Supabase's Google provider settings.
   - Paste your Google **Client ID** and **Client Secret** into Supabase and click **Save**.
3. Go to **Authentication → URL Configuration**:
   - **Site URL:** `https://velora-aabarna.vercel.app`
   - **Redirect URLs:** add `http://localhost:3000/**` and `https://velora-aabarna.vercel.app/**`

## Step 4: Add Environment Variables (Local + Vercel)
1. In Supabase, go to **Project Settings → API** and copy:
   - **Project URL**
   - **anon public key** (NEVER expose `service_role` key in frontend code!)
2. Add them to `.env.local` locally **and** in **Vercel → Project → Settings → Environment Variables**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
```

3. Install the official client package when ready:

```bash
npm install @supabase/supabase-js
```

## Step 5: Promote Your First Admin Account
1. Sign up once on your live site with your own email or Google login.
2. In Supabase **SQL Editor**, run:

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@gmail.com';
```

## Security Checklist (Already Built into `schema.sql`)
- **Row Level Security (RLS)** enabled on **every single table**.
- Users can **only** read/modify their **own** `cart_items`, `wishlist_items`, `addresses`, and `orders`.
- Users **cannot** escalate their own `role` to `'admin'` in `profiles`.
- `contact_enquiries` allows public inserts but **only admins** can read or delete enquiries.
- `velora-media` storage bucket allows public image reads but **only admins** can upload or delete files.
- Never commit `.env.local` or `service_role` keys to GitHub.
