#!/usr/bin/env -S gjs -m
// SPDX-License-Identifier: GPL-2.0-or-later

// Unit tests for effects/shader_source.js. Run with: make test-effects

import System from 'system';

import { setShaderSource } from '../effects/shader_source.js';

let failures = 0;
let passes = 0;

const check = (name, fn) => {
  try {
    fn();
    passes++;
    print(`ok   ${name}`);
  } catch (e) {
    failures++;
    print(`FAIL ${name}: ${e.message}`);
  }
};

const assertEqual = (actual, expected, what) => {
  if (actual !== expected)
    throw new Error(`${what}: expected ${expected}, got ${actual}`);
};

// GNOME <= 50: the effect exposes set_shader_source.
const makeEffectWithShaderSource = () => {
  const calls = [];
  return {
    calls,
    set_shader_source(src) {
      calls.push(src);
    },
  };
};

// GNOME 51: the method is gone entirely.
const makeEffectWithoutShaderSource = () => ({});

check('applies source when set_shader_source exists', () => {
  const effect = makeEffectWithShaderSource();
  const applied = setShaderSource(effect, 'void main() {}');
  assertEqual(applied, true, 'return value');
  assertEqual(effect.calls.length, 1, 'call count');
  assertEqual(effect.calls[0], 'void main() {}', 'source passed');
});

check('does not throw when set_shader_source is missing (GNOME 51)', () => {
  const effect = makeEffectWithoutShaderSource();
  const applied = setShaderSource(effect, 'void main() {}');
  assertEqual(applied, false, 'return value');
});

check('skips the call when there is no source', () => {
  const effect = makeEffectWithShaderSource();
  assertEqual(setShaderSource(effect, null), false, 'null source return');
  assertEqual(setShaderSource(effect, undefined), false, 'undefined source return');
  assertEqual(setShaderSource(effect, ''), false, 'empty source return');
  assertEqual(effect.calls.length, 0, 'call count');
});

check('skips the call when source is missing and method is absent', () => {
  const effect = makeEffectWithoutShaderSource();
  assertEqual(setShaderSource(effect, null), false, 'return value');
});

check('does not treat a non-function property as the method', () => {
  const effect = { set_shader_source: 'not a function' };
  assertEqual(setShaderSource(effect, 'src'), false, 'return value');
});

print(`\n${passes} passed, ${failures} failed`);
if (failures > 0) System.exit(1);
