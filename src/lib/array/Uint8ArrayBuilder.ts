export class Uint8ArrayBuilder {
    private bytes: Uint8Array;
    private view: DataView;
    private index: number;

    constructor() {
        this.bytes = new Uint8Array(100);
        this.view = new DataView(this.bytes.buffer);
        this.index = 0;
    }

    appendUint8(value: number) {
        this.view.setUint8(this.index, value);
        this.index++;
    }

    appendUint16(value: number) {
        this.view.setUint16(this.index, value, true);
        this.index += 2;
    }

    appendUint32(value: number) {
        this.view.setUint32(this.index, value, true);
        this.index += 4;
    }

    toUint32Array(): Uint8Array<ArrayBufferLike> {
        return this.bytes.slice(0, this.index)
    }
}
