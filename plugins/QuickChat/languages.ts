// Language names -> Google Translate codes. Full English names, common native names, and the codes themselves.

const NAMES: Record<string, string> = {
    afrikaans: "af", albanian: "sq", amharic: "am", arabic: "ar", armenian: "hy", azerbaijani: "az",
    basque: "eu", belarusian: "be", bengali: "bn", bosnian: "bs", bulgarian: "bg", catalan: "ca",
    cebuano: "ceb", chinese: "zh-CN", "simplified chinese": "zh-CN", "chinese simplified": "zh-CN",
    "traditional chinese": "zh-TW", "chinese traditional": "zh-TW", mandarin: "zh-CN", cantonese: "zh-TW",
    corsican: "co", croatian: "hr", czech: "cs", danish: "da", dutch: "nl", english: "en", esperanto: "eo",
    estonian: "et", filipino: "tl", tagalog: "tl", finnish: "fi", french: "fr", frisian: "fy", galician: "gl",
    georgian: "ka", german: "de", greek: "el", gujarati: "gu", "haitian creole": "ht", hausa: "ha",
    hawaiian: "haw", hebrew: "iw", hindi: "hi", hmong: "hmn", hungarian: "hu", icelandic: "is", igbo: "ig",
    indonesian: "id", irish: "ga", italian: "it", japanese: "ja", javanese: "jw", kannada: "kn", kazakh: "kk",
    khmer: "km", kinyarwanda: "rw", korean: "ko", kurdish: "ku", kyrgyz: "ky", lao: "lo", latin: "la",
    latvian: "lv", lithuanian: "lt", luxembourgish: "lb", macedonian: "mk", malagasy: "mg", malay: "ms",
    malayalam: "ml", maltese: "mt", maori: "mi", marathi: "mr", mongolian: "mn", burmese: "my", myanmar: "my",
    nepali: "ne", norwegian: "no", nyanja: "ny", chichewa: "ny", odia: "or", pashto: "ps", persian: "fa",
    farsi: "fa", polish: "pl", portuguese: "pt", "brazilian portuguese": "pt", punjabi: "pa", romanian: "ro",
    russian: "ru", samoan: "sm", "scots gaelic": "gd", "scottish gaelic": "gd", serbian: "sr", sesotho: "st",
    shona: "sn", sindhi: "sd", sinhala: "si", slovak: "sk", slovenian: "sl", somali: "so", spanish: "es",
    sundanese: "su", swahili: "sw", swedish: "sv", tajik: "tg", tamil: "ta", tatar: "tt", telugu: "te",
    thai: "th", turkish: "tr", turkmen: "tk", ukrainian: "uk", urdu: "ur", uyghur: "ug", uzbek: "uz",
    vietnamese: "vi", welsh: "cy", xhosa: "xh", yiddish: "yi", yoruba: "yo", zulu: "zu",
    // native / other common names
    svenska: "sv", engelska: "en", spanska: "es", tyska: "de", franska: "fr", finska: "fi", norska: "no",
    danska: "da", ryska: "ru", arabiska: "ar", italienska: "it", japanska: "ja", polska: "pl", turkiska: "tr",
    "español": "es", espanol: "es", "français": "fr", francais: "fr", deutsch: "de", italiano: "it",
    "português": "pt", portugues: "pt", nederlands: "nl", polski: "pl", suomi: "fi", norsk: "no", dansk: "da",
    "русский": "ru", "türkçe": "tr", turkce: "tr", "日本語": "ja", "한국어": "ko", "中文": "zh-CN",
};
const CODES = new Set(Object.values(NAMES).map(c => c.toLowerCase()));

// "Spanish", "spanish", "svenska", "es", "zh-tw" -> Google code, or null if unknown.
export function langCode(input: string): string | null {
    const s = input.trim().toLowerCase().replace(/\s+/g, " ");
    if (!s) return null;
    if (NAMES[s]) return NAMES[s];
    if (CODES.has(s)) return [...Object.values(NAMES)].find(c => c.toLowerCase() === s) ?? s;
    return null;
}

export async function googleTranslate(text: string, to: string): Promise<{ text: string; from: string }> {
    const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&dt=t"
        + `&tl=${encodeURIComponent(to)}&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Google Translate returned HTTP ${res.status}`);
    const json: any = await res.json();
    const out = (json?.[0] ?? []).map((p: any) => p?.[0] ?? "").join("").trim();
    if (!out) throw new Error("Google Translate returned nothing");
    return { text: out, from: String(json?.[2] ?? "?") };
}
