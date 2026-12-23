import { cfg } from "./config";
import { HELP_SECTIONS } from "./help";

declare const vendetta: any;

// No `@vendetta/storage` import (useProxy): importing it makes Distra fail
// with "Failed to start" (TypeError in createFileBackend). The page re-renders
// itself after each change instead, like the Moyai plugin does.
// React/ReactNative/storage are read straight from `vendetta` while the page
// renders (like the Commands plugin): through the bundler's import wrapper,
// React.createElement was undefined in Distra.

export default function Settings() {
    const { React, ReactNative } = vendetta.metro.common;
    const storage = vendetta.plugin.storage;
    const { View, Text, TextInput, Switch, ScrollView } = ReactNative;
    // If the page is ever called outside React rendering, hooks throw;
    // fall back to no re-render instead of crashing the plugin.
    let rerender: () => void = () => { };
    try { rerender = React.useReducer((n: number) => ~n, 0)[1] as any; } catch { }
    const set = (k: string, v: any) => { storage[k] = v; rerender(); };

    const input = {
        color: "#fff", borderWidth: 1, borderColor: "#555", borderRadius: 8,
        padding: 10, marginBottom: 16,
    } as const;

    const toggle = (k: string, label: string, hint: string) => (
        <View key={k} style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
            <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={{ color: "#fff", fontSize: 16 }}>{label}</Text>
                <Text style={{ color: "#aaa", fontSize: 12 }}>{hint}</Text>
            </View>
            <Switch value={!!cfg(k)} onValueChange={(v: boolean) => set(k, v)} />
        </View>
    );

    return (
        <ScrollView style={{ flex: 1, padding: 16 }}>
            <Text style={{ color: "#fff", fontSize: 18, fontWeight: "bold", marginBottom: 8 }}>Commands</Text>
            {HELP_SECTIONS.map(([title, items]) => (
                <View key={title} style={{ marginBottom: 10 }}>
                    <Text style={{ color: "#fff", fontSize: 14, fontWeight: "bold" }}>{title}</Text>
                    {items.map(([what, desc]) => (
                        <Text key={what} style={{ color: "#aaa", fontSize: 13 }}>
                            <Text style={{ color: "#ddd", fontFamily: "monospace" }}>{what}</Text>  {desc}
                        </Text>
                    ))}
                </View>
            ))}
            <View style={{ height: 1, backgroundColor: "#444", marginVertical: 12 }} />

            <Text style={{ color: "#fff", fontSize: 18, fontWeight: "bold", marginBottom: 8 }}>Settings</Text>
            <Text style={{ color: "#fff", fontSize: 16 }}>Gemini API key</Text>
            <Text style={{ color: "#aaa", fontSize: 12, marginBottom: 6 }}>
                Free at aistudio.google.com. Stored only on this device.
            </Text>
            <TextInput
                style={input}
                value={cfg("apiKey")}
                onChangeText={(v: string) => set("apiKey", v)}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="AIza..."
                placeholderTextColor="#777"
            />

            <Text style={{ color: "#fff", fontSize: 16 }}>Model</Text>
            <TextInput
                style={input}
                value={cfg("model")}
                onChangeText={(v: string) => set("model", v)}
                autoCapitalize="none"
                autoCorrect={false}
                placeholderTextColor="#777"
            />

            <Text style={{ color: "#fff", fontSize: 16 }}>Translate messages into</Text>
            <Text style={{ color: "#aaa", fontSize: 12, marginBottom: 6 }}>
                For the long-press Translate button (e.g. English, Swedish).
            </Text>
            <TextInput
                style={input}
                value={cfg("translateMessagesTo")}
                onChangeText={(v: string) => set("translateMessagesTo", v)}
                autoCorrect={false}
                placeholder="English"
                placeholderTextColor="#777"
            />

            {toggle("convertTimes", "Convert {…} shortcuts in messages", "{1/1 4pm} timestamps, {p:welcome} phrases, {spanish:hello} translations, when you send")}
            {toggle("autoSend", "Send automatically", "Send the result to the chat right away. Off: only you see it first")}
            {toggle("shortAnswers", "Short answers", "Ask for brief, chat-friendly replies")}
            {toggle("autoCopy", "Auto-copy answer", "When not sending automatically, copy the answer")}
            {toggle("googleSearch", "Google Search", "May not be in the free tier; falls back automatically")}
        </ScrollView>
    );
}
