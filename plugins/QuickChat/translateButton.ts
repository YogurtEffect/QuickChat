// Long-press a message -> "Translate": shows the translation right under the original,
// on YOUR screen only (like a message logger). Nothing is edited or sent on Discord.
// Uses Google Translate's free endpoint (same as Dislate): no API key, no Gemini quota.
// Only the one message you tapped is sent to Google, and only when you tap the button.

import { cfg } from "./config";

declare const vendetta: any;
const showToast = (msg: string) => { try { vendetta.ui.toasts.showToast(msg); } catch { } };

const LANG_CODES: Record<string, string> = {
    english: "en", swedish: "sv", spanish: "es", french: "fr", german: "de", italian: "it",
    portuguese: "pt", dutch: "nl", polish: "pl", finnish: "fi", norwegian: "no", danish: "da",
    russian: "ru", ukrainian: "uk", turkish: "tr", arabic: "ar", hindi: "hi", japanese: "ja",
    korean: "ko", chinese: "zh-CN", greek: "el", czech: "cs", hungarian: "hu", romanian: "ro",
    thai: "th", vietnamese: "vi", indonesian: "id", hebrew: "iw", persian: "fa",
};
const targetLang = () => {
    const v = String(cfg("translateMessagesTo") || "English").trim();
    return LANG_CODES[v.toLowerCase()] ?? v;
};

async function googleTranslate(text: string, to: string): Promise<{ text: string; from: string }> {
    const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&dt=t"
        + `&tl=${encodeURIComponent(to)}&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Google Translate returned HTTP ${res.status}`);
    const json: any = await res.json();
    const out = (json?.[0] ?? []).map((p: any) => p?.[0] ?? "").join("").trim();
    if (!out) throw new Error("Google Translate returned nothing");
    return { text: out, from: String(json?.[2] ?? "?") };
}

// message id -> original content, so the translation can be removed again
const originals = new Map<string, string>();

function showContent(message: any, content: string) {
    const ChannelStore = vendetta.metro.findByStoreName("ChannelStore");
    vendetta.metro.common.FluxDispatcher.dispatch({
        type: "MESSAGE_UPDATE",
        message: {
            ...message,
            content,
            guild_id: ChannelStore?.getChannel?.(message.channel_id)?.guild_id,
        },
        log_edit: false,
        otherPluginBypass: true,
    });
}

async function translate(message: any) {
    const original = String(message.content ?? "");
    showToast("Translating...");
    try {
        const r = await googleTranslate(original, targetLang());
        if (r.text.toLowerCase() === original.trim().toLowerCase()) return showToast("Already in your language");
        originals.set(message.id, original);
        const quoted = r.text.split("\n").map(l => "> " + l).join("\n");
        showContent(message, `${original}\n${quoted}\n-# 🌐 translated from ${r.from}`);
    } catch (e: any) {
        showToast("QuickChat: couldn't translate: " + String(e?.message ?? e));
    }
}

function untranslate(message: any) {
    const original = originals.get(message.id);
    if (original == null) return;
    originals.delete(message.id);
    showContent(message, original);
}

// ---------- long-press menu (same approach as QuickCheck, which works on Distra) ----------

const isRow = (x: any) => x?.props && typeof x.props.onPress === "function" && typeof x.props.label === "string";
function findRowList(node: any, depth = 0): any[] | null {
    if (!node || depth > 40 || typeof node !== "object") return null;
    if (Array.isArray(node)) {
        if (node.some(isRow)) return node;
        for (const c of node) { const r = findRowList(c, depth + 1); if (r) return r; }
        return null;
    }
    return findRowList(node.props?.children, depth + 1);
}

// Every list of menu rows (the menu is split into blocks).
function findAllRowLists(node: any, out: any[][] = [], depth = 0): any[][] {
    if (!node || depth > 40 || typeof node !== "object") return out;
    if (Array.isArray(node)) {
        if (node.some(isRow)) out.push(node);
        else for (const c of node) findAllRowLists(c, out, depth + 1);
        return out;
    }
    return findAllRowLists(node.props?.children, out, depth + 1);
}

function iconProps(template: any, names: string[]) {
    let id: any;
    try {
        const getId = vendetta.ui?.assets?.getAssetIDByName;
        for (const n of names) { id = getId?.(n); if (id != null) break; }
    } catch { }
    if (id == null) return {};
    const React = vendetta.metro.common.React;
    for (const [k, v] of Object.entries<any>(template?.props ?? {})) {
        if (!/icon/i.test(k)) continue;
        if (typeof v === "number") return { [k]: id };
        if (v?.props && "source" in v.props) return { [k]: React.cloneElement(v, { source: id }) };
    }
    return {};
}
const TRANSLATE_ICONS = ["LanguageIcon", "ic_locale_24px", "ic_language", "TranslateIcon"];
const AUTOMOD_TYPE = 24;

export function patchTranslateButton(unregisters: (() => void)[]): () => void {
    const sheets: any = vendetta.metro.findByProps("openLazy", "hideActionSheet");
    if (!sheets) throw new Error("menu module not found");
    const { before, after } = vendetta.patcher;
    const React = vendetta.metro.common.React;
    let patched = false;

    return before("openLazy", sheets, (args: any[]) => {
        const [component, key] = args;
        if (key !== "MessageLongPressActionSheet" || patched || !component?.then) return;
        component.then((mod: any) => {
            if (patched || !mod?.default) return;
            patched = true;
            unregisters.push(after("default", mod, (callArgs: any[], res: any) => {
                const message = callArgs?.[0]?.message;
                if (!message?.id || message.type === AUTOMOD_TYPE) return;
                const translated = originals.has(message.id);
                if (!translated && !String(message.content ?? "").trim()) return;

                const rows = findRowList(res);
                if (!rows || rows.some((r: any) => r?.key === "quickchat-translate")) return;
                // Not one of Discord's copy rows: those keep copying whatever onPress they get.
                const candidates = rows.filter(isRow);
                const template = candidates.find((r: any) => !/copy/i.test(r.props.label)) ?? candidates[0];
                if (!template) return;
                const tp = template.props ?? {};
                const idProps = Object.keys(tp).filter(p => /^(id|key|testID|nativeID|accessibilityIdentifier|identifier|actionKey)$/i.test(p)
                    && (typeof tp[p] === "string" || typeof tp[p] === "number"));
                const translateRow = React.cloneElement(template, {
                    ...Object.fromEntries(idProps.map(p => [p, `quickchat-translate-${p}`])),
                    ...iconProps(template, TRANSLATE_ICONS),
                    key: "quickchat-translate",
                    label: translated ? "Remove Translation" : "Translate",
                    onPress: () => {
                        try { sheets.hideActionSheet(); } catch { }
                        if (translated) untranslate(message); else void translate(message);
                    },
                });
                rows.unshift(translateRow);
                // Swap places with Edit Message (on your own messages): Edit goes to the top,
                // Translate takes Edit's old spot, even if that is in another block of the menu.
                for (const list of findAllRowLists(res)) {
                    const i = list.findIndex((r: any) => isRow(r) && /^edit message$/i.test(r.props.label.trim()));
                    if (i < 0) continue;
                    const edit = list[i];
                    list[i] = translateRow;
                    rows[0] = edit;
                    break;
                }
            }));
        });
    });
}
