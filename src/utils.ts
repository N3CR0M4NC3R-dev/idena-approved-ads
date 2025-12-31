
import { hexToUint8Array } from "idena-sdk-js-lite";

export function hex2str(hex: string) {
    return new TextDecoder().decode(hexToUint8Array(hex));
}

export function hexToObject(hex: string) {
    try {
        return JSON.parse(hex2str(hex));
    } catch {
        return {};
    }
}
