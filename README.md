# QuickAsk

A tiny `/ask` slash command for Discord mobile mods in the Vendetta family (Distra, Kettu, Revenge, ...).

Type `/ask prompt: <your question>` and Google Gemini answers. The answer is shown **only to you** ("Only you can see this") and copied to your clipboard, so you can paste it into chat yourself.

## Install

In your mod: Settings → Plugins → **+**, then paste:

```
https://raw.githubusercontent.com/YogurtEffect/QuickAsk/main/dist/QuickAsk/
```

Open the plugin's settings and paste a free Gemini API key from [aistudio.google.com](https://aistudio.google.com) (Google account needed, no credit card).

## Safe by design

- Never posts anything to the channel. You send the answer yourself.
- Only your own prompt goes to Gemini. Other people's messages are never read or sent.
- Your API key is stored only on your device, never in this repo.

## Build

```
npm install
npm run build
```

Output goes to `dist/QuickAsk/`. Commit it after building so the install link stays up to date.
