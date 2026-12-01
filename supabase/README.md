# Prayer wall setup (Supabase)

About 15 minutes, once. Nothing secret is ever pasted into chat or committed to the repo.

## 1. Create the project
1. Go to supabase.com, sign in, and click **New project**.
2. Name: `gmj-site`. Region: **West EU (London)**. Choose a strong database password and keep it in your password manager.

## 2. Run the database setup
1. Open **SQL Editor**, then **New query**.
2. Paste the whole of each file in `supabase/migrations/`, oldest first, and click **Run** after each:
   - `20261201_prayer_wall.sql`: prayer requests and the wall
   - `20261202_morning_checkin.sql`: the daily "Good morning, Jesus" check-in and prayer points
   - `20261203_testimonies.sql`: testimonies, and a private storage bucket for voice notes
   - `20261204_year_word.sql`: the word for the new year, revealed at midnight on Cross Over Night
   Each is safe to run again later.

## 3. Lock down sign-in
1. **Authentication > Sign In / Providers**: turn **off** "Allow new users to sign up". Only people you invite can sign in.
2. **Authentication > URL Configuration**:
   - Site URL: the preview address, for example `https://gmj.preview.example`
   - Redirect URLs: add `https://<preview address>/pray/moderate` and `http://localhost:4321/pray/moderate`

## 4. Add yourself to the prayer team
1. **Authentication > Users > Add user > Send invitation**, using your email. Accept the invite from your inbox.
2. In the SQL Editor, run (with your email and the preview address):
   ```sql
   insert into pray.team (user_id, name)
   select id, 'Joseey' from auth.users where email = 'you@example.com';

   update pray.settings set value = 'https://<preview address>' where key = 'site_url';
   ```
Adding someone else later is the same two steps, with their email and name.
To stop someone receiving alert emails: `update pray.team set alerts = false where name = 'Name';`
To remove someone: `delete from pray.team where name = 'Name';`

## 5. Email alerts (Resend)
1. Sign up at resend.com with the email address that should receive alerts. Until the ministry's domain is verified in Resend, it can only send to that address.
2. **API Keys > Create API key** with sending access. Copy it.
3. In the SQL Editor, run with your key:
   ```sql
   select vault.create_secret('re_your_key_here', 'resend_api_key', 'Prayer request alerts');
   ```
Alert emails say who sent a request and where from. They never contain the request itself.

When the domain is verified in Resend, change the sender:
```sql
update pray.settings set value = 'Prayer wall <prayer@yourdomain>' where key = 'alert_from';
```

## 6. Connect the site
1. **Project Settings > API Keys**: copy the **Project URL** and the **publishable** key (or the legacy anon key).
2. Put them in `.env` locally and in Coolify as build-time variables:
   ```
   PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
   ```
   Both are meant to be public. What they can do is decided by the database.
3. Redeploy.

## 7. Check it works
1. Send a test request on `/pray` and choose "The prayer team, and the family too".
2. The alert email arrives within a minute.
3. Open `/pray/moderate`, sign in with the emailed link, put the request on the wall, and check it appears on `/pray`.

## Daily prayer points
On `/pray/moderate`, the **Prayer points** tab shows the next 14 days. Type the point and, if you like, a scripture, then **Save**. A day left empty gives people the month's word instead. Dates are Lagos dates, and each visitor gets the point for their own date.

## The word for 2027
On `/pray/moderate`, open the **Prayer points** tab. Type the theme (and scripture, if any) in **The word for 2027** and save. It stays hidden until midnight in Lagos on 1 January, when it appears on the `/2026` page by itself. You can enter it as soon as the Prophet shares it, even hours early.

## Testimonies
On `/pray/moderate`, the **Testimonies** tab lists new testimonies, with a player for voice notes. For each one:
- **Publish on the website**, only when they agreed to share it. Edit the text first, and write out what a voice note says.
- **Keep for the ministry**, for example to read in a service.
- **Hide**, for anything that is not a real testimony. This also deletes the voice note.
Voice notes are never published on the site. Hidden testimonies are deleted after 30 days, and unreviewed ones after 180.

## How requests are protected
- Requests live in a private schema the public API cannot see. The site can only call a few checked functions.
- Request text is encrypted with a key kept in Supabase Vault. Only signed-in prayer team members can read it.
- At most 3 requests an hour from one device, and 300 an hour in total.
- Everything is deleted after 90 days (a nightly job). Confirm this period with the ministry.
