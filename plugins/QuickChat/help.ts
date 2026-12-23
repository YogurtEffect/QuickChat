// One list of everything QuickChat does, shown by /quickchat and at the top of the settings page.
// Keep it in sync with the README when adding features.

export const HELP_SECTIONS: [string, [string, string][]][] = [
    ["AI (needs your Gemini key)", [
        ["/ask prompt:", "ask Gemini anything (short answers by default)"],
        ["/fix text:", "fix spelling and grammar"],
        ["/style style: text:", "rewrite in a style (funny, polite, pirate, ...)"],
        ["/emojify text:", "add fitting emojis"],
        ["/translate text: to:", "translate your message (e.g. to:spanish)"],
    ]],
    ["Translate", [
        ["Long-press a message → Translate", "shows the translation under it, only on your screen"],
    ]],
    ["Timestamps", [
        ["{1/1 4pm} in a message", "becomes date + time + countdown when you send"],
        ["{friday 8pm R}", "just one format: t T d D f F R"],
        ["Formats", "t 16:00 · T 16:00:00 · d 01/01 · D 1 January · f date+time · F with weekday · R in 5 hours"],
        ["Times", "4pm · 16:30 · noon · tonight · tomorrow 18:00 · friday 8pm · 1/1 4pm · in 2h 30m"],
    ]],
    ["Shortcuts in messages", [
        ["{p:welcome}", "puts your saved phrase in the message"],
        ["{spanish:see you}", "translates that part before sending (full language name)"],
    ]],
    ["Saved phrases", [
        ["/savephrase name: text:", "save a message (\\n = new line)"],
        ["/phrase name:", "send it"],
        ["/phrases", "list them"],
        ["/deletephrase name:", "delete one"],
    ]],
    ["Help", [
        ["/quickchat", "show this list"],
    ]],
];

export const HELP_MARKDOWN = ["**QuickChat commands**", ...HELP_SECTIONS.flatMap(([title, items]) => [
    "", `**${title}**`, ...items.map(([what, desc]) => `• \`${what}\` ${desc}`),
]), "", "-# AI results are sent to the chat; turn off Send automatically in settings to see them first."].join("\n");
