export type BaseReadPayload = {
  length: number;
};

export type MinimalDataFramePayload = BaseReadPayload & {
  type: "MINIMAL_DATA_FRAME";
  targetState: number;
  targetDetected: boolean;
  objectDistanceCm: number;
};

export type StandardDataFramePayload = BaseReadPayload & {
  type: "STANDARD_DATA_FRAME";
  targetState: number;
  targetDetected: boolean;
  objectDistanceCm: number;
  energyValuesForGates: number[];
};

export type AutomaticThresholdDataFramePayload = BaseReadPayload & {
  type: "AUTOMATIC_THRESHOLD_DATA_FRAME";
  thresholdGenerationProgress: number;
};

export type SwitchOutputModdeCommandPayload = {
  type: "SWITCH_OUTPUT_MODE";
  standardOutputMode: boolean;
};

export type SwitchOutputModeCommandAckPayload = BaseReadPayload & {
  type: "SWITCH_OUTPUT_MODE_ACK";
  status: "SUCCESS" | "FAILURE";
};

export type EnableConfigurationCommandPayload = {
  type: "ENABLE_CONFIGURATION_COMMAND";
};

export type EnableConfigurationCommandAckPayload = BaseReadPayload & {
  type: "ENABLE_CONFIGURATION_COMMAND_ACK";
  status: "SUCCESS" | "FAILURE";
  protocolVersion?: number;
  bufferSize?: number;
};

export type EndConfigurationCommandPayload = {
  type: "END_CONFIGURATION_COMMAND";
};

export type EndConfigurationCommandAckPayload = BaseReadPayload & {
  type: "END_CONFIGURATION_COMMAND_ACK";
  status: "SUCCESS" | "FAILURE";
};

export type ReadFirmwareVerionCommandPayload = {
  type: "READ_FIRMWARE_VERSION";
};

export type ReadFirmwareVerionCommandAckPayload = BaseReadPayload & {
  type: "READ_FIRMWARE_VERSION_ACK";
  majorVersion: string;
  minorVersion: string;
  patchVersion: string;
};


export type WriteSerialNumberCommandPayload = {
  type: "WRITE_SERIAL_NUMBER";
  serialNumber: Uint8Array;
};

export type WriteSerialNumberCommandAckPayload = BaseReadPayload & {
  type: "WRITE_SERIAL_NUMBER_ACK";
  status: "SUCCESS" | "FAILURE";
};

export type ReadSerialNumberCommandPayload = {
  type: "READ_SERIAL_NUMBER";
};

export type ReadSerialNumberCommandAckPayload = BaseReadPayload & {
  type: "READ_SERIAL_NUMBER_ACK";
  status: "SUCCESS" | "FAILURE";
  serialNumber?: string;
}

export type WriteGenericParameterCommandPayload = {
  type: "WRITE_GENERIC_PARAMETER";
  farthestDistanceGate?: number;
  nearestDistanceGate?: number;
  unattendedDelayTime?: number;
  frequencyOfStatusReporting?: number;
  frequencyOfDistanceReporting?: number;
  respondSpeed?: number;
};

export type WriteGenericParameterCommandAckPayload = BaseReadPayload & {
  type: "WRITE_GENERIC_PARAMETER_ACK";
  status: "SUCCESS" | "FAILURE";
};

export type ReadCommonParameterCommandPayload = {
  type: "READ_COMMON_PARAMETER";
};

export type ReadCommonParameterCommandAckPayload = BaseReadPayload & {
  type: "READ_COMMON_PARAMETER_ACK";
  status: "SUCCESS" | "FAILURE";
  farthestDistanceGate?: number;
  nearestDistanceGate?: number;
  unattendedDelayTime?: number;
  frequencyOfStatusReporting?: number;
  frequencyOfDistanceReporting?: number;
  respondSpeed?: number;
};

export type AutomaticallyUpdateThresholdCommandPayload = {
  type: "AUTOMATICALLY_UPDATE_THRESHOLD";
  triggerFactor: boolean;
  retentionFactor: boolean;
  scanningTime: boolean;
};

// {"type":"UNKNOWN_COMMAND","length":14}
// fd fc fb fa 04 00 09 01 01 00 04 03 02 01
export type AutomaticallyUpdateThresholdCommandAckPayload = BaseReadPayload & {
  type: "AUTOMATICALLY_UPDATE_THRESHOLD_ACK";
  status: "SUCCESS" | "FAILURE";
};

export type WriteTriggererThresholdParameterCommandWordPayload = {
  type: "WRITE_TRIGGER_THRESHOLD_PARAMETER";
  triggerThreshold: (number | undefined)[];
};

export type WriteTriggerThresholdParameterCommandAckPayload = BaseReadPayload & {
  type: "WRITE_TRIGGER_THRESHOLD_PARAMETER_ACK";
  status: "SUCCESS" | "FAILURE";
  triggerThresholds?: number[];
};

export type ReadTriggerThresholdParameterCommandPayload = {
  type: "READ_TRIGGER_THRESHOLD_PARAMETER";
};

export type ReadTriggerThresholdParameterCommandAckPayload = BaseReadPayload & {
  type: "READ_TRIGGER_THRESHOLD_PARAMETER_ACK";
  status: "SUCCESS" | "FAILURE";
  triggerThresholds?: number[];
};

export type WriteHoldThresholdParameterCommandWordPayload = {
  type: "WRITE_HOLD_THRESHOLD_PARAMETER";
  holdThreshold: (number | undefined)[];
};

export type WriteHoldThresholdParameterCommandWordAckPayload = BaseReadPayload & {
  type: "WRITE_HOLD_THRESHOLD_PARAMETER_ACK";
  status: "SUCCESS" | "FAILURE";
};

export type ReadHoldThresholdParameterCommandWordPayload = {
  type: "READ_HOLD_THRESHOLD_PARAMETER";
};

export type ReadHoldThresholdParameterCommandWordAckPayload = BaseReadPayload & {
  type: "READ_HOLD_THRESHOLD_PARAMETER_ACK";
  status: "SUCCESS" | "FAILURE";
  holdThresholds?: number[];
};

// export type AutomaticallyUpdateThresholdCommandWord = {
//   type: "AUTOMATICALLY_UPDATE_THRESHOLD";
//   triggerFactor: boolean;
//   retentionFacotr: boolean;
//   scanningTime: boolean;
// }

// export type AutomaticallyUpdateThresholdCommandWordAckPayload = BaseReadPayload & {
//   type: "AUTOMATIC_THRESHOLD_DATA_FRAME";
//   thresholdGenerationProgress: number;
// };

export type UnknownCommandPayload = BaseReadPayload & {
  type: "UNKNOWN_COMMAND";
};

export type InvalidPayload = BaseReadPayload & {
  type: "INVALID";
};

export type LD2410WritePayload =
  | SwitchOutputModdeCommandPayload
  | EnableConfigurationCommandPayload
  | EndConfigurationCommandPayload
  | AutomaticallyUpdateThresholdCommandPayload
  | ReadCommonParameterCommandPayload
  | ReadFirmwareVerionCommandPayload
  | ReadHoldThresholdParameterCommandWordPayload
  | ReadSerialNumberCommandPayload
  | ReadTriggerThresholdParameterCommandPayload
  | WriteGenericParameterCommandPayload
  | WriteHoldThresholdParameterCommandWordPayload
  | WriteSerialNumberCommandPayload
  | WriteTriggererThresholdParameterCommandWordPayload

export type LD2410ReadPayload =
  | SwitchOutputModeCommandAckPayload
  | EnableConfigurationCommandAckPayload
  | EndConfigurationCommandAckPayload
  | ReadFirmwareVerionCommandAckPayload
  | WriteSerialNumberCommandAckPayload
  | ReadCommonParameterCommandAckPayload
  | WriteGenericParameterCommandAckPayload
  | AutomaticallyUpdateThresholdCommandAckPayload
  | WriteTriggerThresholdParameterCommandAckPayload
  | ReadTriggerThresholdParameterCommandAckPayload
  | WriteHoldThresholdParameterCommandWordAckPayload
  | ReadHoldThresholdParameterCommandWordAckPayload
  | MinimalDataFramePayload
  | StandardDataFramePayload
  | AutomaticThresholdDataFramePayload
  | ReadSerialNumberCommandAckPayload
  | UnknownCommandPayload
  | InvalidPayload;

export type LD2410Payload = LD2410WritePayload | LD2410ReadPayload;
