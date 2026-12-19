// QuickAsk - local /ask command for Vendetta-family mods (Distra, Kettu, Revenge...)
// Sends ONLY your prompt to Google Gemini and shows the answer to you alone.
// Nothing is ever posted to the channel: you copy the answer and send it yourself.

// Distra APIs are read straight from the `vendetta` object each time they are
// used, like the Commands plugin. Going through the bundler's import wrapper
// gave broken functions in Distra (React.createElement was undefined).
declare const vendetta: any;
const registerCommand = (cmd: any) => vendetta.commands.registerCommand(cmd);
const findByProps = (...props: string[]) => vendetta.metro.findByProps(...props);
const showToast = (msg: string) => vendetta.ui.toasts.showToast(msg);
const setClipboard = (text: string) => vendetta.metro.common.clipboard.setString(text);
import Settings from "./Settings";
import { cfg, DEFAULT_MODEL } from "./config";

const SHORT_PROMPT =
    "You are answering a question the user will paste into a Discord chat. " +
    "Reply briefly and casually, usually 1-3 sentences, plain text, no headings, no citations.";


const fit = (t: string) => (t.length > 1900 ? t.slice(0, 1900) + "\n... (cut off)" : t);

async function callGemini(prompt: string, search: boolean) {
    const body: any = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
    if (cfg("shortAnswers")) body.systemInstruction = { parts: [{ text: SHORT_PROMPT }] };
    if (search) body.tools = [{ google_search: {} }];

    const model = (cfg("model") || DEFAULT_MODEL).trim();
    const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": String(cfg("apiKey")).trim() },
            body: JSON.stringify(body),
        },
    );
    const raw = await res.text();
    let json: any = null;
    try { json = JSON.parse(raw); } catch { }
    return { res, raw, json };
}

async function ask(prompt: string): Promise<{ ok: boolean; text: string; note?: string }> {
    try {
        let searched = !!cfg("googleSearch");
        let r = await callGemini(prompt, searched);
        // Search grounding isn't free-tier on newer models: retry without it
        if (!r.res.ok && searched && ![401, 403, 404].includes(r.res.status)) {
            searched = false;
            r = await callGemini(prompt, false);
        }
        if (r.res.status === 429) {
            return { ok: false, text: "Free daily limit reached. Try again later (limits reset daily)." };
        }
        if (!r.res.ok) {
            return { ok: false, text: `Gemini error (HTTP ${r.res.status}): ${r.json?.error?.message ?? r.raw.slice(0, 300)}` };
        }
        const parts: any[] = r.json?.candidates?.[0]?.content?.parts ?? [];
        const text = parts.map(p => p?.text ?? "").join("").trim();
        if (!text) {
            const why = r.json?.promptFeedback?.blockReason ?? r.json?.candidates?.[0]?.finishReason;
            return { ok: false, text: `Gemini returned no answer${why ? ` (${why})` : ""}.` };
        }
        return {
            ok: true,
            text,
            note: cfg("googleSearch") && !(searched && r.json?.candidates?.[0]?.groundingMetadata)
                ? "Answered without Google Search" : undefined,
        };
    } catch (e) {
        return { ok: false, text: `Could not reach Gemini: ${String(e)}` };
    }
}

// Local-only message (never sent to the channel)
function showLocal(channelId: string, content: string) {
    const actions: any = findByProps("sendBotMessage", "sendMessage", "receiveMessage");
    if (actions?.sendBotMessage) {
        actions.sendBotMessage(channelId, content);
        return null;
    }
    return { type: 4, data: { content, flags: 64 } };
}

let unregister: undefined | (() => void);

const onLoad = () => {
  try {
    unregister = registerCommand({
        name: "ask",
        displayName: "ask",
        description: "Ask Gemini something. Only you see the answer.",
        displayDescription: "Ask Gemini something. Only you see the answer.",
        options: [{
            name: "prompt", displayName: "prompt",
            description: "Your question", displayDescription: "Your question",
            type: 3, required: true,
        }],
        applicationId: "-1",
        inputType: 1,
        type: 1,
        execute: async (args: any[], ctx: any) => {
          try {
            const prompt = String(args.find(a => a.name === "prompt")?.value ?? "").trim();
            const channelId = ctx.channel.id;

            if (!String(cfg("apiKey") ?? "").trim()) {
                return showLocal(channelId, "QuickAsk: add your Gemini API key in the plugin settings first (free at aistudio.google.com).");
            }
            if (!prompt) return null;

            try { showToast("Asking Gemini..."); } catch { }
            const r = await ask(prompt);
            if (!r.ok) return showLocal(channelId, `QuickAsk: ${fit(r.text)}`);

            const answer = fit(r.text);
            let copied = false;
            if (cfg("autoCopy")) {
                try { setClipboard(answer); copied = true; } catch { }
            }
            const notes = [copied ? "Copied to clipboard" : "", r.note ?? ""].filter(Boolean).join(" · ");
            return showLocal(
                channelId,
                `> ${fit(prompt).split("\n").join("\n> ")}\n\n${answer}` + (notes ? `\n\n-# ${notes}` : ""),
            );
          } catch (e: any) {
            // Show the real cause instead of a vague engine error
            const msg = "QuickAsk crashed: " + String(e?.message ?? e) + "\n" + String(e?.stack ?? "").split("\n").slice(0, 3).join("\n");
            try { return showLocal(ctx.channel.id, msg); } catch { return { type: 4, data: { content: msg, flags: 64 } }; }
          }

        },
    });
    try { showToast("QuickAsk loaded: /ask ready"); } catch { }
  } catch (e: any) {
    try { showToast("QuickAsk: could not add /ask: " + String(e?.message ?? e)); } catch { }
  }
};

const onUnload = () => unregister?.();

// One default object, like working Distra plugins (Moyai). Separate named
// exports made Distra call the settings page while starting the plugin.
export default { onLoad, onUnload, settings: Settings };
