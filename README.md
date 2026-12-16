# Prep Daily

Interview trivia of the day: a phone-first flashcard app for mechanical and robotics hardware interviews (Tesla, Bonsai Robotics, Zipline, Meta). Plain HTML/CSS/JS, no build step, works offline, installs to your home screen.

- **Today:** 10 cards a day: 5 technical, 2 behavioural/deep-dive, 1 company card, 1 estimation, 1 boss card.
- **Spaced repetition:** rate each card Again / Hard / Good / Easy and it comes back at the right time.
- **Streaks, XP and levels**, plus a weekly summary of your weakest categories.
- **Drill:** filter by company, category, sketch cards or boss cards.
- **Backup:** More → Export saves a JSON file; Import restores it on any device.

## Deploy it on GitHub Pages (first time)

About 10 minutes. You need a free GitHub account (you have one: renaldomiya).

1. **Create the repository.**
   - Go to [github.com/new](https://github.com/new).
   - **Repository name:** `prep-daily`.
   - Choose **Public**. Free GitHub Pages only serves public repositories. (Your project cards will be readable by anyone with the link.)
   - Leave "Add a README", ".gitignore" and "license" **unticked**, so the repo starts empty.
   - Click **Create repository**.
2. **Put the files in it.** Either:
   - **Claude pushes them for you** once the repo exists (fastest), or
   - **Upload them yourself:** unzip `prep-daily.zip`, then on the new repo's page click **uploading an existing file**, drag in everything from inside the unzipped folder (including the `icons` folder), and click **Commit changes**. `index.html` must end up at the top level of the repo, not inside a subfolder.
3. **Turn on Pages.**
   - In the repo, click **Settings** (tab at the top), then **Pages** in the left sidebar.
   - Under **Build and deployment → Source**, choose **Deploy from a branch**.
   - Under **Branch**, choose **main** and **/ (root)**, then click **Save**.
4. **Wait 1–2 minutes**, then refresh the Pages settings page. A box appears at the top saying **"Your site is live at …"**. The address is usually `https://renaldomiya.github.io/prep-daily/`.
   - If your personal site (renaldomiya.com) is itself on GitHub Pages with a custom domain, the app appears at `https://renaldomiya.com/prep-daily/` instead. Either link works.
   - You can watch progress under the repo's **Actions** tab ("pages build and deployment"). A green tick means it's live.
5. **Install it on your iPhone.**
   - Open the link in **Safari** (it must be Safari on iPhone).
   - Tap the **Share** button (square with an up arrow).
   - Scroll down and tap **Add to Home Screen**, then **Add**.
   - Open it once from the home screen while online, so it caches everything for offline use.

That's it. Open it every day from the home-screen icon.

## Back up your progress

Progress is stored on the phone only (in the app's local storage). It's lost if you delete the home-screen icon, clear Safari's website data, or switch phones, and iOS may clear it when storage runs low. So:

- **More → Export** about once a week. On iPhone, the file goes to the Files app; save it to iCloud Drive.
- To restore, or move to a new phone: **More → Import** and pick that file.

## Add or edit cards

All cards live in **`cards.json`**. You can edit it right on github.com: open the file, click the pencil icon, make the change, and click **Commit changes**. The site updates in a minute or two, and the app picks up new cards next time it opens online.

Each card looks like this:

```json
{
  "id": "mech-23",
  "cat": "mechanics",
  "companies": ["tesla", "bonsai"],
  "diff": 2,
  "slot": "tech",
  "sketch": "Draw the FBD first.",
  "q": "The question.",
  "answer": "The model answer. **Bold** works.\n\n- Bullet lines start with a dash\n- Like this",
  "look_for": ["What interviewers look for"],
  "mistakes": ["Common mistakes"],
  "followup": "An optional follow-up question."
}
```

- **id:** unique. Never reuse or change an id, or that card's progress resets.
- **cat:** `mechanics`, `dfm`, `gdt`, `materials`, `mechanisms`, `robotics`, `consumer`, `estimation`, `behavioural` or `deepdive`.
- **companies:** any of `tesla`, `bonsai`, `zipline`, `meta` (or empty `[]`).
- **diff:** 1 to 3.
- **slot** (optional): which daily slot it can fill: `tech`, `story`, `company`, `fermi` or `boss`. Left out, it's worked out from the category.
- **sketch** (optional): makes it a "Sketch it" card with this instruction.
- `[fill: …]` inside any text shows up highlighted, as a reminder to add your own details.

If you edit the JSON and the app shows no cards, the file probably has a typo (a missing comma or quote). Paste it into a JSON validator to find it.

## Changing the app itself

If you change `index.html`, `styles.css` or `app.js`, also bump the `CACHE` name at the top of `sw.js` (e.g., `prepdaily-v2`) so phones download the new version. Card changes don't need this.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Page shell |
| `styles.css` | Look and feel |
| `app.js` | Everything the app does: scheduling, XP, screens, backup |
| `cards.json` | The deck |
| `sw.js` | Offline caching |
| `manifest.webmanifest`, `icons/` | Home-screen install |
