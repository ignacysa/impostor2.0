// Used only by src/lib/core/tsconfig.json: every bare import in core/ (svelte, @capacitor/*, vitest...)
// resolves to this empty module, so `import { x } from 'pkg'` fails with
// "Module has no exported member". core/ may import only its own relative modules.
export {};
