import test from 'node:test';
import assert from 'node:assert/strict';
import { toNotification } from '../src/events.js';

test('maps application creation to an administrator notification', () => {
  const result = toNotification({
    eventId: 'event-1', eventType: 'APP_CREATED', entityName: 'Calendar',
    entityType: 'APPLICATION', entityId: '42', payload: { app: 'Calendar' }
  });
  assert.equal(result.eventId, 'event-1');
  assert.equal(result.recipientRole, 'ADMIN');
  assert.equal(result.title, 'New application added');
  assert.match(result.message, /Calendar/);
  assert.equal(result.entityId, '42');
});

test('maps application deletion to a user notification', () => {
  const result = toNotification({ type: 'app_deleted', entityName: 'Maps' });
  assert.equal(result.recipientRole, 'USER');
  assert.equal(result.eventType, 'APP_DELETED');
  assert.match(result.message, /Maps/);
});

test('supports EDA and model lifecycle events', () => {
  assert.equal(toNotification({ eventType: 'EDA_CREATED' }).recipientRole, 'ADMIN');
  assert.match(toNotification({ eventType: 'MODEL_PUBLISHED', payload: { task: 'regression' } }).message, /regression/);
  assert.equal(toNotification({ eventType: 'MODEL_DELETED' }).recipientRole, 'USER');
});

test('ignores unknown or missing event types', () => {
  assert.equal(toNotification({ eventType: 'UNSUPPORTED' }), null);
  assert.equal(toNotification({}), null);
});

test('uses safe fallback labels when optional event fields are absent', () => {
  const result = toNotification({ eventType: 'APP_UPDATED' });
  assert.match(result.message, /application/);
  assert.deepEqual(result.payload, {});
});
