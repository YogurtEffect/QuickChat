declare const vendetta: any;

export const DEFAULT_MODEL = "gemini-3.5-flash-lite";

// Defaults are only READ, never written at load time: writing storage while
// the plugin starts crashes Distra ("Failed to start", TypeError in
// createFileBackend). Storage is only written when the user changes a setting.
const defaults: Record<string, any> = {
    apiKey: "",
    model: DEFAULT_MODEL,
    shortAnswers: true,
    googleSearch: false,
    autoCopy: true,
    autoSend: true,
    translateMessagesTo: "English",
    convertTimes: true,
};

export const cfg = (k: string): any => vendetta.plugin.storage[k] ?? defaults[k];
