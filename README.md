# json-doctor

Diagnose and auto-fix broken JSON — **zero dependencies**.

People hand you JSON that isn't JSON: trailing commas, `//` comments, single quotes, unquoted keys, `NaN`/`Infinity`/`undefined`. `JSON.parse` just throws. `json-doctor` repairs it and tells you what was wrong.

## Install & run
```bash
npx json-doctor config.json          # diagnose
npx json-doctor --fix config.json    # fix in place (writes config.json.bak)
cat broken.json | npx json-doctor -  # stdin
```

## Library
```js
const { doctor } = require('json-doctor');

doctor("{ name: 'Bob', tags: ['x','y',], score: NaN, // note\n }");
// {
//   ok: true,
//   wasBroken: true,
//   issues: ['comments','single-quotes','unquoted-keys','trailing-commas','invalid-literals'],
//   value: { name: 'Bob', tags: ['x','y'], score: null }
// }
```

## What it fixes
| Problem | Example | Result |
|---|---|---|
| comments | `{ /* x */ "a":1 }` | `{ "a":1 }` |
| single quotes | `{'a':1}` | `{"a":1}` |
| unquoted keys | `{a:1}` | `{"a":1}` |
| trailing commas | `{"a":1,}` | `{"a":1}` |
| invalid literals | `{"a":NaN}` | `{"a":null}` |

Genuinely malformed JSON (unclosed braces, etc.) is reported as unfixable — never silently corrupted.

## Exit codes
`0` valid or fixable · `1` broken/unfixable

## License
MIT
