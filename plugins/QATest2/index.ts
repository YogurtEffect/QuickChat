// + registers a simple /asktest command
import { registerCommand } from "@vendetta/commands";
let un: undefined | (() => void);
export const onLoad = () => {
    un = registerCommand({
        name: "asktest", displayName: "asktest",
        description: "test", displayDescription: "test",
        options: [], applicationId: "-1", inputType: 1, type: 1,
        execute: () => ({ type: 4, data: { content: "asktest works", flags: 64 } }),
    });
};
export const onUnload = () => un?.();
