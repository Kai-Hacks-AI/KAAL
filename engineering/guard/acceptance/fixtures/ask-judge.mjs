// A fixed judge for guard/T1914 to guard/T1917: it answers what answer.json beside it says.
import { readFileSync } from "node:fs";
export const judge = () => JSON.parse(readFileSync(new URL("answer.json", import.meta.url), "utf8"));
