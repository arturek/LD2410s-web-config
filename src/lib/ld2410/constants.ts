import {
  LEDataView
} from "$lib/array/leDataView";

export const configurationPayloadHeaderBytes = [0xfd, 0xfc, 0xfb, 0xfa];
export const configurationPayloadHeader =
  new LEDataView(new Uint8Array(configurationPayloadHeaderBytes));
export const configurationPayloadTrailerBytes = [0x04, 0x03, 0x02, 0x01];
export const configurationPayloadTrailer =
  new LEDataView(new Uint8Array(configurationPayloadTrailerBytes));

//export const infraFrameLength = [0x08, 0x00];

export const swtichOutputModeCommandWord = 0x7a;
export const enableConfigurationCommandWord = 0xff;
export const endConfigurationCommandWord = 0xfe;
export const readFirmwareVersionCommandWord = 0x00;
export const writeSerialNumberCommandWord = 0x10;
export const readSerialNumberCommandWord = 0x11;
export const writeCommonParameterCommandWord = 0x70;
export const readCommonParameterCommandWord = 0x71;
export const writeTriggerThresholdParameterCommandWord = 0x72;
export const readTriggerThresholdParameterCommandWord = 0x73;
export const writeHoldThresholdParameterCommandWord = 0x76;
export const readHoldThresholdParameterCommandWord = 0x77;
export const automaticallyUpdateThresholdCommandWord = 0x09;

export const standardDataFrameHeader =
  new LEDataView(new Uint8Array([0xf4, 0xf3, 0xf2, 0xf1]));
export const standardDataFrameTrailer =
  new LEDataView(new Uint8Array([0xf8, 0xf7, 0xf6, 0xf5]));

export const minimalDataFrameHead = 0x6e;
export const minimalDataFrameEnd = 0x62;

export const standardDataType = 0x01;
export const automaticThresholdDataType = 0x03;
