import { React, ReactNative } from "@vendetta/metro/common";
import { storage } from "@vendetta/plugin";
import { useProxy } from "@vendetta/storage";
import { cfg } from "./config";

const { View, Text, TextInput, Switch, ScrollView } = ReactNative;

function Toggle({ label, hint, k }: { label: string; hint: string; k: string }) {
    return (
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
            <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={{ color: "#fff", fontSize: 16 }}>{label}</Text>
                <Text style={{ color: "#aaa", fontSize: 12 }}>{hint}</Text>
            </View>
            <Switch value={!!cfg(k)} onValueChange={(v: boolean) => { storage[k] = v; }} />
        </View>
    );
}

export default function Settings() {
    useProxy(storage);
    const input = {
        color: "#fff", borderWidth: 1, borderColor: "#555", borderRadius: 8,
        padding: 10, marginBottom: 16,
    } as const;

    return (
        <ScrollView style={{ flex: 1, padding: 16 }}>
            <Text style={{ color: "#fff", fontSize: 16 }}>Gemini API key</Text>
            <Text style={{ color: "#aaa", fontSize: 12, marginBottom: 6 }}>
                Free at aistudio.google.com. Stored only on this device.
            </Text>
            <TextInput
                style={input}
                value={cfg("apiKey")}
                onChangeText={(v: string) => { storage.apiKey = v; }}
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
                onChangeText={(v: string) => { storage.model = v; }}
                autoCapitalize="none"
                autoCorrect={false}
                placeholderTextColor="#777"
            />

            <Toggle k="shortAnswers" label="Short answers" hint="Ask for brief, chat-friendly replies" />
            <Toggle k="autoCopy" label="Auto-copy answer" hint="Copy the answer to your clipboard" />
            <Toggle k="googleSearch" label="Google Search" hint="May not be in the free tier; falls back automatically" />
        </ScrollView>
    );
}
