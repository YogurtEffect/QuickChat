// Empty plugin + reads storage inside onLoad (no writes)
import { storage } from "@vendetta/plugin";
export const onLoad = () => { void storage.apiKey; };
export const onUnload = () => {};
