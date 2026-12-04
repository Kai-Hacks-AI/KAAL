// kaal-changes has no dependency on @types/node: Node's built-in modules are typed loosely, only so the declared TypeScript build can run
// with the compiler alone. Cases and their helper are authored with erasable syntax and run under Node 24.
declare module 'node:*';
declare const process: any;
interface ImportMeta { dirname: string; filename: string }
