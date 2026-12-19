/*
 * QuickAsk - local /ask command for Equicord (Google Gemini)
 *
 * /ask <prompt>  ->  sends the prompt to the Gemini API and shows the answer as an
 * ephemeral "Only you can see this" message. Nothing is ever sent to the channel;
 * you copy the answer and send it yourself.
 */

import { ApplicationCommandInputType, ApplicationCommandOptionType, findOption, sendBotMessage } from "@api/Commands";
import { definePluginSettings } from "@api/Settings";
import { copyToClipboard } from "@utils/clipboard";
import definePlugin, { OptionType, PluginNative } from "@utils/types";

const Native = VencordNative.pluginHelpers.QuickAsk as PluginNative<typeof import("./native")>;

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

const settings = definePluginSettings({
    apiKey: {
        type: OptionType.STRING,
        description: "Gemini API key (free, from aistudio.google.com). Stored locally in your Equicord settings.",
        default: ""
    },
    model: {
        type: OptionType.STRING,
        description: "Gemini model. If you get a 'model not found' error, pick another model name listed in AI Studio.",
        default: DEFAULT_MODEL
    },
    googleSearch: {
        type: OptionType.BOOLEAN,
        description: "Let Gemini search Google before answering (may not be included in the free tier; falls back automatically)",
        default: true
    },
    shortAnswers: {
        type: OptionType.BOOLEAN,
        description: "Ask for short, chat-friendly answers",
        default: true
    },
    autoCopy: {
        type: OptionType.BOOLEAN,
        description: "Copy the answer to your clipboard automatically",
        default: true
    }
});

const SHORT_PROMPT =
    "You are answering a question the user will paste into a Discord chat. " +
    "Reply briefly and casually, usually 1-3 sentences, plain text, no headings, no citations.";

// Discord messages are capped at 2000 characters
function fit(text: string) {
    return text.length > 1900 ? text.slice(0, 1900) + "\n... (cut off)" : text;
}

export default definePlugin({
    name: "QuickAsk",
    description: "Adds a local /ask command. Gemini's answer is shown only to you, so you can copy it and send it yourself.",
    authors: [{ name: "you", id: 0n }],
    dependencies: ["CommandsAPI"],
    settings,

    commands: [
        {
            name: "ask",
            description: "Ask Gemini something. Only you see the answer.",
            inputType: ApplicationCommandInputType.BUILT_IN,
            options: [
                {
                    name: "prompt",
                    description: "Your question",
                    type: ApplicationCommandOptionType.STRING,
                    required: true
                }
            ],
            execute: async (args, ctx) => {
                const prompt = findOption<string>(args, "prompt", "").trim();
                const channelId = ctx.channel.id;
                const apiKey = settings.store.apiKey?.trim();

                if (!apiKey) {
                    sendBotMessage(channelId, { content: "QuickAsk: add your Gemini API key in the plugin settings first (free at aistudio.google.com)." });
                    return;
                }
                if (!prompt) return;

                const system = settings.store.shortAnswers ? SHORT_PROMPT : "";
                const result = await Native.askGemini(
                    apiKey,
                    settings.store.model?.trim() || DEFAULT_MODEL,
                    system,
                    prompt,
                    settings.store.googleSearch
                );

                if (!result.ok) {
                    sendBotMessage(channelId, { content: `QuickAsk: ${fit(result.text)}` });
                    return;
                }

                const answer = fit(result.text);
                let copied = false;
                if (settings.store.autoCopy) {
                    try { await copyToClipboard(answer); copied = true; } catch { }
                }

                const notes = [
                    copied ? "Copied to clipboard" : "",
                    settings.store.googleSearch && !result.searched ? "Answered without Google Search" : ""
                ].filter(Boolean).join(" · ");

                sendBotMessage(channelId, {
                    content: `> ${fit(prompt).split("\n").join("\n> ")}\n\n${answer}` + (notes ? `\n\n-# ${notes}` : "")
                });
            }
        }
    ]
});
