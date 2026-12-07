import { prepare } from './prepare.mjs';
import { portableMount } from './portable-runtime.mjs';

process.env.PAGES_BASE = portableMount;
process.env.BOOK_PORTABLE = '1';
delete process.env.PAGES_ORIGIN;
await prepare(portableMount);
const { build } = await import('astro');
await build({});
await import('./portable-output.mjs');
