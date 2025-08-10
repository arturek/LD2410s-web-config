import type { LD2410ReadPayload, LD2410WritePayload } from "$lib/ld2410/types";
import type { SerialStore, SerialEvent } from "$lib/stores/serialRead";
import { decodeByteArrayToData } from "$lib/ld2410/decode";
import { encodePayloadToByteArray } from "$lib/ld2410/encode";
import { LEDataView } from "$lib/array/leDataView";
import { slide } from "svelte/transition";

type LD2410sEventWithPayload = LD2410ReadPayload & {
    rawPayload?: Uint8Array;
};

type LD2410sEvent =
    | SerialEvent
    | LD2410sEventWithPayload;

type ld2410sSubscribeCallback = (value: LD2410sEvent) => void;

interface LD2410sStream {
    subscribe: (subscription: ld2410sSubscribeCallback) => () => void;
}

export type LD2410sSerialStore = LD2410sStream & {
  connect: () => Promise<void>;
  disconnect: () => void;
  write: (payload: Uint8Array) => void;
  writeCommand: (payload?: LD2410WritePayload) => Promise<void>;
};

const appendUint8Array = (target: Uint8Array, source: Uint8Array): Uint8Array => {
    if (target.length === 0) {
        return source;
    }

    const newArray = new Uint8Array(target.length + source.length);
    newArray.set(target);
    newArray.set(source, target.length);
    return newArray;
};

export const createLd2410sReadStore = (
    serialStore: SerialStore,
): LD2410sSerialStore => {
    const subs: ld2410sSubscribeCallback[] = [];
    let invalidBytes : Uint8Array[] = [];
    let rawPayload = appendUint8Array(new Uint8Array(0), new Uint8Array(0));
    const commandModeEntered: number | undefined = undefined;

    const broadcastEvent = (e: LD2410sEvent) => subs.forEach((cb) => cb(e));

    serialStore.subscribe((event) => {
        broadcastEvent(event);
        switch (event.type) {
            case "READ":
                rawPayload = appendUint8Array(rawPayload, event.payload);
                let start = 0;

                while (start < rawPayload.length) {
                    const payload : LD2410sEventWithPayload | undefined = decodeByteArrayToData(rawPayload.slice(start));

                    // const payload : LD2410sEventWithPayload | undefined = decodeByteArrayToData(new LEDataView(rawPayload));
                    if (payload && payload.type === "INVALID") {
                        if(start + payload.length < rawPayload.length) {
                            start += payload.length;
                            continue;
                        } else {
                            broadcastEvent({
                                type: "INVALID",
                                length: start + payload.length,
                                rawPayload: rawPayload.slice(start + payload.length),
                            });
                            rawPayload = rawPayload.slice(start + payload.length);
                        }
                    }

                    if (payload === undefined) {
                        /// Not enough data yet, wait for more
                        break;
                    }

                    payload.rawPayload = rawPayload.slice(0, payload.length);
                    broadcastEvent(payload);
                    rawPayload = rawPayload.slice(payload.length);
                };
                break;
            case "DISCONNECT":
                if (rawPayload.length > 0) {
                    // If we have a remaining payload, broadcast it as an incomplete read
                    broadcastEvent({
                        type: "UNKNOWN_COMMAND",
                        length: rawPayload.length,
                    });
                    rawPayload = new Uint8Array(0);
                }
                break;
        };
    });

    const subscribe = (cb: ld2410sSubscribeCallback): (() => void) => {
        subs.push(cb);
        cb({
            type: "SUBSCRIBED",
        });

        return () => {
            const index = subs.indexOf(cb);
            if (index !== -1) {
                subs.splice(index, 1);
            }
        }
    }

    const waitForMessage = async (type: LD2410ReadPayload['type'], timeoutMs: number): Promise<LD2410sEventWithPayload | undefined> => {
        return new Promise<LD2410sEventWithPayload | undefined>((resolve, reject) => {
            let timeout: number;
            let unsubscribeCallback: () => void = () => {};
            timeout = setTimeout(() => {
                unsubscribeCallback();
                resolve(undefined);
            }, timeoutMs);
            unsubscribeCallback = subscribe((event) => {
                if (event.type == type) {
                    clearTimeout(timeout);
                    unsubscribeCallback();
                    resolve(event);
                }
            });
        });
    }

    function delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    const writeCommand = async (payload?: LD2410WritePayload) => {
        serialStore.write(encodePayloadToByteArray({type: "ENABLE_CONFIGURATION_COMMAND"}));
        await waitForMessage("ENABLE_CONFIGURATION_COMMAND_ACK", 100);
        if (payload) {
            serialStore.write(encodePayloadToByteArray(payload));
            const ack = await waitForMessage(`${payload.type}_ACK`, 100);
        } else {
            await delay(100);
        }
        serialStore.write(encodePayloadToByteArray({type: "END_CONFIGURATION_COMMAND"}));
        await waitForMessage("END_CONFIGURATION_COMMAND_ACK", 100);
    }

    return {
        subscribe,
        connect: serialStore.connect,
        disconnect: serialStore.disconnect,
        write: serialStore.write,
        writeCommand,
    };
};

