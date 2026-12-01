import { Kafka } from 'kafkajs';
import { randomUUID } from 'node:crypto';
import { pool } from './db.js';
import { toNotification } from './events.js';

const topics = (process.env.KAFKA_NOTIFICATION_TOPICS || 'application-events,eda-events,evaluation-events,model-events')
  .split(',').map(value => value.trim()).filter(Boolean);
const kafka = new Kafka({
  clientId: 'analytics-notification-service',
  brokers: (process.env.KAFKA_BOOTSTRAP_SERVERS || 'localhost:9099').split(',')
});
const consumer = kafka.consumer({ groupId: process.env.KAFKA_NOTIFICATION_GROUP || 'analytics-notifications-v1' });

async function persist(event) {
  const notification = toNotification(event);
  if (!notification) return;
  await pool.query(
    `INSERT INTO notifications
      (id, event_id, recipient_role, event_type, title, message, entity_type, entity_id, payload, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,COALESCE($10::timestamptz,NOW()))
     ON CONFLICT (event_id, recipient_role) DO NOTHING`,
    [randomUUID(), notification.eventId || randomUUID(), notification.recipientRole,
      notification.eventType, notification.title, notification.message,
      notification.entityType, notification.entityId, JSON.stringify(notification.payload),
      notification.createdAt]
  );
}

export async function startConsumer() {
  while (true) {
    try { await consumer.connect(); break; }
    catch (error) {
      console.error('Kafka is not ready yet; retrying in 5 seconds.', error.message);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
  for (const topic of topics) await consumer.subscribe({ topic, fromBeginning: false });
  await consumer.run({
    eachMessage: async ({ message }) => {
      if (!message.value) return;
      const event = JSON.parse(message.value.toString());
      await persist(event);
    }
  });
  console.info('Notification consumer subscribed:', topics.join(', '));
}
