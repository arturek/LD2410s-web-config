import { everyEqual } from "$lib/array/everyEqual";
import {
  configurationPayloadTrailer,
} from "$lib/ld2410/constants";

type ReadResult =
  | { value: Uint8Array; done: false }
  | { value: undefined; done: true };

interface ReadEvent {
  type: "READ";
  payload: Uint8Array;
}

interface WriteEvent {
  type: "WRITE";
  payload: Uint8Array;
}

interface ConnectEvent {
  type: "CONNECT";
}

interface SubscribedEvent {
  type: "SUBSCRIBED";
}

interface DisconnectEvent {
  type: "DISCONNECT";
}

export type SerialEvent =
  | ReadEvent
  | WriteEvent
  | ConnectEvent
  | DisconnectEvent
  | SubscribedEvent;

type SubscribeCallback = (value: SerialEvent) => void;

interface Store {
  subscribe: (subscription: SubscribeCallback) => () => void;
}

export type SerialStore = Store & {
  connect: () => Promise<void>;
  disconnect: () => void;
  write: (payload: Uint8Array) => void;
};

export const createSerialReadStore = (
  port: SerialPort,
  baudRate: number
): SerialStore => {
  let stopping = false;
  const subs: SubscribeCallback[] = [];
  const writeQueue: Uint8Array[] = [];

  const broadcastEvent = (e: SerialEvent) => subs.forEach((cb) => cb(e));

  const write = async (payload: Uint8Array) => {
    writeQueue.push(payload);
  };

  const portReadableGetReader = () : ReadableStreamDefaultReader => {
    try {
      return port.readable.getReader();
    } catch (error) {
      console.error("Error getting reader from port.readable:", error);
      throw error;
    }
  }

  const writeForever = async () => {
    while (!stopping && port.writable != null) {
      const writer = port.writable.getWriter();
      try {
        while (!stopping && writeQueue.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
          const payload = writeQueue.shift()!;
          writer.write(payload);
          broadcastEvent({ type: "WRITE", payload });
        }
      } finally {
        writer.releaseLock();
      }
      await new Promise((x) => setTimeout(x, 100));
    }
  };

  let restartAttempts = 20;

  const readForever = async () => {
    while (!stopping && port.readable != null) {
      const reader = portReadableGetReader();
      const inputBytes: number[] = [];
      try {
        while (!stopping) {
          const result: ReadResult = await reader.read();
          const { done, value } = result;

          if (done) {
            break;
          }

          broadcastEvent({
            type: "READ",
            payload: new Uint8Array(value),
          });

          // value.forEach((v) => {
          //   inputBytes.push(v);
          //   if (
          //     everyEqual(inputBytes.slice(-4), radarDataOutputPayloadTrailer) ||
          //     everyEqual(inputBytes.slice(-4), configurationPayloadTrailer) ||
          //     inputBytes.slice(-1)
          //   ) {
          //     const payload = new Uint8Array(inputBytes);
          //     broadcastEvent({
          //       eventType: "READ",
          //       payload,
          //     });
          //     inputBytes = [];
          //   }
          // });
        }

      } catch (error) {
        console.error("Error reading from port:", error);
        if (restartAttempts > 0) {
          restartAttempts--;
          console.warn("Attempting again");
        } else {
          throw error;
        }
        // broadcastEvent({
        //   type: "DISCONNECT",
        // });
      } finally {
        reader.releaseLock();
      }
    }

    await port?.close();
    stopping = false;
    broadcastEvent({
      type: "DISCONNECT",
    });
  };

  const connect = async () => {
    await port.open({ baudRate, parity: "none", stopBits: 1 });
    readForever();
    writeForever();
    broadcastEvent({
      type: "CONNECT",
    });
  };

  const disconnect = async () => {
    stopping = true;
  };

  const subscribe = (cb: SubscribeCallback) => {
    subs.push(cb);
    cb({
      type: "SUBSCRIBED",
    });

    return () => {
      const index = subs.findIndex((fn) => fn === cb);
      subs.splice(index, 1);
    };
  };

  return { connect, write, disconnect, subscribe };
};
