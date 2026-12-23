// {…} shortcuts in messages you send (phone). Applied in this order:
//   {p:welcome}          -> your saved phrase "welcome" (start of the name is enough)
//   {spanish:see you}    -> "nos vemos" (Google Translate; full language names, native names or codes)
//   {1/1 4pm}, {fri 8pm R} -> Discord timestamps (timestamp.ts)
// Anything else in braces, and anything inside `code`, is left alone.
// If a translation fails, the message is NOT sent: it's copied so you can paste it again.

import { cfg } from "./config";
import { googleTranslate, langCode } from "./languages";
import { convertBraces } from "./timestamp";

declare const vendetta: any;
const showToast = (msg: string) => { try { vendetta.ui.toasts.showToast(msg); } catch { } };

// Run fn on the parts of the message that are not `code` or ```code blocks```.
const outsideCode = (content: string, fn: (part: string) => string) =>
    content.split(/(```[\s\S]*?```|`[^`]*`)/).map((part, i) => i % 2 ? part : fn(part)).join("");

// ---------- {p:name} ----------

export function expandPhrases(content: string): string {
    const phrases = vendetta.plugin.storage.phrases;
    if (!phrases || typeof phrases !== "object") return content;
    const names = Object.keys(phrases);
    return outsideCode(content, part => part.replace(/\{p:\s*([^{}\n]+?)\s*\}/gi, (whole, input: string) => {
        const q = input.toLowerCase();
        const exact = names.find(n => n.toLowerCase() === q);
        const starts = names.filter(n => n.toLowerCase().startsWith(q));
        const name = exact ?? (starts.length === 1 ? starts[0] : null);
        return name ? String(phrases[name]) : whole;
    }));
}

// ---------- {language:text} ----------

const TRANSLATE_RE = /\{\s*([^{}\n:]{2,30}?)\s*:\s*([^{}]{1,1000}?)\s*\}/g;
const TOKEN = (i: number) => `\u0000QC${i}\u0000`;

// Replaces each {language:text} with a placeholder and returns the jobs to translate.
function takeTranslations(content: string): { content: string; jobs: { to: string; text: string }[] } {
    const jobs: { to: string; text: string }[] = [];
    const out = outsideCode(content, part => part.replace(TRANSLATE_RE, (whole, lang: string, text: string) => {
        const to = langCode(lang);
        if (!to) return whole;
        jobs.push({ to, text });
        return TOKEN(jobs.length - 1);
    }));
    return { content: out, jobs };
}

export function hasTranslations(content: string) { return takeTranslations(content).jobs.length > 0; }

// The whole conversion. Async only when there is something to translate.
export async function convertAsync(content: string): Promise<string> {
    let c = expandPhrases(content);
    const { content: withTokens, jobs } = takeTranslations(c);
    if (jobs.length) {
        const results = await Promise.all(jobs.map(j => googleTranslate(j.text, j.to)));
        c = withTokens;
        results.forEach((r, i) => { c = c.split(TOKEN(i)).join(r.text); });
    }
    return convertBraces(c);
}

// ---------- hook into sending ----------

export function patchSendShortcuts(): () => void {
    const actions: any = vendetta.metro.findByProps("sendMessage");
    if (!actions?.sendMessage) throw new Error("send function not found");
    return vendetta.patcher.instead("sendMessage", actions, function (this: any, args: any[], orig: any) {
        const msg = args?.[1];
        const content = msg?.content;
        if (cfg("convertTimes") === false || typeof content !== "string" || !content.includes("{")) return orig.apply(this, args);

        // No translations: convert right away, no waiting.
        let quick: string;
        try {
            quick = expandPhrases(content);
            if (!hasTranslations(quick)) { msg.content = convertBraces(quick); return orig.apply(this, args); }
        } catch {
            return orig.apply(this, args);
        }

        // Translations: wait for Google, then send. On failure, don't send; copy the message instead.
        showToast("Translating...");
        const self = this;
        return (async () => {
            try {
                msg.content = await convertAsync(content);
            } catch (e: any) {
                try { vendetta.metro.common.clipboard.setString(content); } catch { }
                showToast("Couldn't translate, so it wasn't sent. Your message is copied: paste it to try again. (" + String(e?.message ?? e) + ")");
                return;
            }
            return orig.apply(self, args);
        })();
    });
}
