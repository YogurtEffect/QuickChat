/*
 * QuickChat - Gemini helper for /ask, /style, /fix and /emojify (Equicord main process)
 * Runs in the main process so the request is not blocked by Discord's page rules.
 */

import { IpcMainInvokeEvent } from "electron";

type Result = { ok: boolean; text: string; searched: boolean; };

async function callGemini(apiKey: string, model: string, system: string, prompt: string, search: boolean) {
    const body: any = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
    if (system.trim()) body.systemInstruction = { parts: [{ text: system }] };
    if (search) body.tools = [{ google_search: {} }];

    const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
            body: JSON.stringify(body)
        }
    );
    const raw = await res.text();
    let json: any = null;
    try { json = JSON.parse(raw); } catch { }
    return { res, raw, json };
}

export async function askGemini(
    _: IpcMainInvokeEvent,
    apiKey: string,
    model: string,
    systemPrompt: string,
    prompt: string,
    useSearch: boolean
): Promise<Result> {
    try {
        let searched = useSearch;
        let { res, raw, json } = await callGemini(apiKey, model, systemPrompt, prompt, useSearch);

        // Google Search may not be available on the free tier: retry without it
        if (!res.ok && useSearch && res.status !== 401 && res.status !== 403 && res.status !== 404) {
            searched = false;
            ({ res, raw, json } = await callGemini(apiKey, model, systemPrompt, prompt, false));
        }

        if (res.status === 429) {
            return { ok: false, searched, text: "Free daily limit reached. Try again later (limits reset daily)." };
        }
        if (!res.ok) {
            const msg = json?.error?.message ?? raw.slice(0, 300);
            return { ok: false, searched, text: `Gemini error (HTTP ${res.status}): ${msg}` };
        }

        const parts: any[] = json?.candidates?.[0]?.content?.parts ?? [];
        const text = parts.map(p => p?.text ?? "").join("").trim();
        if (!text) {
            const reason = json?.promptFeedback?.blockReason ?? json?.candidates?.[0]?.finishReason;
            return { ok: false, searched, text: `Gemini returned no answer${reason ? ` (${reason})` : ""}.` };
        }
        searched = searched && !!json?.candidates?.[0]?.groundingMetadata;
        return { ok: true, searched, text };
    } catch (e) {
        return { ok: false, searched: false, text: `Could not reach Gemini: ${String(e)}` };
    }
}
