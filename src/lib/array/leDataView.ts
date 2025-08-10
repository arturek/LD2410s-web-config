export class LEDataView {
  [index: number]: number;
  private dv: DataView;
  private byteOffset = 0;

  constructor(array: Uint8Array | ArrayBufferLike) {
    this.dv = new DataView(array instanceof Uint8Array ? array.buffer : array);
  }

  get(index: number): number {
    return this.dv.getUint8(index);
  }

  get length():number {
    return this.dv.byteLength;
  }

  slice(begin: number, end : number) : LEDataView {
    return new LEDataView(this.dv.buffer.slice(this.dv.byteOffset + begin, this.dv.byteLength + end));
  }

  getUint16(byteOffset: number): number {
    return this.dv.getUint16(byteOffset, true);
  }

  getUint32(byteOffset: number): number {
    return this.dv.getUint32(byteOffset, true);
  }

  startFrom(byteOffset: number) {
    this.byteOffset = byteOffset;
  }

  nextUint16(): number {
    const value = this.getUint16(this.byteOffset);
    this.byteOffset += 2;
    return value;
  }

  nextUint32(): number {
    const value = this.getUint32(this.byteOffset);
    this.byteOffset += 4;
    return value;
  }
}
