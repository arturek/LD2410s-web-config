import {
  automaticallyUpdateThresholdCommandWord,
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
  writeCommonParameterCommandWord,
  writeHoldThresholdParameterCommandWord,
  writeTriggerThresholdParameterCommandWord,
} from "./constants";
import type { LD2410WritePayload } from "./types";
import { printUint8ArrayAsHex } from "$lib/array/printAsHex";
import {Uint8ArrayBuilder} from "$lib/array/Uint8ArrayBuilder"

export const encodePayloadToByteArray = (
  payload: LD2410WritePayload
): Uint8Array => {
  console.log(`Encoding payload: ${JSON.stringify(payload)}`);
  const encodedPayload = encodePayloadToByteArrayInt(payload);
  console.log(`Encoded payload: ${printUint8ArrayAsHex(encodedPayload)}`);
  return encodedPayload;
}

function toUint8(value: number): Uint8Array {
  if (value < 0 || value > 0xff) {
    throw new Error("Value is not a valid byte."); 
  }
  return Uint8Array.of(value);
}

function toUint16(value: number): Uint8Array {
  if (value < 0 || value > 0xffff) {
    throw new Error("Value is not a valid byte."); 
  }
  return new Uint8Array([
    value & 0xff, // Low byte
    (value >> 8) & 0xff, // High byte
  ]);
}

function toUnit32(value: number): Uint8Array {
  if (value < 0 || value > 0xffffffff) {
    throw new Error("Value is not a valid byte."); 
  }
  return new Uint8Array([
    value & 0xff, // Low byte
    (value >> 8) & 0xff,
    (value >> 16) & 0xff,
    (value >> 24) & 0xff, // High byte
  ]);
}

function encodeFullCommand( commandWord: number, payload: number[] | Uint8Array): Uint8Array {
  return new Uint8Array([
    ...configurationPayloadHeader,
    ...toUint16(payload.length + 2), // Length of the payload + command word
    ...toUint16(commandWord),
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
    case "AUTOMATICALLY_UPDATE_THRESHOLD": {
      const builder = new Uint8ArrayBuilder();
      if (payload.triggerFactor) {
        builder.appendUint16(0x02);
      }
      if (payload.retentionFactor) {
        builder.appendUint16(0x01);
      }
      if (payload.scanningTime) {
        builder.appendUint16(0x78);
      }
      return encodeFullCommand(automaticallyUpdateThresholdCommandWord, builder.toUint32Array());
    }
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
    case "WRITE_GENERIC_PARAMETER": {
      const builder = new Uint8ArrayBuilder();
      if (payload.farthestDistanceGate) {
        builder.appendUint16(0x05);
        builder.appendUint32(payload.farthestDistanceGate);
      }
      if(payload.nearestDistanceGate) {
        builder.appendUint16(0x0a);
        builder.appendUint32(payload.nearestDistanceGate);
      }
      if(payload.unattendedDelayTime) {
        builder.appendUint16(0x06);
        builder.appendUint32(payload.unattendedDelayTime);
      }
      if(payload.frequencyOfStatusReporting) {
        builder.appendUint16(0x02);
        builder.appendUint32(payload.frequencyOfStatusReporting);
      }
      if(payload.frequencyOfDistanceReporting) {
        builder.appendUint16(0x0C);
        builder.appendUint32(payload.frequencyOfDistanceReporting);
      }
      if(payload.respondSpeed) {
        builder.appendUint16(0x0B);
        builder.appendUint32(payload.respondSpeed);
      }
      const encodedPayload = builder.toUint32Array();
      // [0x05, 0x00, payload.farthestDistanceGate ?? 5, 0x00, 0x00, 0x00]
      return encodeFullCommand(writeCommonParameterCommandWord, encodedPayload);
    }
    case "WRITE_HOLD_THRESHOLD_PARAMETER": {
      return encodeFullCommand(writeHoldThresholdParameterCommandWord, encodeThresholds(payload.holdThreshold))
    }
    case "WRITE_TRIGGER_THRESHOLD_PARAMETER": {
      return encodeFullCommand(writeTriggerThresholdParameterCommandWord, encodeThresholds(payload.triggerThreshold))
    }
    default:
      throw new Error(`Unknown payload type: ${payload.type}`);
  }
};

function isNumber(value: any): value is number {
  return typeof value === 'number' && value != null;
}

function encodeThresholds(thesholds: (number | undefined)[]) : Uint8Array {
  const builder = new Uint8ArrayBuilder();
  for(let i = 0; i < thesholds.length; i++) {
    const value = thesholds[i];
    if(isNumber(value)) {
      builder.appendUint16(i);
      builder.appendUint32(value);
    }
  }
  return builder.toUint32Array();
} 