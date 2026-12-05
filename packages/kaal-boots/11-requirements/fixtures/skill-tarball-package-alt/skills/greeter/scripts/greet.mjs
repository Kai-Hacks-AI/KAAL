import { readFileSync } from 'node:fs';
import { greeting } from '../libs/greeting.mjs';
const name = readFileSync(new URL('../assets/name.txt', import.meta.url), 'utf8').trim();
console.log(greeting(name));
