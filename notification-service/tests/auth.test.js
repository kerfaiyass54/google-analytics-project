import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveRole } from '../src/auth.js';

test('resolves an administrator role from realm roles', () => {
  assert.equal(resolveRole({ realm_access: { roles: ['ADMIN'] } }), 'ADMIN');
});

test('resolves a user role from client roles', () => {
  assert.equal(resolveRole({ resource_access: { 'google-analytics-api': { roles: ['USER'] } } }), 'USER');
});

test('administrator role takes precedence over user role', () => {
  assert.equal(resolveRole({ realm_access: { roles: ['USER', 'ADMIN'] } }), 'ADMIN');
});

test('normalizes role names and removes duplicate role sources', () => {
  assert.equal(resolveRole({ realm_access: { roles: ['user'] } }), 'USER');
});

test('rejects payloads without a supported role', () => {
  assert.equal(resolveRole({ realm_access: { roles: ['OFFLINE_ACCESS'] } }), null);
  assert.equal(resolveRole({}), null);
});
