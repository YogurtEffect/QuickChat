# QuickAsk

A tiny `/ask` command for Discord, on **phone** and **PC**.

Type `/ask`, write your question, and Google Gemini answers. The answer is shown **only to you** ("Only you can see this") and copied to your clipboard. You paste it into chat yourself.

## Step 1: Get a free Gemini API key (needed for both)

1. Go to [aistudio.google.com](https://aistudio.google.com) and sign in with any Google account.
2. Click **Get API key**, then create a key.
3. Copy the key. It starts with `AIza`. Keep it private.

It's free and needs no credit card. One key works on phone and PC.

## Step 2a: Install on phone

Works with Discord mods in the Vendetta family (Distra, Kettu, Revenge, ...).

1. Open Discord, then **Settings → Plugins**.
2. Tap **+** (add plugin).
3. Paste this link and confirm:
   ```
   https://raw.githubusercontent.com/YogurtEffect/QuickAsk/main/dist/QuickAsk/
   ```
4. Make sure **QuickAsk** is switched on in the plugin list.
5. Open QuickAsk's settings (gear icon) and paste your API key into **Gemini API key**.
6. Try it in any chat: type `/ask`, fill in `prompt`, send.

## Step 2b: Install on PC (Equicord / Equibop)

The PC version is a custom plugin, so Equicord must be built from source. You need [Node.js](https://nodejs.org), [git](https://git-scm.com) and pnpm (`npm install -g pnpm`).

1. **Download Equicord** and install its dependencies:
   ```
   git clone https://github.com/Equicord/Equicord
   cd Equicord
   pnpm install
   ```
2. **Add QuickAsk:** copy the `pc/quickAsk` folder from this repo into `Equicord/src/userplugins/`. You should end up with `Equicord/src/userplugins/quickAsk/index.ts`.
3. **Build:**
   ```
   pnpm build
   ```
   (In Windows PowerShell, use `pnpm.cmd build`.)
4. **Tell your app to use the build:**
   - **Equibop:** open Equibop settings, set **Equicord Location** to the `Equicord/dist` folder, then fully quit Equibop (tray icon → Quit) and open it again.
   - **Regular Discord:** run `pnpm inject` and restart Discord.
5. In Discord go to **Settings → Equicord → Plugins**, search for **QuickAsk** and enable it.
6. Open QuickAsk's settings and paste your API key.
7. **Turn off MoreCommands.** It has its own `/ask` and the two conflict.
8. Try it: type `/ask`, fill in `prompt`, send.

## Usage

In any chat type `/ask`, fill in the `prompt` field and send. Only you see the answer, and it's already copied. Paste it wherever you want.

If you hit the free daily limit, the plugin says so. Limits reset daily.

## Updating

- **Phone:** remove the plugin and add the link again.
- **PC:** copy the new `pc/quickAsk` over the old one, run the build again, and fully restart the app.

## Safe by design

- Never posts anything to the channel. You send the answer yourself.
- Only your own prompt goes to Gemini. Other people's messages are never read or sent.
- Your API key stays on your device and is never in this repo.

## For developers

Phone plugin source is in `plugins/QuickAsk`. To rebuild it:

```
npm install
npm run build
```

Output goes to `dist/QuickAsk/`. Commit it after building so the install link stays up to date.
