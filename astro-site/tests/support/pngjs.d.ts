// The one part of pngjs the suite uses. Declared here instead of adding a
// types package for a single call.
declare module 'pngjs' {
  export const PNG: {
    sync: { read(buffer: Buffer): { width: number; height: number; data: Buffer } };
  };
}
