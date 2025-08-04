const byteToHex = (byte: number): string => {
  const hex = byte.toString(16);
  return hex.length === 1 ? '0' + hex : hex;
};

export function printUint8ArrayAsHex (byteArray: Uint8Array): string {
  const hexStrings = Array.from(byteArray).map(byteToHex);
  return hexStrings.join(' ');
}
