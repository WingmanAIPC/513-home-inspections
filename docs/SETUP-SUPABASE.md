# Connecting the hub to Supabase

This turns the hub from a demo that keeps data in one browser into the real
thing: records stored in your Supabase database, Google sign-in for a fixed
list of people, live sync between devices, and website requests delivered
straight into the Lead inbox.

It takes about 20 minutes. Do the steps in order.

## 1. Create the tables

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste the whole of [`supabase/schema.sql`](../supabase/schema.sql) and press **Run**.
3. At the bottom of that file is a commented-out `insert into public.hub_members`
   block. Paste it into a new query, remove the `--` at the start of each line,
   replace the example addresses with the **Google account emails** of everyone
   who should get in (Andy, Cheryl, you), and run it.

Nobody else can read or write anything, even with the project's public key.
To add or remove someone later, edit that table in the SQL editor.

## 2. Switch on Google sign-in

**In Google Cloud Console** (console.cloud.google.com → APIs & Services):

1. **OAuth consent screen**: choose External, give it the name "513 Hub", add your email as the contact.
2. **Credentials → Create credentials → OAuth client ID** → type **Web application**.
3. Under **Authorized redirect URIs** add exactly:
   `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`
   (Supabase shows this address on the Google provider page in the next step.)
4. Copy the **Client ID** and **Client secret**.

**In Supabase** → **Authentication → Sign In / Providers → Google**:

5. Turn it on, paste the Client ID and Client secret, and save.

**In Supabase** → **Authentication → URL Configuration**:

6. **Site URL**: `https://513-home-inspections.vercel.app` (or the real domain once it is live).
7. **Redirect URLs**: add both
   - `https://513-home-inspections.vercel.app/auth/callback`
   - `http://localhost:3000/auth/callback`

## 3. Give the site its keys

From Supabase → **Project Settings → API** (or **API Keys**), copy three values
into **Vercel → Project → Settings → Environment Variables**, and into
`.env.local` on your Mac:

| Name | Value | Secret? |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | the Project URL | No |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the `anon` / publishable key | No |
| `SUPABASE_SERVICE_ROLE_KEY` | the `service_role` / secret key | **Yes. Never share or commit it.** |

Then redeploy on Vercel (and restart `npm run dev` locally).

The service role key is used in exactly one place: saving a booking request
from the public website, where there is no signed-in person. It stays on the
server.

## 4. Check it

1. Open `/hub`. You should land on the sign-in page with a **Continue with Google** button.
2. Sign in with a listed account. The hub opens, empty.
3. Settings → **Add sample data** if you want examples to look around with, and
   **Erase all records** before entering real clients.
4. Open the hub on a second device and change something. It should appear on
   the first within a second or two.
5. Try signing in with a Google account that is **not** on the list. It should
   be turned away.
6. Submit the request form on the public site. It should appear in the Lead inbox.

## What each piece protects

- **Google sign-in + member list**: who can open the hub and use the AI.
- **Row-level security** (in `schema.sql`): even with the public key, the
  database returns nothing unless the request comes from a signed-in member.
  Membership is matched on the email Google vouches for.
- **Service role key on the server only**: the website can add a lead but
  cannot read anything back.
- **`HUB_PASSCODE`** is no longer used once Supabase is configured. You can remove it.

## If something goes wrong

- *"The database is not ready yet"*: step 1 was not run, or not in this project.
- *"That Google account is not on the member list"*: the email in `hub_members`
  does not match the Google account exactly.
- *Google shows "redirect_uri_mismatch"*: the redirect URI in Google Cloud does
  not match the Supabase callback address in step 2.3.
- *Sign-in works locally but not on Vercel*: the Vercel address is missing from
  Supabase's Redirect URLs (step 2.7), or the env vars were added without a redeploy.
