import {
  configurationPayloadHeader,
  configurationPayloadTrailer,
  enableConfigurationCommandWord,
  endConfigurationCommandWord,
  readCommonParameterCommandWord,
  readFirmwareVersionCommandWord,
  readHoldThresholdParameterCommandWord,
  readSerialNumberCommandWord,
  readTriggerThresholdParameterCommandWord,
  swtichOutputModeCommandWord,
} from "./constants";
import type { LD2410WritePayload } from "./types";
import { printUint8ArrayAsHex } from "$lib/array/printAsHex";

export const encodePayloadToByteArray = (
  payload: LD2410WritePayload
): Uint8Array => {
  console.log(`Encoding payload: ${JSON.stringify(payload)}`);
  var encodedPayload = encodePayloadToByteArrayInt(payload);
  console.log(`Encoded payload: ${printUint8ArrayAsHex(encodedPayload)}`);
  return encodedPayload;
}

function encodeWordToByteArray(word: number): Uint8Array {
  return new Uint8Array([
    word & 0xff, // Low byte
    (word >> 8) & 0xff, // High byte
  ]);
}

function encodeFullCommand( commandWord: number, payload: number[]): Uint8Array {
  return new Uint8Array([
    ...configurationPayloadHeader,
    ...encodeWordToByteArray(payload.length + 2), // Length of the payload + command word
    ...encodeWordToByteArray(commandWord),
    ...payload,
    ...configurationPayloadTrailer,
  ]);
}

function encodePayloadToByteArrayInt(payload: LD2410WritePayload): Uint8Array {
  switch (payload.type) {
    case "SWITCH_OUTPUT_MODE":
      return encodeFullCommand(swtichOutputModeCommandWord, [0x00, 0x00, payload.standardOutputMode ? 0x01 : 0x00, 0x00, 0x00, 0x00]);
    case "ENABLE_CONFIGURATION_COMMAND":
      return encodeFullCommand(enableConfigurationCommandWord, [0x01, 0x00]);
    case "END_CONFIGURATION_COMMAND":
      return encodeFullCommand(endConfigurationCommandWord, []);
    case "READ_FIRMWARE_VERSION":
      return encodeFullCommand(readFirmwareVersionCommandWord, []);
    case "READ_SERIAL_NUMBER":
      return encodeFullCommand(readSerialNumberCommandWord, []);
    case "READ_COMMON_PARAMETER":
      return encodeFullCommand(readCommonParameterCommandWord, [0x05, 0x00, 0x0a, 0x00, 0x06, 0x00, 0x02, 0x00, 0x0c, 0x00, 0x0b, 0x00]);
    case "READ_TRIGGER_THRESHOLD_PARAMETER":
      return encodeFullCommand(readTriggerThresholdParameterCommandWord,
        [0x00, 0x00, 0x01, 0x00, 0x02, 0x00, 0x03, 0x00, 0x04, 0x00, 0x05, 0x00, 0x06, 0x00, 0x07, 0x00, 0x08, 0x00, 0x09, 0x00,
          0x0a, 0x00, 0x0b, 0x00, 0x0c, 0x00, 0x0d, 0x00, 0x0e, 0x00, 0x0f, 0x00]);
    case "READ_HOLD_THRESHOLD_PARAMETER":
      return encodeFullCommand(readHoldThresholdParameterCommandWord,
        [0x00, 0x00, 0x01, 0x00, 0x02, 0x00, 0x03, 0x00, 0x04, 0x00, 0x05, 0x00, 0x06, 0x00, 0x07, 0x00, 0x08, 0x00, 0x09, 0x00,
          0x0a, 0x00, 0x0b, 0x00, 0x0c, 0x00, 0x0d, 0x00, 0x0e, 0x00, 0x0f, 0x00]);
        // new Uint8Array([...Array.from({ length: 16 }, (_, i) => encodeWordToByteArray(i))].flatMap(a => Array.from(a))));
    default:
      throw new Error(`Unknown payload type: ${payload.type}`);
  }
};
