"use strict";
// Systems Deva Test File
// Copyright ©2000-2026 Quinn Michaels; All rights reserved.  
// Owner Signature Required For Lawful Use.  
// Distributed under VLA:32612907449559722898 LICENSE.md
// Thursday, December 3, 2026 - 11:29:12 AM PST

// run with: npm test
import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import Deva from '@indra.ai/deva';
import core from '@indra.ai/deva/package.json' with {type:'json'};
import pkg from './package.json' with {type:'json'};
import featureMethods from './feature/methods.js';
import SYSTEMS from './index.js';

const DIR = dirname(fileURLToPath(import.meta.url));
const STAGES = ['start', 'enter', 'done', 'ready'];
const TIERS = ['md5', 'sha256', 'sha512'];
const PLACEHOLDER = /::[a-z-]+::|\{\{profile\.[a-z]+\}\}/;
const FEATURE_KEYS = [];
const CLIENT_ID = '00000000000000000000';

const digest = (data, algo) => createHash(algo).update(JSON.stringify(data)).digest('base64');

function assertTiers(stamped, label) {
	const base = {};
	for (const [k, v] of Object.entries(stamped)) {
		if (!TIERS.includes(k)) base[k] = v;
	}
	const walk = {...base};
	for (const t of TIERS) {
		assert.equal(typeof stamped[t], 'string', `${label} has ${t}`);
		assert.equal(stamped[t], digest(walk, t), `${label} ${t} covers the data and the tiers before it`);
		walk[t] = stamped[t];
	}
}

// stub client built in code: the core VLA for the core check and the agent VLA for Systems Deva.
// methods, when set, is bound at init from features.systems.methods by the feature loader.
const client = (agentVLA = pkg.VLA, methods = false) => ({
	id: CLIENT_ID,
	key: 'client',
	VLA: structuredClone(core.VLA),
	prompt: {
		emoji: '🧪',
		text: 'client',
		colors: {
			label: {R: 2, G: 229, B: 77},
			text: {R: 2, G: 229, B: 77},
		},
	},
	profile: {
		id: CLIENT_ID,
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
			devas: {
				systems: structuredClone(agentVLA),
			},
		},
		systems: {
			concerns: ['first systems concern', 'second systems concern'],
			global: {},
			methods: methods || undefined,
		},
	},
});

let FEATURE = null;

after(async () => {
	if (SYSTEMS._active) await SYSTEMS.stop();
	if (FEATURE._active) await FEATURE.stop();
});

test('systems builds as a Deva and waits offline before init', async () => {
	assert.ok(SYSTEMS instanceof Deva, 'the export is a Deva');
	assert.equal(SYSTEMS._agent.key, 'systems', 'agent key is systems');
	assert.equal(SYSTEMS.agent(), SYSTEMS._messages.offline, 'agent answers offline before init');
	assert.equal(await SYSTEMS.stop(), SYSTEMS._messages.offline, 'stop before init answers offline');
});

test('systems data has no placeholders left', () => {
	assert.doesNotMatch(JSON.stringify(pkg.data), PLACEHOLDER, 'package.json data');
	assert.doesNotMatch(JSON.stringify(pkg.VLA), PLACEHOLDER, 'package.json VLA');
	assert.doesNotMatch(pkg.copyright, PLACEHOLDER, 'package.json copyright');
});

test('func, methods, and listeners start empty, and onInit, onReady, and onError exist', () => {
	assert.deepEqual(Object.keys(SYSTEMS.func), [], 'func starts empty');
	assert.deepEqual(Object.keys(SYSTEMS.methods), [], 'methods starts empty');
	assert.deepEqual(Object.keys(SYSTEMS.listeners), [], 'listeners starts empty');
	assert.equal(typeof SYSTEMS.onInit, 'function', 'onInit');
	assert.equal(typeof SYSTEMS.onReady, 'function', 'onReady');
	assert.equal(typeof SYSTEMS.onError, 'function', 'onError');
});

test('systems comes online and walks to ready', async () => {
	const prompts = [];
	SYSTEMS.listen('devacore:prompt', packet => prompts.push(packet.text));
	const data = await SYSTEMS.init(client());
	for (const k of STAGES) assert.equal(typeof data[k], 'number', `${k} timestamp`);
	assert.ok(data.start <= data.enter && data.enter <= data.done && data.done <= data.ready, 'stages in order');
	assert.equal(data.value, 'init');
	assert.equal(typeof data.id.uid, 'string', 'uid');
	assertTiers(data, 'init packet');
	assertTiers(data.id, 'init packet id');
	assert.ok(prompts.includes(`${SYSTEMS.vars.messages.ready} > VLA:${pkg.VLA.uid}`), 'onReady prompts the ready message');
	assert.ok(SYSTEMS._active, 'the Deva is active');
});

test('systems info matches the package', () => {
	const info = SYSTEMS.info();
	assert.equal(info.name, '@indra.ai/deva.systems');
	assert.equal(info.version, pkg.version);
	assert.equal(info.id, pkg.id);
	assert.equal(info.describe, pkg.description);
	assert.equal(info.url, pkg.homepage);
	assert.equal(info.git, pkg.repository.url);
	assert.equal(info.bugs, pkg.bugs.url);
	assert.equal(info.VLA.uid, pkg.VLA.uid);
	assertTiers(info, 'info()');
});

test('systems agent matches the package', () => {
	const agent = SYSTEMS.agent();
	const profile = pkg.data.agent.profile;
	assert.equal(agent.key, 'systems');
	assert.equal(agent.id, pkg.id);
	assert.equal(agent.profile.id, pkg.id);
	assert.equal(agent.profile.name, 'Systems Deva');
	assert.equal(agent.profile.describe, profile.describe);
	assert.equal(agent.profile.owner, 'Quinn Michaels');
	assert.equal(agent.profile.creator, 'Quinn Michaels');
	assert.equal(agent.profile.vector, '#SystemsDeva');
	assert.equal(agent.profile.vectors, '#Quinn #QuinnMichaels #InsideTheNet #IndraAI #DEVA #DevaWorld #Systems #SystemsDeva #Merit #Demerit');
	assert.equal(agent.profile.updated, profile.updated);
	assertTiers(agent, 'agent()');
});

test('systems agent warning carries the corrected spellings', () => {
	const {warning} = SYSTEMS.agent().profile;
	assert.match(warning, /^🖥️ Systems Deva \(he\/him\) declares /, 'warning names Systems Deva');
	for (const word of ['MERITORIOUS', 'COMMISSION', 'INDULGENCE']) assert.ok(warning.includes(word), `warning has ${word}`);
	for (const word of ['MERITOUS', 'COMISSION', 'INDULGANCE']) assert.ok(!warning.includes(word), `warning has no ${word}`);
});

test('systems uid carries hash tiers and a fingerprint of its contents', () => {
	const id = SYSTEMS.uid();
	assert.equal(typeof id.uid, 'string', 'uid');
	assert.ok(id.uid.length > 0, 'uid is not empty');
	assert.equal(id.license, pkg.VLA.uid, 'license is the package VLA uid');
	assertTiers(id, 'uid()');
	assert.equal(id.fingerprint, digest({
		license: id.license,
		client: id.client,
		agent: id.agent,
		machine: id.machine,
		core_hash: id.core_hash,
	}, 'sha256'), 'fingerprint is the sha256 of license, client, agent, machine, and core_hash');
});

test('package VLA fingerprint is the sha256 of license, client, agent, machine, and core_hash', () => {
	const {VLA} = pkg;
	assert.equal(VLA.uid, pkg.id, 'VLA uid is the package id');
	assert.equal(pkg.license, `VLA:${VLA.uid} LICENSE.md`, 'license field names the VLA uid');
	assert.equal(VLA.fingerprint, digest({
		license: VLA.license,
		client: VLA.client,
		agent: VLA.agent,
		machine: VLA.machine,
		core_hash: VLA.core_hash,
	}, 'sha256'), 'package fingerprint matches its contents');
});

test('systems status returns the active-since string', () => {
	const status = SYSTEMS.status();
	assert.equal(typeof status, 'string', 'status is a string');
	assert.match(status, /^Systems Deva active since /, 'status names the Deva and the start time');
});

test('systems utils answer with trimmed text', () => {
	const {translate, parse, process} = SYSTEMS.utils;
	for (const util of [translate, parse, process]) assert.equal(util('  hello  '), 'hello');
});

test('systems vars include the ready message, trigger, and empty context', () => {
	assert.equal(SYSTEMS.vars.messages.ready, '🖥️ Systems Deva Ready');
	assert.equal(SYSTEMS.vars.trigger, '@SYSTEMS');
	assert.deepEqual(SYSTEMS.vars.context, {}, 'context starts empty');
	assert.deepEqual(SYSTEMS.vars.ask.history, [], 'ask history starts empty');
});

test('systems help pages match the files and carry the package license', async () => {
	const main = await SYSTEMS.help('main', DIR);
	assert.match(main, /^# \{\{profile\.name\}\}$/m, 'main help heading as in help/main.feecting');
	assert.match(main, /^#bg = \{\{profile\.background\}\}$/m, 'main help uses profile.background');
	const corpus = await SYSTEMS.help('corpus', DIR);
	assert.match(corpus, /^# \{\{profile\.name\}\}$/m, 'corpus help heading');
	const license = await SYSTEMS.help('main:license', DIR);
	assert.match(license, new RegExp(`^\\s*uid: ${pkg.VLA.uid}$`, 'm'), 'license uid');
	assert.match(license, new RegExp(`^\\s*fingerprint: ${pkg.VLA.fingerprint.replaceAll('+', '\\+')}$`, 'm'), 'license fingerprint');
	for (const t of TIERS) assert.ok(license.includes(`${t}: ${pkg.VLA[t]}`), `${t} hash in the license help`);
});

test('feature/methods.js exports only the current methods', () => {
	assert.deepEqual(Object.keys(featureMethods), FEATURE_KEYS, 'feature export names');
	for (const key of FEATURE_KEYS) assert.equal(typeof featureMethods[key], 'function', `feature.${key}`);
});

test('systems stops through the full chain', async () => {
	const data = await SYSTEMS.stop();
	assert.equal(data.key, 'shutdown', 'the chain ends on shutdown');
	assert.equal(data.value, 'systems');
	assert.equal(SYSTEMS._active, false, 'the Deva is offline after stop');
});

// the feature loader binds client.features.systems.methods onto the Deva at init.
// this uses a fresh instance after SYSTEMS has stopped so only one systems Deva is active on the shared event bus.
test('feature methods from feature/methods.js load at runtime', async () => {
	({default: FEATURE} = await import('./index.js?feature'));
	const data = await FEATURE.init(client(pkg.VLA, featureMethods));
	assert.equal(typeof data.ready, 'number', 'feature instance reaches ready');
	for (const key of FEATURE_KEYS) assert.equal(typeof FEATURE.methods[key], 'function', `the feature loader binds ${key}`);
});

// the refusal check loads a fresh Systems Deva instance from the same file, so it starts from a clean state.
// onInit runs the agent license check, so a bad agent VLA stops the Deva before it goes active.
test('systems refuses to start with a bad agent VLA', async () => {
	if (FEATURE._active) await FEATURE.stop();
	const {default: REFUSE} = await import('./index.js?refuse');
	const prompts = [];
	REFUSE.listen('devacore:prompt', packet => prompts.push(packet.text));
	const result = await REFUSE.init(client({uid: 'bad'}));
	assert.equal(result, REFUSE._messages.checkVLA, 'init answers with the invalid VLA message');
	assert.ok(prompts.includes(REFUSE._messages.checkVLA), 'core prompts the invalid VLA message');
	assert.equal(REFUSE._active, false, 'the Deva stays offline');
});
