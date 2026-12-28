import test from 'node:test';
import assert from 'node:assert/strict';
import { getToken, setToken } from '../src/api/token.js';
import { serializeCSVCell } from '../src/utils/csv.js';

test('access tokens are held in memory and can be cleared', () => {
  setToken(null);
  assert.equal(getToken(), null);

  setToken('access-token');
  assert.equal(getToken(), 'access-token');

  setToken(null);
  assert.equal(getToken(), null);
});

test('CSV serialization neutralizes spreadsheet formula prefixes', () => {
  for (const prefix of ['=', '+', '-', '@', '\t=', '\n=', '\r=', ' \t=']) {
    assert.equal(serializeCSVCell(`${prefix}1+1`), `"'${prefix}1+1"`);
  }
});

test('CSV serialization still quotes values and escapes embedded quotes', () => {
  assert.equal(serializeCSVCell('ordinary, value'), '"ordinary, value"');
  assert.equal(serializeCSVCell('name "quoted"'), '"name ""quoted"""');
});
