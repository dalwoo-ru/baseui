#!/usr/bin/env node
// Type-checks the sources (tools/lib/typecheck.mjs): the code of the system as it is, and the code that uses the system against the contract of its components
// (a prop that does not exist, a misspelled name, a written value that a prop does not take).
//
//   node tools/check/typecheck.mjs
import { typecheck } from '../lib/typecheck.mjs';

const { problems, files } = await typecheck();
console.log(problems.join('\n'));
console.log(`${problems.length} problems in ${files} files`);
process.exit(problems.length ? 1 : 0);
