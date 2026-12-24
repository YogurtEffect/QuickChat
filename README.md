# QuickChat

Handy Discord tools for **phone** (Distra, Kettu, Revenge, ...) and **PC** (Equicord / Equibop): AI writing helpers powered by Google Gemini, plus timestamps, saved phrases and a translate button.

## Everything it does

| Feature | How to use it | Phone | PC | Needs Gemini key |
|---|---|:-:|:-:|:-:|
| Ask Gemini | `/ask prompt:<question>` | ✅ | ✅ | ✅ |
| Fix spelling & grammar | `/fix text:<message>` | ✅ | ✅ | ✅ |
| Rewrite in a style | `/style style:<style> text:<message>` | ✅ | ✅ | ✅ |
| Add emojis | `/emojify text:<message>` | ✅ | ✅ | ✅ |
| Translate your message | `/translate text:<message> to:<language>` | ✅ | – | ✅ |
| Translate someone's message | Long-press it → **Translate** | ✅ | – | – |
| Timestamps in messages | Write `{1/1 4pm}` in a message | ✅ | – | – |
| Phrase in a message | Write `{p:welcome}` in a message | ✅ | – | – |
| Translate part of a message | Write `{spanish:see you}` in a message | ✅ | – | – |
| Saved phrases | `/savephrase`, `/phrase`, `/phrases`, `/deletephrase` | ✅ | – | – |
| List all commands | `/quickchat` | ✅ | – | – |

On phone, the full list is also at the top of **QuickChat's settings page**, and `/quickchat` shows it in any chat.
On PC, use Equicord's built-in **Translate** plugin for translating.

## How results are sent

The AI commands (`/ask`, `/fix`, `/style`, `/emojify`, `/translate`) **send their result to the chat as your message**, right after you run the command (like Discord's own `/shrug`).

Want to check results first? Turn off **Send automatically** in QuickChat's settings. Results are then shown **only to you** ("Only you can see this") and copied, so you paste and send them yourself. Errors (no API key, daily limit, ...) are always shown only to you.

## Step 1: Get a free Gemini API key

Only needed for the AI commands. Translate button, timestamps and saved phrases work without it.

1. Go to [aistudio.google.com](https://aistudio.google.com) and sign in with any Google account.
2. Click **Get API key**, then create a key.
3. Copy the key. It starts with `AIza`. Keep it private.

It's free, needs no credit card, and the same key works on phone and PC.

## Step 2a: Install on phone

Works with Discord mods in the Vendetta family (Distra, Kettu, Revenge, ...).

1. Open Discord, then **Settings → Plugins**.
2. Tap **+** (add plugin).
3. Paste this link and confirm:
   ```
   https://raw.githubusercontent.com/YogurtEffect/QuickChat/main/dist/QuickChat/
   ```
4. Make sure **QuickChat** is switched on. A pop-up lists what loaded.
5. Open QuickChat's settings (gear icon) and paste your API key into **Gemini API key**.
6. Type `/quickchat` in any chat to see every command.

If you used **Dislate** before, remove it: QuickChat's Translate button replaces it, and Dislate adds a second `/translate`.

## Step 2b: Install on PC (Equicord / Equibop)

The PC version has `/ask`, `/fix`, `/style` and `/emojify`. It's a custom plugin, so Equicord must be built from source. You need [Node.js](https://nodejs.org), [git](https://git-scm.com) and pnpm (`npm install -g pnpm`).

1. **Download Equicord** and install its dependencies:
   ```
   git clone https://github.com/Equicord/Equicord
   cd Equicord
   pnpm install
   ```
2. **Add QuickChat:** copy the `pc/quickChat` folder from this repo into `Equicord/src/userplugins/`. You should end up with `Equicord/src/userplugins/quickChat/index.ts`.
3. **Build:** `pnpm build` (in Windows PowerShell: `pnpm.cmd build`).
4. **Tell your app to use the build:**
   - **Equibop:** in Equibop settings set **Equicord Location** to the `Equicord/dist` folder, then fully quit Equibop (tray icon → Quit) and open it again.
   - **Regular Discord:** run `pnpm inject` and restart Discord.
5. In Discord go to **Settings → Equicord → Plugins**, search for **QuickChat** and enable it.
6. Open QuickChat's settings and paste your API key.
7. **Turn off MoreCommands.** It has its own `/ask` and the two conflict.

## Using it

### AI commands
- **`/ask prompt:<question>`**: the answer reads like a normal message you typed yourself, not an AI reply: casual, no "Great question!", no bold text, lists or dashes. It's **short by default** (a sentence or two). Turn off **Short answers** in settings for longer replies.
- **`/fix text:<message>`**: fixes spelling, grammar and punctuation, keeping your tone.
- **`/style style:<style> text:<message>`**: rewrites your message in a style. Ideas: funny, polite, shorter, formal, casual, flirty, sarcastic, dramatic, wholesome, gen z slang, pirate, shakespeare. On phone you type the style and anything works ("like a cowboy"); on PC you pick from a list.
- **`/emojify text:<message>`**: adds a few fitting emojis without changing your words.
- **`/translate text:<message> to:<language>`** (phone): translates your message, e.g. `to:spanish`. Only the translation is sent.

If you hit Gemini's free daily limit, QuickChat says so. Limits reset daily.

### Translate button (phone)
Long-press anyone's message and tap **Translate**. The translation appears right under it, **on your screen only** (nothing is edited or sent). Long-press again → **Remove Translation** to hide it.

- On your own messages, Translate sits where Edit Message usually is, and Edit Message moves to the top.
- Choose the language under **Translate messages into** in settings (English by default).
- Uses Google Translate's free service, not Gemini.

### Timestamps (phone)
Discord timestamps show a time in **everyone's own timezone and language**. Dates are written day/month.

- **In any message:** put a time in curly braces. When you send it, it becomes a timestamp:
  - `see you {1/1 4pm}` → date + time + countdown, e.g. `01/01/2027 16:00 (in 5 hours)`
  - `see you {friday 8pm R}` → just one format, here `in 3 days`
- **Formats:** `t` 16:00 · `T` 16:00:00 · `d` 01/01/2027 · `D` 1 January 2027 · `f` 1 January 2027 16:00 · `F` Friday, 1 January 2027 16:00 · `R` in 5 hours
- **Times it understands:** `4pm` · `16:30` · `noon` · `tonight` · `tomorrow 18:00` · `friday 8pm` · `1/1 4pm` · `24/12/2026 18:00` · `in 2h 30m` · `in 3 days` · `now`
  - A time that has already passed today means tomorrow; a date without a year that has passed means next year.
  - Braces that aren't a time are left alone, and nothing inside `code` is changed.
  - Turn it off with **Convert {times} in messages** in settings.
- `/quickchat` shows the formats and times in Discord.

### Shortcuts in messages (phone)
Write these anywhere in a normal message. They're replaced when you send it. Anything else in braces, and anything inside `code`, is left alone.

| You type | It becomes |
|---|---|
| `{1/1 4pm}` | a timestamp (see Timestamps above) |
| `{p:welcome}` | your saved phrase "welcome" (the start of the name is enough) |
| `{spanish:see you tomorrow}` | `nos vemos mañana` |

- **Languages:** type the full name (`spanish`, `Japanese`, `simplified chinese`), a native name (`svenska`, `español`, `deutsch`) or a code (`es`). Uses Google Translate's free service.
- Translating takes a second. If it fails, the message is **not sent**; it's copied instead so you can paste it and try again.
- Turn all shortcuts off with **Convert {…} shortcuts in messages** in settings.

### Saved phrases (phone)
Save messages you send often and send them with one command.

- `/savephrase name:welcome text:Welcome to the server!` saves it. Type `\n` in the text for a new line. Saving with the same name replaces it.
- `/phrase name:welcome` sends it to the chat. The start of the name is enough (`name:wel`). `{times}` in a phrase are converted too.
- `/phrases` lists your phrases (only you see it).
- `/deletephrase name:welcome` deletes one.

Phrases are stored only on your phone.

### Settings (phone)
| Setting | What it does | Default |
|---|---|---|
| Gemini API key | Needed for the AI commands | – |
| Model | Which Gemini model to use | `gemini-3.5-flash-lite` |
| Translate messages into | Language for the Translate button | English |
| Convert {…} shortcuts in messages | Timestamps, `{p:…}` phrases and `{language:…}` translations when you send | On |
| Send automatically | Sends AI results to the chat; off = only you see them and they're copied | On |
| Short answers | Short `/ask` replies | On |
| Auto-copy answer | Copies results when they're not sent automatically | On |
| Google Search | Lets `/ask` search Google (may not be in the free tier) | Off |

## Updating

- **Phone:** in QuickChat's plugin page tap **Check for updates**, then turn the plugin off and on (or restart Discord).
- **PC (easy):** use the update script from QuickCheck's repo: download [`update-pc-plugins.bat`](https://github.com/YogurtEffect/QuickCheck/blob/main/pc/update-pc-plugins.bat) and [`update-pc-plugins.ps1`](https://github.com/YogurtEffect/QuickCheck/blob/main/pc/update-pc-plugins.ps1) into the same folder and double-click the `.bat`. It updates QuickChat (and QuickCheck), backs up your current versions, rebuilds Equicord, and tells you whether to press **Ctrl+R** or fully restart.
- **PC (by hand):** copy the new `pc/quickChat` over the old one and run the build again. Then:
  - If `native.ts` changed (or you're not sure), fully restart the app (tray icon → Quit, then open it again).
  - Otherwise, click on Discord and press **Ctrl+R**.

## Privacy and safety

- **Nothing is sent on its own.** A message is only sent when you run a command (one message per command, like Discord's `/shrug`). No timers, auto-replies or auto-reactions.
- **Self-bot worries:** Discord bans accounts that act automatically without the user (auto-replies, spam, scripts). QuickChat doesn't do that, but sending AI-written text through a modded app is a grey area, and client mods themselves are against Discord's rules. For zero ambiguity, turn off **Send automatically** so you send every message yourself.
- **What goes where:** only the text you type into a command goes to Gemini. The Translate button sends only the message you long-pressed to Google Translate, and only when you tap it; `{language:…}` sends only the text inside those braces. Timestamps and saved phrases stay on your device.
- **Your API key** stays on your device and is never in this repo.

## For developers

Phone plugin source is in `plugins/QuickChat` (`index.ts` commands, `shortcuts.ts` {…} send hook, `timestamp.ts`, `languages.ts`, `translateButton.ts`, `help.ts`, `Settings.tsx`, `config.ts`). To rebuild it:

```
npm install
npm run build
```

Output goes to `dist/QuickChat/`. Commit it after building so the install link stays up to date.

PC plugin source is in `pc/quickChat` (a copy of the live plugin in `Equicord/src/userplugins/quickChat`; keep them the same). `native.ts` runs in the app's main process, so changes to it only load after a full restart; changes to `index.ts` only need Ctrl+R.

See also [QuickCheck](https://github.com/YogurtEffect/QuickCheck): no-key safety tools for Discord (link and invite checks, Copy Text on AutoMod messages, and more).
