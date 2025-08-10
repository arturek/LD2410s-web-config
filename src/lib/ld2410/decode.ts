import {
  everyEqual,
  checkPrefixRelationship,
  PrefixRelationship,
} from "$lib/array/everyEqual";
import {
  LEDataView
} from "$lib/array/leDataView";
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
  readSerialNumberCommandWord,
  readCommonParameterCommandWord,
  readTriggerThresholdParameterCommandWord,
  readHoldThresholdParameterCommandWord,
  standardDataType,
  automaticThresholdDataType,
  swtichOutputModeCommandWord,
  writeCommonParameterCommandWord,
  automaticallyUpdateThresholdCommandWord
} from "./constants";
import type { LD2410ReadPayload } from "./types";

export const decodeByteArrayToData = (vals: Uint8Array): LD2410ReadPayload | undefined => {
    // const dv = vals;
    const dv = new LEDataView(vals) 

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
      objectDistanceCm: dv.getUint16(2),
      length: 5,
    };
  }

  const standardDataFrameStart = checkPrefixRelationship(
    standardDataFrameHeader, vals);
  switch (standardDataFrameStart) {
    case PrefixRelationship.PartialPrefix:
      return undefined;
    case PrefixRelationship.PrefixFound:
      if (vals.length < standardDataFrameHeader.length + standardDataFrameTrailer.length + 4) {
        return undefined;
      }
      if (vals[6] !== standardDataType && vals[6] !== automaticThresholdDataType) {
        return {
          type: "INVALID",
          length: standardDataFrameHeader.length,
        };
      }
      const msgTotalLength =
        standardDataFrameHeader.length
        + 2 // for the intra-frame length field
        + dv.getUint16(4)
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

      switch (vals[6]) {
        case standardDataType:
          var gates = [];
          dv.startFrom(12);
          for (let i = 0; i < 16; i++) {
            gates.push(dv.nextUint32());
          }
          return {
            type: "STANDARD_DATA_FRAME",
            targetState: vals[7],
            targetDetected: vals[7] >= 2,
            objectDistanceCm: dv.getUint16(8),
            energyValuesForGates: gates,
            length: msgTotalLength,
          };
        case automaticThresholdDataType:
          return {
            type: "AUTOMATIC_THRESHOLD_DATA_FRAME",
            thresholdGenerationProgress: dv.getUint16(7),
            length: msgTotalLength,
          };
      }
  }

  const isConfigurationPayload = checkPrefixRelationship(
    configurationPayloadHeader, vals);
  switch (isConfigurationPayload) {
    case PrefixRelationship.PartialPrefix:
      return undefined;
    case PrefixRelationship.NotAPrefix:
      return {
        type: "INVALID",
        length: 1,
      }
    case PrefixRelationship.PrefixFound:
      if (vals.length < configurationPayloadHeader.length + 4) {
        return undefined;
      }

      const cmd = vals[6];

      if (vals[7] !== 1) {
        return {
          type: "INVALID",
          length: configurationPayloadHeader.length,
        };
      }

      const msgTotalLength =
        configurationPayloadHeader.length
        + 2 // for the intra-frame length field
        + dv.getUint16(4)
        + configurationPayloadTrailer.length;
      if (vals.length < msgTotalLength) {
        return undefined;
      }

      const endSlice = vals.slice(msgTotalLength - configurationPayloadTrailer.length, msgTotalLength);
      if (!everyEqual(endSlice, configurationPayloadTrailer)) {
        return {
          type: "INVALID",
          length: configurationPayloadHeader.length,
        };
      }

      switch (cmd) {
        case automaticThresholdDataType:
        case readFirmwareVersionCommandWord:
          return {
            type: "READ_FIRMWARE_VERSION_ACK",
            majorVersion: dv.getUint16(8).toString(),
            minorVersion: dv.getUint16(10).toString(),
            patchVersion: dv.getUint16(12).toString(),
            length: msgTotalLength,
          };
      };

      const succeeded = dv.getUint16(8) === 0;

      // Handle all responses that have no custom payload.
      const shortType =
        cmd == endConfigurationCommandWord ? "END_CONFIGURATION_COMMAND_ACK" :
        cmd == swtichOutputModeCommandWord ? "SWITCH_OUTPUT_MODE_ACK" :
        cmd == writeCommonParameterCommandWord ? "WRITE_GENERIC_PARAMETER_ACK" :
        cmd == automaticallyUpdateThresholdCommandWord ? "AUTOMATICALLY_UPDATE_THRESHOLD_ACK" :
        "UNKNOWN_COMMAND";
      if (shortType !== "UNKNOWN_COMMAND") {
        return {
          type: shortType,
          status: succeeded ? "SUCCESS" : "FAILURE",
          length: msgTotalLength,
        }
      }

      if (!succeeded) {
        const type =
          cmd == enableConfigurationCommandWord ? "ENABLE_CONFIGURATION_COMMAND_ACK" :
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

      switch (cmd) {
        case enableConfigurationCommandWord:
          return {
            type: "ENABLE_CONFIGURATION_COMMAND_ACK",
            status: "SUCCESS",
            protocolVersion: dv.getUint16(10),
            bufferSize: dv.getUint16(12),
            length: msgTotalLength,
          };
        case readSerialNumberCommandWord:
          const serialNumberLength = dv.getUint16(10);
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
            farthestDistanceGate: dv.getUint16(10),
            nearestDistanceGate: dv.getUint16(14),
            unattendedDelayTime: dv.getUint16(18),
            frequencyOfStatusReporting: dv.getUint16(22),
            frequencyOfDistanceReporting: dv.getUint16(26),
            respondSpeed: dv.getUint16(30),
            length: msgTotalLength,
          };
        case readTriggerThresholdParameterCommandWord:
          const triggerThreshold: number[] = [];
          for (let i = 0; i < 16; i++) {
            triggerThreshold.push(dv.getUint32(10 + i * 4));
          }
          return {
            type: "READ_TRIGGER_THRESHOLD_PARAMETER_ACK",
            status: "SUCCESS",
            triggerThresholds: triggerThreshold,
            length: msgTotalLength,
          };
        case readHoldThresholdParameterCommandWord:
          const holdThreshold: number[] = [];
          for (let i = 0; i < 16; i++) {
            holdThreshold.push(dv.getUint32(10 + i * 4));
          }
        return {
            type: "READ_HOLD_THRESHOLD_PARAMETER_ACK",
            status: "SUCCESS",
            holdThresholds: holdThreshold,
            length: msgTotalLength,
          };
        default:
          return {
            type: "UNKNOWN_COMMAND",
            length: msgTotalLength,
          };
      }
  }
};
