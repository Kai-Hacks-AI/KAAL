// PACKAGES supplies the TypeScript compiler only, so Node's modules and globals are declared loosely here.
declare module 'node:fs';
declare module 'node:path';
declare module 'node:util';
declare const process: any;
