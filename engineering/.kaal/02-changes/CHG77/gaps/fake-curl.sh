#!/usr/bin/env bash
url="${@: -1}"
node -e 'const s=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const m=process.argv[2].match(/rulesets\/(\d+)$/);if(s===null)process.exit(22);process.stdout.write(JSON.stringify(m?s.find(x=>String(x.id)===m[1]):s.map(x=>({id:x.id,target:x.target,enforcement:x.enforcement}))))' "$(dirname "$0")/../served.json" "$url"
