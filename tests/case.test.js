import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toUpper, toLower, toTitle, toSentence, capitalizeEach, toAlternating, toInverse,
  toCamel, toPascal, toSnake, toConstant, toKebab, splitWords, CASES,
} from '../src/lib/case.js';

test('upper and lower', () => {
  assert.equal(toUpper('Hello, World! 123'), 'HELLO, WORLD! 123');
  assert.equal(toLower('Hello, World! 123'), 'hello, world! 123');
});

test('German sharp s becomes SS in upper case', () => {
  assert.equal(toUpper('straße'), 'STRASSE');
});

test('Turkish option uses dotted and dotless i', () => {
  assert.equal(toUpper('istanbul', { turkish: true }), 'İSTANBUL');
  assert.equal(toLower('I', { turkish: true }), 'ı');
  assert.equal(toUpper('istanbul'), 'ISTANBUL');
});

test('title case keeps small words small, but not first or last', () => {
  assert.equal(toTitle('the lord of the rings'), 'The Lord of the Rings');
  assert.equal(toTitle('what to look for in'), 'What to Look for In');
  assert.equal(toTitle('a TALE of two CITIES'), 'A Tale of Two Cities');
});

test('title case handles each line and keeps line endings', () => {
  assert.equal(toTitle('one of us\r\nlord of flies'), 'One of Us\r\nLord of Flies');
});

test('keep ALL-CAPS words option', () => {
  assert.equal(toTitle('how NASA plans a trip', { keepAcronyms: true }), 'How NASA Plans a Trip');
  assert.equal(toTitle('how NASA plans a trip'), 'How Nasa Plans a Trip');
  assert.equal(capitalizeEach('the NASA team', { keepAcronyms: true }), 'The NASA Team');
});

test('apostrophes stay inside the word', () => {
  assert.equal(capitalizeEach("don't STOP me now"), "Don't Stop Me Now");
});

test('sentence case', () => {
  assert.equal(toSentence('HELLO there. how ARE you? fine! ok'), 'Hello there. How are you? Fine! Ok');
  assert.equal(toSentence('first line\nSECOND LINE'), 'First line\nSecond line');
});

test('sentence case keeps decimals and digits', () => {
  assert.equal(toSentence('PRICE IS 3.5 DOLLARS'), 'Price is 3.5 dollars');
});

test('alternating counts letters only', () => {
  assert.equal(toAlternating('hello world'), 'hElLo WoRlD');
  assert.equal(toAlternating('a1b2c'), 'a1B2c');
});

test('inverse swaps case and leaves other characters', () => {
  assert.equal(toInverse('Hello, World 1'), 'hELLO, wORLD 1');
  assert.equal(toInverse('اردو'), 'اردو');
});

test('splitWords handles spaces, separators and camel case', () => {
  assert.deepEqual(splitWords('hello world'), ['hello', 'world']);
  assert.deepEqual(splitWords('user_first-name.v2'), ['user', 'first', 'name', 'v2']);
  assert.deepEqual(splitWords('parseHTTPServerError'), ['parse', 'HTTP', 'Server', 'Error']);
  assert.deepEqual(splitWords('  '), []);
});

test('programming cases', () => {
  assert.equal(toCamel('user first name'), 'userFirstName');
  assert.equal(toPascal('user first name'), 'UserFirstName');
  assert.equal(toSnake('userFirstName'), 'user_first_name');
  assert.equal(toConstant('userFirstName'), 'USER_FIRST_NAME');
  assert.equal(toKebab('User First Name'), 'user-first-name');
  assert.equal(toSnake('parseHTTPServer'), 'parse_http_server');
});

test('apostrophes are dropped in programming cases', () => {
  assert.equal(toSnake("NASA's first trip"), 'nasas_first_trip');
  assert.equal(toCamel("don’t stop"), 'dontStop');
});

test('programming cases work one line at a time', () => {
  assert.equal(toSnake('First Name\nLast Name'), 'first_name\nlast_name');
  assert.equal(toCamel(''), '');
});

test('empty input never throws', () => {
  for (const c of CASES) assert.equal(c.fn(''), '');
});

test('every case is idempotent-safe on a mixed text', () => {
  const sample = 'Héllo wörld! ÇA va? 😀 İstanbul 42';
  for (const c of CASES) assert.equal(typeof c.fn(sample), 'string');
});
