// Makes /ask answers read like a normal message someone typed, not an AI reply.
// The PC plugin has a copy of this in pc/quickChat/index.ts: keep them the same.

export const askPrompt = (short: boolean) =>
    "Write your answer as a normal message the user will send in a Discord chat, as if they're typing it themselves. " +
    "Sound like a real person texting a friend, not an assistant: plain everyday words, contractions, relaxed tone. " +
    "Answer straight away. No greetings, no sign-offs, no \"Great question\", no \"Sure!\", no \"I hope this helps\", " +
    "no offering more help, and never mention being an AI, a model or an assistant. " +
    "No markdown: no bold, italics, headings, bullet points, numbered lists or tables (code blocks only if the question is about code). " +
    "No em dashes or en dashes; use commas or a new sentence. No citations, sources or links unless asked. " +
    "Don't over-explain or add disclaimers. " +
    (short
        ? "Keep it short: usually one or two sentences, like a quick chat reply."
        : "It can be longer if the question really needs it, but keep it conversational, in short plain paragraphs.");

// Safety net for things the model still slips in.
export function humanize(text: string): string {
    let t = text.trim();
    t = t.replace(/^(sure|of course|great question|good question|certainly|absolutely)[!,.]?\s+/i, "");
    t = t.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/__([^_]+)__/g, "$1");   // bold
    t = t.replace(/^#{1,6}\s+/gm, "");                                       // headings
    t = t.replace(/^\s*[*•]\s+/gm, "- ");                                     // fancy bullets
    t = t.replace(/\s*\[\d+(?:,\s*\d+)*\]/g, "");                             // [1] citations
    t = t.replace(/\s*[—–]\s*/g, ", ");                                      // em/en dashes
    t = t.replace(/\s*(i hope (this|that) helps|let me know if you (have|need) .*)[.!]?\s*$/i, "");
    t = t.replace(/^"(.*)"$/s, "$1");                                         // wrapped in quotes
    return t.trim();
}
