# Building the "ODO Sync" Shortcut (one time, on your iPhone)

You build this once. Then you share its iCloud link, and everyone in the family installs it with one tap.
When they install it, iPhone asks them to paste their own private **sync code**, so it sends *their* steps.

Takes about 10 minutes. Open the **Shortcuts** app → **+** (top right) → name it **ODO Sync**.

## Add these 5 actions, in order

Tap **Add Action** / the search bar at the bottom to find each one.

1. **Text**
   - Type `PASTE-YOUR-SYNC-CODE` in the box. (Each person's own code replaces this when they install it.)

2. **Find Health Samples**
   - Tap *Type* → **Steps**.
   - Tap *Add Filter* → set it to **Start Date** · **is today**.
   - Tap *Show More* → **Group By: Day**. (This makes it match the Health app's number, even with an Apple Watch.)

3. **Calculate Statistics**
   - Set it to **Sum** of **Health Samples**.

4. **Format Date**
   - Date: **Current Date**.
   - Date Format: **Custom**, and type `yyyy-MM-dd`.

5. **Get Contents of URL**
   - URL: `https://vhclvyctppdmkntrupso.supabase.co/rest/v1/rpc/sync_steps`
   - Tap *Show More*:
     - **Method:** POST
     - **Headers:** add one header. Key `apikey`, Value `sb_publishable_KAaiQOsOaMcyfEmi7gXnNQ_znZesoWZ`
     - **Request Body:** JSON. Add three fields:
       | Key | Type | Value |
       |---|---|---|
       | `p_token` | Text | the **Text** variable (from step 1) |
       | `p_amount` | Number | the **Statistics** variable (from step 3) |
       | `p_date` | Text | the **Formatted Date** variable (from step 4) |

   (To insert a variable, tap the value box and pick it from the row above the keyboard.)

## Test it with your own code

1. In ODO: **⚙️ Settings → Step sync → Copy sync code**.
2. Back in the shortcut, replace `PASTE-YOUR-SYNC-CODE` with your code.
3. Tap ▶️ to run it. Tap **Allow** when it asks to read Steps.
4. It should finish with a result like `ODO: 8,421 steps synced for Joey.` Your total in ODO now has a green ✓.

## Make it shareable

1. Put the placeholder back: change the Text action to `PASTE-YOUR-SYNC-CODE` again.
   **Don't share a shortcut with your own code in it.** Anyone with it could post steps as you.
2. Tap the shortcut name at the top → **ⓘ Details** → **Setup** tab (or **Import Questions**) → **Add Question**.
   - Pick the **Text** action's value.
   - Question: `Paste your ODO sync code (⚙️ Settings → Step sync in ODO)`.
3. Close it and run it once more with your real code again (or set up your own copy from the link like everyone else).
4. In the Shortcuts list, long-press **ODO Sync** → **Share** → **Copy iCloud Link**.
5. Send that link to Claude. It goes into `config.js` (`shortcutUrl`), and ODO's setup screen gets a "Get the shortcut" button.

## Make it automatic (everyone does this on their own phone)

Shortcuts app → **Automation** → **+** → **Time of Day** → **11:45 PM**, **Daily**, **Run Immediately** → **Next** → pick **ODO Sync**.
Add two more at **12 PM** and **6 PM** so the race moves during the day.

## Good to know

- A sync replaces that day's number with the phone's count, and the day gets a ✓. If someone types a number by hand, the ✓ goes away for that day.
- Each run sends **today's** total. The 11:45 PM run catches the end of the day.
- Step sync only works in **step** races for now.
