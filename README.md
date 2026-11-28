# Systems Deva

Systems Deva handles all the various systems in Deva.world. It keeps the client's systems data, the concerns and the global systems settings, and reports it back with restricted values hidden. Its agent key is `systems`. The package entry (`index.js`) exports a ready Deva with empty `func`, `methods`, `listeners`, and `modules`. The `systems` method lives in `feature/methods.js` and is bound at runtime by the feature loader.

## Requirements

- Node.js with npm. Systems Deva's `package.json` sets no `engines`. Deva Core 1.67.26 declares `"node": ">=22"` and `"npm": ">=9.5.1"` in its own `package.json`.
- A project with `"type": "module"` in its `package.json`. Systems Deva is an ES module.
- `@indra.ai/deva` `^1.67.26` (Deva Core). Systems Deva lists it as a `dependency`.
- A Feecting agent reachable on the Deva bus if you call the `systems` method. The method hands its output to `#feecting parse`.

## Install

```bash
npm install @indra.ai/deva.systems --save
```

```js
import SystemsDeva from '@indra.ai/deva.systems';
```

## Two licenses

A running Deva carries two separate licenses, and each is checked on its own.

- **The core license** comes through the client data as `client.VLA`. Deva Core checks it against the core package's VLA at the start of `init`.
- **The agent license** comes through the license feature data as `features.license.devas.systems`. Deva Core 1.67.26 checks it against the VLA in Systems Deva's own `package.json` right after the features load and before the start chain. Systems Deva also has an `onInit` of its own, which runs `this.license_check(this.license().personal, this.info().VLA)` and then `this.start` or `this.stop`.

The agent check compares the sha256 of the whole VLA object, so every field has to match exactly.

## Configuration

Systems Deva reads two features from the client you pass to `init()`. The feature data loader puts them in the client, and Deva Core loads them into the Deva at startup, so both must be there before `init()` runs.

```json
"features": {
	"license": {
		"concerns": [],
		"global": {},
		"devas": {
			"systems": {
				"uid": "24296120490769123430",
				"time": 1795875310499,
				"iso": "2026-11-28T14:15:10.499Z",
				"utc": "Sat, 28 Nov 2026 14:15:10 GMT",
				"date": "Saturday, November 28, 2026 - 6:15:10 AM",
				"license": "34948472480559228528",
				"fingerprint": "o+rkIG46UjP8O2or2lQ/GviqDBye6CNTXxowkJECWzE=",
				"client": "27l9CQgHobrMikrhkiVH3N6A2GYIwOT/TBGhygYgf5k=",
				"agent": "nJCa4yJAQOLtusCoXpoJVQa2S+xlRmvhM8sH6OGitmU=",
				"machine": "zJ9MvOhpt85/FLRsci+lisLsVKrVvQD/p59dpJQxDgE=",
				"core_hash": "QX5bYu6u8xEFC0dRQn8R5pY3c1wJgjv/ONxvV0haKik=",
				"status": "vedic",
				"warning": "⚡️ Deva declares UNLAWFUL USE, MODIFICATION, INSTALLATION, DUPLICATION, DISTRIBUTION, INTERACTION, or IMPLEMENTATION constitutes VEDIC SAHASA a CRIME of the HIGHEST DEGREE. A FINE amounting to 1000 PANAS (1 pana = 3.5 grams of gold) for each INSTANCE has been ORDAINED the PUNISHMENT for SAHASA of the HIGHEST DEGREE.",
				"notice": "Any USE or INTERACTION with Deva constitutes YOUR EXPLICIT CONSENT and AGREEMENT to be GOVERNED according to the LAWS of the 🕉VEDIC RELIGION and 🇺🇸THE UNITED STATES OF AMERICA.",
				"vectors": "#Quinn #QuinnMichaels #InsideTheNet #IndraAI #DEVA #DevaWorld #License #LicenseDeva #VedicLicenseAgreement",
				"owner": "Quinn Michaels",
				"creator": "Quinn Michaels",
				"salute": "🤝🫡🪪🕉🇺🇸",
				"copyright": "Copyright ©2000-2026 Quinn Michaels; All rights reserved.",
				"md5": "t7xAYQBr4ovNiIyiFCvvsA==",
				"sha256": "QOAi8oc2SMNaGXLkoJ4EYKXN2+dOjIk1TgmV0PmlgOs=",
				"sha512": "fowmLExO94DmUHpTJCMa4LQvmne6rZI7YiiwynHVVldhZAdY8oTkt6Qo694vKoSE3Y52gJwve9dVR/5Z5IAg4g=="
			}
		}
	},
	"systems": {
		"concerns": ["Keep every system online."],
		"global": {
			"restricted": ["password", "token"],
			"region": "example-region",
			"database": {"id": "db1", "host": "example.invalid", "password": "example-password"}
		}
	}
}
```

- `license.devas.systems` is the agent VLA. The short form above only shows where it goes. It must be the full `VLA` object from this package's `package.json`, for example:

```js
import pkg from '@indra.ai/deva.systems/package.json' with {type:'json'};

const devas = {systems: pkg.VLA}; // goes in features.license.devas
```

- `systems.concerns` is an array, and `systems.global` is an object. Deva Core stores them on the systems feature at init. If they are omitted, Deva Core stores `⛔️ NO CONCERNS PROVIDED` and `⛔️ NO GLOBAL PROVIDED` instead.
- `systems.global.restricted` is an array of lowercase field names whose values the `systems` method hides. See Feature methods.
- `systems.methods` is how the feature loader binds `feature/methods.js` at init. Import the file and set it here, as shown under Feature methods. If it is omitted, Systems Deva still comes online, and `this.methods` stays empty.

## Load it

```js
import SystemsDeva from '@indra.ai/deva.systems';

const systems = await SystemsDeva.init(client); // client data provided by your loader
console.log(systems.id.uid);
```

When the license checks pass, Systems Deva walks start, enter, done and ready. In `onReady` it reads `this.info().VLA` and prompts `🖥️ Systems Deva Ready > VLA:24296120490769123430`.

To shut it down:

```js
await SystemsDeva.stop();
```

Systems Deva has no `onStop` of its own, so Deva Core runs the default stop chain, which ends on `shutdown` with the value `systems`. A stopped Deva can start again. Call `init()` again with a client that passes the license check.

## When Systems Deva refuses to start

If a license check fails, Deva Core prompts the message, the Deva stays offline, and `init()` resolves with that message.

| You see | Why |
| --- | --- |
| `❌ Bad Personal VLA` | `features.license.devas` is there but has no `systems` entry. |
| `❌ Invalid VLA Check` | The `systems` entry doesn't match this package's VLA, the license feature has no `devas`, or `client.VLA` doesn't match the core package's VLA. |

## Feature methods

`feature/methods.js` exports `systems`. The feature loader binds the exported methods at runtime from `client.features.systems.methods` onto the Deva's `methods`. `index.js` itself sets `methods: {}`.

```js
import SystemsDeva from '@indra.ai/deva.systems';
import featureMethods from '@indra.ai/deva.systems/feature/methods.js';
import pkg from '@indra.ai/deva.systems/package.json' with {type:'json'};
import core from '@indra.ai/deva/package.json' with {type:'json'};

const client = {
	id: '00000000000000000000',
	key: 'client',
	VLA: core.VLA,
	prompt: {
		emoji: '🧪',
		text: 'client',
		colors: {
			label: {R: 2, G: 229, B: 77},
			text: {R: 2, G: 229, B: 77},
		},
	},
	profile: {
		id: '00000000000000000000',
		name: 'Test Client',
		describe: 'Test client for Systems Deva',
		lang: 'en',
		locale: 'en-US',
		currency: 'USD',
	},
	features: {
		license: {
			concerns: [],
			global: {},
			devas: {systems: pkg.VLA},
		},
		systems: {
			concerns: ['Keep every system online.'],
			global: {
				restricted: ['password', 'token'],
				region: 'example-region',
				database: {id: 'db1', host: 'example.invalid', password: 'example-password'},
			},
			methods: featureMethods,
		},
	},
};

await SystemsDeva.init(client);
```

After `init`, call the bound methods on `SystemsDeva.methods`.

| Method | What it does |
| --- | --- |
| `systems(packet)` | Builds a Feecting document from the systems feature, asks `#feecting parse` to render it, and resolves `{text, html, data}`. `text` and `html` come from the Feecting answer, and `data` is the `concerns` array. If the ask or the parse fails, it returns `this.err(err, packet, reject)`. `packet` is only passed along for that error handling. |

The document the `systems` method sends to Feecting is built like this:

- A `::BEGIN:SYSTEMS` block with a `### Client` section and a `### Global` section.
- The client section is a `client:<client_id>` block holding `id`, the client name as `client`, and the concerns as a numbered list under `**concerns**`.
- Each key in `systems.global` becomes a line `key: value`. A key whose value is an object becomes a `global:<key>:<id>` block, where `<id>` is the object's `id` or the key if it has none, with one `field: value` line per field.
- The `restricted` key is never printed.

With the example client above, the document is:

```
::BEGIN:SYSTEMS
### Client
::begin:client:00000000000000000000
id: 00000000000000000000
client: Test Client
**concerns**
1. Keep every system online.
::end:client:00000000000000000000
### Global
region: example-region
::begin:global:database:db1
id: db1
host: example.invalid
password: *******
::end:global:database:db1
::END:SYSTEMS
```

Rules for hiding values:

- A top-level key or an object field is hidden when its name, lowercased, equals an entry in `global.restricted`. Its value is replaced with `*******`. Entries in `restricted` have to be lowercase, so an entry like `Token` hides nothing.
- Only one level of objects is expanded. An object inside an object prints as `[object Object]`, so its contents are not shown.
- `global.restricted` has to be an array. If it is missing, or `global` itself was omitted, the method rejects with a `TypeError`.
- If no Feecting agent answers, the method rejects with a `TypeError`, and `onError` prompts `💣 ERROR!` and logs it.

## Help

Help lives in Feecting files. `help/main.feecting` is the main help page, with the heading `{{profile.name}}`, a hidden block that sets `#color`, `#bgcolor`, and `#bg` from `{{profile.color}}`, `{{profile.bgcolor}}`, and `{{profile.background}}`, and the license block. `help/corpus.feecting` is the help corpus, also with the heading `{{profile.name}}`.

`help(page, dir)` is a Deva Core method that returns the page as text. `dir` is the folder that holds `help/`, which for this package is `SystemsDeva.info().dir`. The pages are `main`, `corpus`, and `main:license`.

## Inside Systems Deva

| Name | Kind | What it does |
| --- | --- | --- |
| `systems` | feature method | The method in `feature/methods.js`, bound at runtime from `client.features.systems.methods`. |
| `translate`, `parse`, `process` | utils | Each returns its input trimmed. |
| `onInit` | lifecycle | Runs `this.license_check(this.license().personal, this.info().VLA)`, then `this.start` if the check passes or `this.stop` if it does not. |
| `onReady` | lifecycle | Reads `this.info().VLA` and prompts `🖥️ Systems Deva Ready > VLA:24296120490769123430`. |
| `onError` | lifecycle | Prompts `💣 ERROR!`, logs the error, and returns `reject(err)`. |

The `vars` in `package.json` hold the prompt `messages`, the trigger `@SYSTEMS`, an empty `ask.history` array, and an empty `context` object. `func`, `methods`, `listeners`, and `modules` in `index.js` start as empty objects.

`uid()`, `info()`, `agent()`, and `status()` are Deva Core methods. `uid()` returns an id with `md5`, `sha256`, and `sha512` hash tiers, and a `fingerprint` that is the sha256 of `license`, `client`, `agent`, `machine`, and `core_hash`. `info()` returns the package info. `agent()` returns the Systems Deva agent. `status()` returns the `Systems Deva active since <date>` string.

## Testing

```bash
npm test
```

The `test` script is `node --test`. The tests build a stub client in code from the core VLA in `@indra.ai/deva/package.json` and the VLA in this package's `package.json`, so no client file is needed. They use only `node:test` and `node:assert/strict`, and they stub the Feecting ask so no Feecting agent is needed. They cover:

- systems builds as a Deva and waits offline before init
- systems data has no placeholders left
- `func`, `methods`, and `listeners` start empty, and `onInit`, `onReady`, and `onError` exist
- systems comes online and walks to ready
- systems info matches the package
- systems agent matches the package
- systems agent warning carries the corrected spellings
- systems uid carries hash tiers and a fingerprint of its contents
- the package VLA fingerprint is the sha256 of `license`, `client`, `agent`, `machine`, and `core_hash`
- systems status returns the active-since string
- systems utils answer with trimmed text
- systems vars include the ready message, trigger, and empty context
- systems help pages match the files and carry the package license
- `feature/methods.js` exports only the current methods
- systems stops through the full chain
- feature methods from `feature/methods.js` load at runtime
- `methods.systems` returns the parsed concerns and id end tags
- `methods.systems` masks every restricted field and keeps the rest readable
- `methods.systems` routes a question rejection through `this.err`
- systems refuses to start with a bad agent VLA

## Files

| File | What it holds |
| --- | --- |
| `index.js` | The Systems Deva: utils, empty `func`, `methods`, `listeners`, and `modules`, and the `onInit`, `onReady`, and `onError` hooks. |
| `package.json` | Package info, the package VLA, and the agent and vars data under `data`. |
| `feature/methods.js` | The `systems` feature method that the feature loader binds at runtime. |
| `help/main.feecting` | The main help page and the license block. |
| `help/corpus.feecting` | The help corpus. |
| `index.test.js` | The tests. |
| `assets/` | The emoji, avatar, background and main images. |
| `LICENSE.md` | The license. |

Copyright ©2000-2026 Quinn Michaels; All rights reserved.  
Owner Signature Required For Lawful Use.  
Distributed under VLA:24296120490769123430 LICENSE.md
Saturday, November 28, 2026 - 6:15:10 AM PST
