# QuickChat

Small Discord commands powered by Google Gemini, on **phone** and **PC**:

- **`/ask`**: ask Gemini anything. Answers are **short by default** (1-3 sentences, made for chat). Turn off **Short answers** in settings for longer, detailed replies.
- **`/translate`** (phone only): translate your text into another language. On PC, use a translate plugin like Equicord's built-in Translate instead.
- **`/style`**: rewrite your message in a style (funny, polite, pirate, ...).
- **`/fix`**: fix spelling and grammar.
- **`/emojify`**: add fitting emojis to your message.

The result is **sent to the chat as your message**, right after you run the command (like Discord's own `/shrug`). Prefer to check it first? Turn off **Send automatically** in QuickChat's settings: the result is then shown **only to you** ("Only you can see this") and copied to your clipboard, so you can paste it yourself. Errors (no API key, daily limit...) are always shown only to you.

## Step 1: Get a free Gemini API key

1. Go to [aistudio.google.com](https://aistudio.google.com) and sign in with any Google account.
2. Click **Get API key**, then create a key.
3. Copy the key. It starts with `AIza`. Keep it private.

All commands use Gemini, so every command needs this key. It's free, needs no credit card, and the same key works on both phone and PC.

## Step 2a: Install on phone

Works with Discord mods in the Vendetta family (Distra, Kettu, Revenge, ...).

1. Open Discord, then **Settings → Plugins**.
2. Tap **+** (add plugin).
3. Paste this link and confirm:
   ```
   https://raw.githubusercontent.com/YogurtEffect/QuickChat/main/dist/QuickChat/
   ```
4. Make sure **QuickChat** is switched on in the plugin list.
5. Open QuickChat's settings (gear icon) and paste your API key into **Gemini API key**.
6. Try it in any chat: type `/ask`, `/translate`, `/style`, `/fix` or `/emojify`, fill in the fields, send.

## Step 2b: Install on PC (Equicord / Equibop)

The PC version is a custom plugin, so Equicord must be built from source. You need [Node.js](https://nodejs.org), [git](https://git-scm.com) and pnpm (`npm install -g pnpm`).

1. **Download Equicord** and install its dependencies:
   ```
   git clone https://github.com/Equicord/Equicord
   cd Equicord
   pnpm install
   ```
2. **Add QuickChat:** copy the `pc/quickChat` folder from this repo into `Equicord/src/userplugins/`. You should end up with `Equicord/src/userplugins/quickChat/index.ts`.
3. **Build:**
   ```
   pnpm build
   ```
   (In Windows PowerShell, use `pnpm.cmd build`.)
4. **Tell your app to use the build:**
   - **Equibop:** open Equibop settings, set **Equicord Location** to the `Equicord/dist` folder, then fully quit Equibop (tray icon → Quit) and open it again.
   - **Regular Discord:** run `pnpm inject` and restart Discord.
5. In Discord go to **Settings → Equicord → Plugins**, search for **QuickChat** and enable it.
6. Open QuickChat's settings and paste your API key.
7. **Turn off MoreCommands.** It has its own `/ask` and the two conflict.
8. Try it: type `/ask`, `/style`, `/fix` or `/emojify`, fill in the fields, send.

## Usage

- **`/ask prompt:<question>`**: Gemini is set to give **short answers** by default: usually 1-3 casual sentences in plain text, ready to paste into chat. For longer, more detailed replies, turn off **Short answers** in QuickChat's settings. (This only affects `/ask`; the other commands just return your rewritten text.)
- **Timestamps** (phone only): Discord timestamps show a time in everyone's own timezone. Dates are day/month.
  - **In any message:** put a time in curly braces, e.g. `see you {1/1 4pm}`. When you send it, it becomes date + time + countdown (`01/01/2027 16:00 (in 5 hours)`). Add a format letter for just that format: `{friday 8pm R}` → `in 3 days`.
  - **Formats:** `t` 16:00 · `T` 16:00:00 · `d` 01/01/2027 · `D` 1 January 2027 · `f` 1 January 2027 16:00 · `F` Friday, 1 January 2027 16:00 · `R` in 5 hours.
  - **Times it understands:** `4pm`, `16:30`, `noon`, `tomorrow 18:00`, `friday 8pm`, `1/1 4pm`, `24/12/2026 18:00`, `in 2h 30m`, `in 3 days`, `now`. Braces that aren't a time are left alone, and nothing inside `code` is changed. Turn it off with **Convert {times} in messages** in settings.
  - **`/timestamp time:friday 8pm`** opens a menu with every format and a preview; tap one to copy its code. `/timestamp time:help` shows the cheat sheet.
- **Saved phrases** (phone only): save messages you send often and send them with one command.
  - `/savephrase name:welcome text:Welcome to the server!` saves it. Type `
` in the text for a new line. Saving with the same name replaces it.
  - `/phrase name:welcome` sends it to the chat as your message. The start of the name is enough (`name:wel`).
  - `/phrases` lists your phrases (only you see it). `/deletephrase name:welcome` deletes one.
  - Phrases are stored only on your phone.
- **Translate button** (phone only): long-press anyone's message and tap **Translate** (on your own messages it sits where Edit Message usually is; Edit Message moves to the top). The translation appears right under the message, on your screen only (nothing is edited or sent). Tap **Remove Translation** in the same menu to hide it. Set the language under **Translate messages into** in settings (English by default). It uses Google Translate's free service, not Gemini, so it needs no API key.
- **`/translate text:<message> to:<language>`** (phone only): translates your message. Type the language (e.g. `spanish`). Only the translation is sent (or copied, with Send automatically off).
- **`/style style:<style> text:<message>`**: choose a style (Funny, Polite, Shorter, Formal, Casual, Flirty, Sarcastic, Dramatic, Wholesome, Gen Z slang, Pirate, Shakespeare), then type your message. On PC you pick from a list; on phone you type the style, and any style works (e.g. "like a cowboy").
- **`/fix text:<message>`**: fixes spelling, grammar and punctuation, keeping your tone.
- **`/emojify text:<message>`**: adds a few fitting emojis without changing your words.

If you hit the free daily limit, the plugin says so. Limits reset daily.

## Updating

- **Phone:** in QuickChat's plugin page tap **Check for updates**, then turn the plugin off and on (or restart Discord).
- **PC (easy):** use the update script from QuickCheck's repo: download [`update-pc-plugins.bat`](https://github.com/YogurtEffect/QuickCheck/blob/main/pc/update-pc-plugins.bat) and [`update-pc-plugins.ps1`](https://github.com/YogurtEffect/QuickCheck/blob/main/pc/update-pc-plugins.ps1) into the same folder and double-click the `.bat`. It updates QuickChat (and QuickCheck), backs up your current versions, rebuilds Equicord, and tells you whether to press **Ctrl+R** or fully restart.
- **PC (by hand):** copy the new `pc/quickChat` over the old one and run the build again. Then:
  - If `native.ts` changed (or you're not sure), fully restart the app (tray icon → Quit, then open it again).
  - Otherwise, just click on Discord and press **Ctrl+R**.

## Safe by design

- Sends **one** message, only when you run a command yourself. Nothing is ever sent on its own, so it isn't a self-bot. With **Send automatically** off, nothing is posted at all: you send the result yourself.
- Only the text you type goes to Gemini. The **Translate** button sends just the one message you long-pressed to Google Translate, and only when you tap it.
- Your API key stays on your device and is never in this repo.

## For developers

Phone plugin source is in `plugins/QuickChat`. To rebuild it:

```
npm install
npm run build
```

Output goes to `dist/QuickChat/`. Commit it after building so the install link stays up to date.

PC plugin source is in `pc/quickChat` (a copy of the live plugin in `Equicord/src/userplugins/quickChat`; keep them the same). `native.ts` runs in the app's main process, so changes to it only load after a full restart; changes to `index.ts` only need Ctrl+R.

See also [QuickCheck](https://github.com/YogurtEffect/QuickCheck): no-key safety checks (`/invite`, `/link`, `/userage`) and a Copy Text fix for AutoMod messages.
