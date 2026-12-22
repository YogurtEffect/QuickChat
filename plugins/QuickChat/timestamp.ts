// Discord timestamps on phone:
//   {1/1 4pm}  in a message you send   ->  <t:..:d> <t:..:t> (<t:..:R>)  (date + time + countdown)
//   {1/1 4pm R}                         ->  just that format (t T d D f F R)
//   /timestamp time:friday 8pm          ->  popup with every format + preview; tap one to copy its code
// Dates are EU style: day/month. Times use the phone's own timezone; Discord then shows
// the time in each reader's own timezone and language.

import { cfg } from "./config";

declare const vendetta: any;
const showToast = (msg: string) => { try { vendetta.ui.toasts.showToast(msg); } catch { } };

export const FORMATS = ["t", "T", "d", "D", "f", "F", "R"] as const;
type Format = typeof FORMATS[number];
export const FORMAT_NAMES: Record<Format, string> = {
    t: "Short time", T: "Long time", d: "Short date", D: "Long date", f: "Date + time", F: "Full", R: "Relative",
};

// ---------- parsing ----------

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const UNIT_MS: Record<string, number> = { s: 1000, m: 60000, h: 3600000, d: 86400000, w: 604800000 };
const unitOf = (u: string) => u.startsWith("w") ? "w" : u.startsWith("d") ? "d" : u.startsWith("h") ? "h"
    : u.startsWith("s") ? "s" : "m";

function parseRelative(s: string, now: Date): Date | null {
    if (s === "now") return new Date(now.getTime());
    const m = s.match(/^in\s+(.+)$/);
    if (!m) return null;
    const re = /(\d+(?:[.,]\d+)?)\s*(w|weeks?|d|days?|h|hrs?|hours?|m|mins?|minutes?|s|secs?|seconds?)\b/g;
    let total = 0, used = "";
    for (let x; (x = re.exec(m[1]));) { total += parseFloat(x[1].replace(",", ".")) * UNIT_MS[unitOf(x[2])]; used += x[0]; }
    // Everything except the amounts, "and" and commas must have been understood.
    const rest = m[1].replace(re, "").replace(/\b(and)\b|[,\s]/g, "");
    if (!total || rest) return null;
    return new Date(now.getTime() + total);
}

function parseAbsolute(input: string, now: Date): Date | null {
    let s = " " + input + " ";
    let day: number | null = null, month: number | null = null, year: number | null = null;
    let dayWord: string | null = null, weekday: number | null = null;
    let hour: number | null = null, minute = 0, second = 0;

    // ISO date 2026-12-24
    let m = s.match(/\s(\d{4})-(\d{1,2})-(\d{1,2})\s/);
    if (m) { year = +m[1]; month = +m[2]; day = +m[3]; s = s.replace(m[0], " "); }
    // EU date: day/month[/year] (also with dots)
    if (day == null && (m = s.match(/\s(\d{1,2})[\/.](\d{1,2})(?:[\/.](\d{2,4}))?\s/))) {
        day = +m[1]; month = +m[2];
        if (m[3]) year = m[3].length === 2 ? 2000 + +m[3] : +m[3];
        s = s.replace(m[0], " ");
    }
    // Day words
    if ((m = s.match(/\s(today|tonight|tomorrow|tmrw|tmr)\s/))) { dayWord = m[1]; s = s.replace(m[0], " "); }
    else if ((m = s.match(/\s(mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)(?:day|nesday|sday|rsday|urday)?\s/))) {
        weekday = WEEKDAYS.findIndex(w => w.startsWith(m![1].slice(0, 3)));
        s = s.replace(m[0], " ");
    }
    // Time: 16:30, 4:30pm, 4pm, 4 pm, noon, midnight
    if ((m = s.match(/\s(noon|midnight)\s/))) { hour = m[1] === "noon" ? 12 : 0; s = s.replace(m[0], " "); }
    else if ((m = s.match(/\s(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?\s*(am|pm)?\s/)) && (m[2] || m[4] || day != null || dayWord || weekday != null)) {
        hour = +m[1]; minute = m[2] ? +m[2] : 0; second = m[3] ? +m[3] : 0;
        if (m[4]) {
            if (hour < 1 || hour > 12) return null;
            hour = (hour % 12) + (m[4] === "pm" ? 12 : 0);
        }
        s = s.replace(m[0], " ");
    }
    if (s.replace(/\b(at|on|the|kl|klockan)\b|[,\s]/g, "")) return null; // something we didn't understand
    if (hour == null && day == null && !dayWord && weekday == null) return null;
    if (hour != null && (hour > 23 || minute > 59 || second > 59)) return null;
    if (hour == null && dayWord === "tonight") hour = 20;

    const d = new Date(now.getTime());
    d.setHours(hour ?? 0, hour == null ? 0 : minute, hour == null ? 0 : second, 0);
    if (day != null && month != null) {
        if (month < 1 || month > 12 || day < 1 || day > 31) return null;
        d.setFullYear(year ?? now.getFullYear(), month - 1, day);
        if (d.getDate() !== day) return null; // e.g. 31/2
        // No year given and already more than a day ago: they mean next year.
        if (year == null && d.getTime() < now.getTime() - 86400000) d.setFullYear(d.getFullYear() + 1);
    } else if (dayWord === "tomorrow" || dayWord === "tmrw" || dayWord === "tmr") {
        d.setDate(d.getDate() + 1);
    } else if (weekday != null) {
        let add = (weekday - now.getDay() + 7) % 7;
        if (add === 0 && d.getTime() <= now.getTime()) add = 7;
        d.setDate(d.getDate() + add);
    } else if (!dayWord && d.getTime() <= now.getTime()) {
        d.setDate(d.getDate() + 1); // only a time, already passed today -> tomorrow
    }
    return d;
}

// "1/1 4pm", "friday 8pm R", "in 2h 30m", "tomorrow 18:00 f" -> date + optional format
export function parseWhen(raw: string, now = new Date()): { date: Date; format: Format | null } | null {
    const text = raw.trim().replace(/\s+/g, " ");
    if (!text) return null;
    const fm = text.match(/^(.*?)(?:\s+|:)([tTdDfFR])$/);
    const tries: [string, Format | null][] = fm ? [[fm[1], fm[2] as Format], [text, null]] : [[text, null]];
    for (const [t, format] of tries) {
        const s = t.toLowerCase();
        const date = parseRelative(s, now) ?? parseAbsolute(s, now);
        if (date && !isNaN(date.getTime())) return { date, format };
    }
    return null;
}

// ---------- output ----------

const unix = (d: Date) => Math.floor(d.getTime() / 1000);
export const code = (d: Date, f: Format) => `<t:${unix(d)}:${f}>`;
export const defaultCode = (d: Date) => `${code(d, "d")} ${code(d, "t")} (${code(d, "R")})`;

const pad = (n: number) => String(n).padStart(2, "0");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function relative(d: Date, now = new Date()) {
    const diff = (d.getTime() - now.getTime()) / 1000, a = Math.abs(diff);
    const [n, u] = a < 45 ? [0, ""] : a < 2700 ? [Math.round(a / 60), "minute"] : a < 79200 ? [Math.round(a / 3600), "hour"]
        : a < 2160000 ? [Math.round(a / 86400), "day"] : a < 29808000 ? [Math.round(a / 2592000), "month"] : [Math.round(a / 31536000), "year"];
    if (!u) return diff >= 0 ? "in a few seconds" : "a few seconds ago";
    const t = `${n} ${u}${n === 1 ? "" : "s"}`;
    return diff >= 0 ? `in ${t}` : `${t} ago`;
}
// Roughly how Discord shows each format (EU style; readers see their own language).
export function preview(d: Date, f: Format | "default"): string {
    const t = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    const dd = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
    const D = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    switch (f) {
        case "t": return t;
        case "T": return `${t}:${pad(d.getSeconds())}`;
        case "d": return dd;
        case "D": return D;
        case "f": return `${D} ${t}`;
        case "F": return `${WEEKDAYS[d.getDay()][0].toUpperCase()}${WEEKDAYS[d.getDay()].slice(1)}, ${D} ${t}`;
        case "R": return relative(d);
        default: return `${dd} ${t} (${relative(d)})`;
    }
}

export const CHEAT_SHEET = [
    "**Timestamps** (dates are day/month)",
    "**In a message:** put a time in curly braces and it becomes a timestamp when you send it:",
    "`see you {1/1 4pm}` → date + time + countdown",
    "`see you {1/1 4pm R}` → only that format",
    "",
    "**Formats:** `t` 16:00 · `T` 16:00:00 · `d` 01/01/2027 · `D` 1 January 2027 · `f` 1 January 2027 16:00 · `F` Friday, 1 January 2027 16:00 · `R` in 5 hours",
    "**Times it understands:** `4pm` · `16:30` · `noon` · `tomorrow 18:00` · `friday 8pm` · `1/1 4pm` · `24/12/2026 18:00` · `in 2h 30m` · `in 3 days` · `now`",
    "",
    "**/timestamp time:friday 8pm** opens a menu with every format; tap one to copy its code.",
    "Everyone sees the time in their own timezone and language.",
].join("\n");

// ---------- {…} conversion when sending ----------

// Converts {…} that parse as a time; anything else in braces is left alone. Not inside `code`.
export function convertBraces(content: string, now = new Date()): string {
    if (!content.includes("{")) return content;
    return content.split(/(```[\s\S]*?```|`[^`]*`)/).map((part, i) => i % 2 ? part
        : part.replace(/\{([^{}\n]{1,60})\}/g, (whole, inner) => {
            const r = parseWhen(inner, now);
            if (!r) return whole;
            return r.format ? code(r.date, r.format) : defaultCode(r.date);
        })).join("");
}

export function patchSendConversion(): () => void {
    const actions: any = vendetta.metro.findByProps("sendMessage");
    if (!actions?.sendMessage) throw new Error("send function not found");
    return vendetta.patcher.before("sendMessage", actions, (args: any[]) => {
        try {
            if (cfg("convertTimes") === false) return;
            const msg = args?.[1];
            if (msg && typeof msg.content === "string") msg.content = convertBraces(msg.content);
        } catch { }
    });
}

// ---------- popup ----------

function copy(text: string, what: string) {
    try { vendetta.metro.common.clipboard.setString(text); showToast(`Copied ${what}. Paste it into your message`); }
    catch (e: any) { showToast("QuickChat: copy failed: " + String(e?.message ?? e)); }
}

// Opens the bottom menu. Returns false if this Discord version doesn't allow it.
export function showFormatPopup(date: Date): boolean {
    const sheets: any = vendetta.metro.findByProps("showSimpleActionSheet");
    const hide = () => { try { vendetta.metro.findByProps("openLazy", "hideActionSheet")?.hideActionSheet?.(); } catch { } };
    if (!sheets?.showSimpleActionSheet) return false;
    // Built with .map, not a loop: on Hermes, loop variables in onPress all end up as the last one.
    const rows = (["default", ...FORMATS] as (Format | "default")[]).map(f => ({
        label: `${f === "default" ? "Date + time + countdown" : FORMAT_NAMES[f]}:  ${preview(date, f)}`,
        onPress: () => { hide(); copy(f === "default" ? defaultCode(date) : code(date, f), f === "default" ? "timestamp" : FORMAT_NAMES[f].toLowerCase()); },
    }));
    sheets.showSimpleActionSheet({
        key: "QuickChatTimestamp",
        header: { title: `Timestamp: ${preview(date, "F")}`, onClose: hide },
        options: rows,
    });
    return true;
}
