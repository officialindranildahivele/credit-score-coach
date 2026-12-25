import assert from 'node:assert/strict';
import test from 'node:test';
import { countDone } from '../src/lib/progress.js';

const todo = { status: 'todo' };
const done = { status: 'done' };

test('an empty plan has 0 done', () => assert.equal(countDone([]), 0));
test('nothing done yet', () => assert.equal(countDone([todo, todo]), 0));
test('counts only the done ones', () => assert.equal(countDone([done, todo, done]), 2));
test('everything done', () => assert.equal(countDone([done, done, done]), 3));
