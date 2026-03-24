declare module 'ebml' {
  export class Decoder {
    on(event: 'data', listener: (chunk: any[]) => void): this;
    on(event: 'finish', listener: () => void): this;
    on(event: 'error', listener: (error: Error) => void): this;
    write(buffer: Buffer): void;
    end(): void;
  }
}
