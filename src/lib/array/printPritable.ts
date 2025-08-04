export function printPrintable(byteArray: Uint8Array): string {
  return Array.from(byteArray).map((byte) => {
    if (byte >= 32 && byte <= 126) {
      return String.fromCharCode(byte);
    }
    return '.';
  }).join('');
};
