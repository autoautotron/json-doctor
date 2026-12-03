'use strict';
const assert = require('assert');
const { doctor, fix, diagnose } = require('../src/index');

// valid passes untouched
assert.deepStrictEqual(doctor('{"a":1}'), { ok: true, value: { a: 1 }, issues: [] });

// trailing comma fixed
{ const r = doctor('{"a":1,}'); assert.ok(r.ok && r.wasBroken); assert.deepStrictEqual(r.value, { a: 1 }); }

// single quotes fixed
{ const r = doctor("{'a':1}"); assert.deepStrictEqual(r.value, { a: 1 }); }

// unquoted keys fixed
{ const r = doctor('{a:1,b:2}'); assert.deepStrictEqual(r.value, { a: 1, b: 2 }); }

// comments stripped
{ const r = doctor('{ // hi\n "a":1 /* x */ }'); assert.deepStrictEqual(r.value, { a: 1 }); }

// NaN/Infinity/undefined -> null
{ const r = doctor('{"a":NaN,"b":Infinity,"c":undefined}'); assert.deepStrictEqual(r.value, { a: null, b: null, c: null }); }

// combined mess
{ const r = doctor("{ name: 'Bob', tags: ['x','y',], score: NaN, // c\n }");
  assert.deepStrictEqual(r.value, { name: 'Bob', tags: ['x','y'], score: null }); }

// diagnose lists issues
{ const d = diagnose("{a:'x',}"); assert.ok(d.includes('single-quotes') && d.includes('unquoted-keys') && d.includes('trailing-commas')); }

// genuinely broken stays broken
{ const r = doctor('{"a":'); assert.strictEqual(r.ok, false); }

// inner double quotes inside single-quoted string survive
{ const r = doctor("{msg:'say \"hi\"'}"); assert.strictEqual(r.value.msg, 'say "hi"'); }

console.log('all 10 test groups passed');
