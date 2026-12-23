// Discord timestamps on phone:
//   {1/1 4pm}  in a message you send   ->  <t:..:d> <t:..:t> (<t:..:R>)  (date + time + countdown)
//   {1/1 4pm R}                         ->  just that format (t T d D f F R)
// Dates are EU style: day/month. Times use the phone's own timezone; Discord then shows
// the time in each reader's own timezone and language.

import { cfg } from "./config";

declare const vendetta: any;

export const FORMATS = ["t", "T", "d", "D", "f", "F", "R"] as const;
type Format = typeof FORMATS[number];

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
