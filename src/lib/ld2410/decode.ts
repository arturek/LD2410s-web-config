import {
  everyEqual,
  checkPrefixRelationship,
  PrefixRelationship,
} from "$lib/array/everyEqual";
import {
  configurationPayloadHeader,
  configurationPayloadTrailer,
  enableConfigurationCommandWord,
  endConfigurationCommandWord,
  minimalDataFrameHead,
  minimalDataFrameEnd,
  standardDataFrameHeader,
  standardDataFrameTrailer,
  readFirmwareVersionCommandWord,
  infraFrameLength,
  readSerialNumberCommandWord,
  readCommonParameterCommandWord,
  readTriggerThresholdParameterCommandWord,
  readHoldThresholdParameterCommandWord,
  standardDataType,
  automaticThresholdDataType,
  swtichOutputModeCommandWord,
  automaticallyUpdateThresholdCommandWord
} from "./constants";
import type { LD2410ReadPayload } from "./types";

function getUint16(data: Uint8Array, index: number): number {
  // Ensure there are at least two bytes available from the given index
  if (index + 1 >= data.length || index < 0) {
    throw new Error("Index out of bounds for a 2-byte read.");
  }

  // Little-endian means the least significant byte comes first.
  // So, data[index] is the low byte and data[index + 1] is the high byte.
  return (data[index + 1] << 8) | data[index];
}

function getUint32(data: Uint8Array, index: number): number {
  // Ensure there are at least four bytes available from the given index
  if (index + 3 >= data.length || index < 0) {
    throw new Error("Index out of bounds for a 4-byte read.");
  }

  // Little-endian means the least significant byte comes first.
  return (
    (data[index + 3] << 24) |
    (data[index + 2] << 16) |
    (data[index + 1] << 8) |
    data[index]
  );
}

const gates = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;
export const decodeByteArrayToData = (vals: Uint8Array): LD2410ReadPayload | undefined => {
  if (vals[0] == minimalDataFrameHead) {
    if (vals.length < 5) {
      return undefined;
    }
    if (vals[4] !== minimalDataFrameEnd) {
      return {
        type: "INVALID",
        length: 1,
      }
    }
    return {
      type: "MINIMAL_DATA_FRAME",
      targetState: vals[1],
      targetDetected: vals[1] >= 2,
      objectDistanceCm: getUint16(vals, 2),
      length: 5,
    };
  }

  let standardDataFrameStart = checkPrefixRelationship(
    standardDataFrameHeader, vals);
  switch (standardDataFrameStart) {
    case PrefixRelationship.PrefixFound:
      if (vals.length < standardDataFrameHeader.length + standardDataFrameTrailer.length + 4) {
        return undefined;
      }
      if (vals[6] !== 0x01) {
        return {
          type: "INVALID",
          length: standardDataFrameHeader.length,
        };
      }
      const msgTotalLength =
        standardDataFrameHeader.length
        + 2 // for the intra-frame length field
        + getUint16(vals, 4)
        + standardDataFrameTrailer.length;
      if (vals.length < msgTotalLength) {
        return undefined;
      }
      if (!everyEqual(vals.slice(msgTotalLength - standardDataFrameTrailer.length, msgTotalLength), standardDataFrameTrailer)) {
        return {
          type: "INVALID",
          length: standardDataFrameHeader.length,
        };
      }

      var gates = [];
      for (let i = 0; i < 16; i++) {
        gates.push(getUint32(vals, 12 + i * 4));
      }

      return {
        type: "STANDARD_DATA_FRAME",
        targetState: vals[7],
        targetDetected: vals[7] >= 2,
        objectDistanceCm: getUint16(vals, 8),
        energyValuesForGates: gates,
        length: msgTotalLength,
      };
      break;
    case PrefixRelationship.PartialPrefix:
      return undefined;
  }

  let isConfigurationPayload = checkPrefixRelationship(
    configurationPayloadHeader, vals);
  switch (isConfigurationPayload) {
    case PrefixRelationship.PrefixFound:
      if (vals.length < configurationPayloadHeader.length + 4) {
        return undefined;
      }

      // Check if the response uses a command word (2 bytes, with the second byte being 1) or data type (1 byte)
      const hasCommandWord =
        vals[6] !== standardDataType &&
        vals[6] !== automaticThresholdDataType;

      if (hasCommandWord && vals[7] !== 1) {
        return {
          type: "INVALID",
          length: configurationPayloadHeader.length,
        };
      }

      const msgTotalLength =
        configurationPayloadHeader.length
        + 2 // for the intra-frame length field
        + getUint16(vals, 4)
        + configurationPayloadTrailer.length;
      if (vals.length < msgTotalLength) {
        return undefined;
      }
      if (!everyEqual(vals.slice(msgTotalLength - configurationPayloadTrailer.length, msgTotalLength), configurationPayloadTrailer)) {
        return {
          type: "INVALID",
          length: configurationPayloadHeader.length,
        };
      }

      switch (vals[6]) {
        case automaticThresholdDataType:
          return {
            type: "AUTOMATIC_THRESHOLD_DATA_FRAME",
            thresholdGenerationProgress: getUint16(vals, 7),
            length: msgTotalLength,
          };
        case readFirmwareVersionCommandWord:
          return {
            type: "READ_FIRMWARE_VERSION_ACK",
            majorVersion: getUint16(vals, 8).toString(),
            minorVersion: getUint16(vals, 10).toString(),
            patchVersion: getUint16(vals, 12).toString(),
            length: msgTotalLength,
          };
      };

      const succeeded = getUint16(vals, 8) === 0;
      if (!succeeded) {
        const cmd = vals[6];
        const type = cmd == swtichOutputModeCommandWord ? "SWITCH_OUTPUT_MODE_ACK" :
          cmd == enableConfigurationCommandWord ? "ENABLE_CONFIGURATION_COMMAND_ACK" :
          cmd == endConfigurationCommandWord ? "END_CONFIGURATION_COMMAND_ACK" :
          cmd == readSerialNumberCommandWord ? "READ_SERIAL_NUMBER_ACK" :
          cmd == readCommonParameterCommandWord ? "READ_COMMON_PARAMETER_ACK" :
          cmd == readTriggerThresholdParameterCommandWord ? "READ_TRIGGER_THRESHOLD_PARAMETER_ACK" :
          cmd == readHoldThresholdParameterCommandWord ? "READ_HOLD_THRESHOLD_PARAMETER_ACK" :
          "UNKNOWN_COMMAND";
        if (type === "UNKNOWN_COMMAND") {
          return {
            type,
            length: msgTotalLength,
          };
        }
        return {
          type,
          status: "FAILURE",
          length: msgTotalLength,
        }
      }

      switch (vals[6]) {
        case swtichOutputModeCommandWord:
          return {
            type: "SWITCH_OUTPUT_MODE_ACK",
            status: "SUCCESS",
            length: msgTotalLength,
          };
        case enableConfigurationCommandWord:
          return {
            type: "ENABLE_CONFIGURATION_COMMAND_ACK",
            status: "SUCCESS",
            protocolVersion: getUint16(vals, 10),
            bufferSize: getUint16(vals, 12),
            length: msgTotalLength,
          };
        case endConfigurationCommandWord:
          return {
            type: "END_CONFIGURATION_COMMAND_ACK",
            status: "SUCCESS",
            length: msgTotalLength,
          };
        case readSerialNumberCommandWord:
          const serialNumberLength = getUint16(vals, 10);
          return {
            type: "READ_SERIAL_NUMBER_ACK",
            status: "SUCCESS",
            serialNumber: Array.from(vals.slice(12, 12 + serialNumberLength)).map((x) => x.toString(16)).join(":"),
            length: msgTotalLength,
          };
        case readCommonParameterCommandWord:
          return {
            type: "READ_COMMON_PARAMETER_ACK",
            status: "SUCCESS",
            farthestDistanceGate: getUint16(vals, 10),
            nearestDistanceGate: getUint16(vals, 14),
            unattendedDelayTime: getUint16(vals, 18),
            frequencyOfStatusReporting: getUint16(vals, 22),
            frequencyOfDistanceReporting: getUint16(vals, 26),
            respondSpeed: getUint16(vals, 30),
            length: msgTotalLength,
          };
        case readTriggerThresholdParameterCommandWord:
          const triggerThreshold: number[] = [];
          for (let i = 0; i < 16; i++) {
            triggerThreshold.push(getUint16(vals, 8 + i * 2));
          }
          return {
            type: "READ_TRIGGER_THRESHOLD_PARAMETER_ACK",
            status: "SUCCESS",
            triggerThreshold: triggerThreshold,
            length: msgTotalLength,
          };
        case readHoldThresholdParameterCommandWord:
          const holdThreshold: number[] = [];
          for (let i = 0; i < 16; i++) {
            holdThreshold.push(getUint16(vals, 10 + i * 2));
          }
        return {
            type: "READ_HOLD_THRESHOLD_PARAMETER_ACK",
            status: "SUCCESS",
            holdThreshold: holdThreshold,
            length: msgTotalLength,
          };
        default:
          return {
            type: "UNKNOWN_COMMAND",
            length: msgTotalLength,
          };
      }
      break;
    case PrefixRelationship.PartialPrefix:
      return undefined;
    case PrefixRelationship.NotAPrefix:
      return {
        type: "INVALID",
        length: 1,
      }
  }
};
