#!/usr/bin/env node
const [command, ...rest] = process.argv.slice(2);
if (command === 'help') console.log('kaal-fixture: the fixture capability\n  help   show this help\n  hello  print a greeting');
else if (command === 'hello') console.log(`hello ${rest.join(' ')}`.trim());
else { console.error(`kaal-fixture: unknown command ${command}`); process.exit(2); }
