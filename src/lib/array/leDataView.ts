/**
 * Defines the possible outcomes of matchinging a given prefix to a given array.
 */
export enum PrefixMatch {
  PrefixFound = "PrefixFound",
  PartialPrefix = "PartialPrefix",   // The start of the prefix was matched but rest was not available yet    
  NotAPrefix = "NotAPrefix",         // The array contains a content that does not match prefix.
}

export class LEDataView {
  private dv: DataView;
  private byteOffset = 0;

  constructor(array: Uint8Array) {
    this.dv = new DataView(array.buffer);
  }

  get length():number {
    return this.dv.byteLength;
  }

  matchesPrefix(start: number, prefix: LEDataView ): PrefixMatch {
      if (this.length <= start || prefix.length === 0) {
    return PrefixMatch.NotAPrefix;
  }

  if (this.getUInt8(start) !== prefix.getUInt8(0)) {
    return PrefixMatch.NotAPrefix;
  }

  for (let i = 1; i < prefix.length; i++) {
    if (i + start >= this.length) {
      return PrefixMatch.PartialPrefix;
    }
    if (prefix.getUInt8(i) !== this.getUInt8(i + start)) {
      return PrefixMatch.NotAPrefix;
    }
  }

  return PrefixMatch.PrefixFound;

  }

  toArray(begin: number, end: number): number[]  {
    const nums: number[] = [];
    for(let i = begin; i < end; i++) {
        nums[i - begin] = this.getUInt8(i);
    }
    return nums;
  }

  getUInt8(index: number): number {
    return this.dv.getUint8(index);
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
