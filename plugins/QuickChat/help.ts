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
        ["/timestamp time:", "menu with every format; tap to copy (time:help = cheat sheet)"],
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
