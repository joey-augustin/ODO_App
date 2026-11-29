# Taking ODO online

Two free accounts, about 15 minutes. You do the sign-ups; Claude wires up the rest.

## Part 1: The database (Supabase)

1. Go to **https://supabase.com** → **Start your project** → sign up (GitHub or email).
2. Click **New project**.
   - Name: `odo`
   - Database password: click **Generate a password** (you won't need it for ODO, but save it somewhere).
   - Region: the one closest to your family.
   - Click **Create new project** and wait ~2 minutes while it sets up.
3. In the left sidebar, open **SQL Editor** → **New query**.
   Open `supabase/setup.sql` from this folder, copy *everything*, paste it in, and click **Run**.
   You should see "Success. No rows returned."
4. In the left sidebar, open **Authentication** → **Sign In / Providers** (may be under *Configuration*).
   Turn on **Allow anonymous sign-ins** and click **Save**.
   *(This is what lets your family join with just a name, no passwords.)*
5. Click **Project Settings** (gear icon) → **API Keys** / **Data API**. Copy these two and give them to Claude:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **Publishable key** (starts with `sb_publishable_`) *or* the legacy **anon public** key (a long `eyJ...` string)

   These two are meant to be public. **Do not** share the `service_role` or `secret` key with anyone.

## Part 2: The website (Netlify)

ODO's code lives on GitHub (`joey-augustin/ODO_App`), so Netlify can publish straight from it.

1. Go to **https://app.netlify.com** and sign up with **GitHub** (free).
2. Click **Add new site** (or **Add new project**) → **Import an existing project** → **GitHub**.
   Allow Netlify to see the `ODO_App` repository when GitHub asks, then pick it.
3. Settings: branch `main`, **build command empty**, **publish directory** left blank or `.`. Click **Deploy**.
4. Netlify gives you a web address like `https://silly-name-123.netlify.app`.
   Rename it under **Site configuration → Change site name** (e.g. `odo-family.netlify.app`).
5. Open that address on your phone, start your race, then **⚙️ Settings → 📨 Send invite** to text the family.

**Updating later:** nothing to do. Every time Claude pushes a change to GitHub, Netlify republishes the site within a minute.

## Good to know

- Each person's phone remembers them. If someone clears their browser data or switches phones, they use their **rejoin code** (⚙️ Settings → Rejoin code) to bring their racer back.
- iPhone: ODO asks new people to **Add to Home Screen** first, because the home-screen app keeps its own memory separate from Safari.
- Supabase pauses free projects after **7 days with zero activity**. A family logging daily keeps it awake. If it ever pauses, log in to Supabase and click **Restore**.
- Races run one week. When a week ends, the next one starts automatically the first time anyone opens ODO.

## Part 3: Automatic steps on iPhone (optional, recommended)

See **SHORTCUT.md**. You build the "ODO Sync" Apple Shortcut once, share its iCloud link with Claude, and ODO's setup screen hands it to everyone else.
If you ever re-run `supabase/setup.sql` and the SQL Editor complains with a "sql parser error", paste it again into a brand-new query; the full file is safe to run more than once.
