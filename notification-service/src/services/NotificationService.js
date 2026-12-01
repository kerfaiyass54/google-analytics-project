import { randomUUID } from 'node:crypto';

export class NotificationService {
  constructor(repository) {
    this.repository = repository;
  }

  async list(identity, query) {
    const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);
    const unreadOnly = query.unread === 'true';
    return this.repository.findByRecipient(identity.role, identity.userId, limit, unreadOnly);
  }

  async unreadCount(identity) {
    return this.repository.countUnread(identity.role, identity.userId);
  }

  async markRead(notificationId, identity) {
    return this.repository.markRead(notificationId, identity.role, identity.userId);
  }

  async markAllRead(identity) {
    const updated = await this.repository.markAllRead(identity.role, identity.userId);
    return { updated };
  }

  async persistEvent(event) {
    const eventType = String(event.eventType || event.type || '').toUpperCase();
    const definition = this.getDefinition(eventType);
    if (!definition) return;

    await this.repository.persist({
      id: randomUUID(),
      eventId: String(event.eventId || event.id || randomUUID()),
      recipientRole: definition.role,
      eventType,
      title: definition.title,
      message: definition.message(event),
      entityType: event.entityType || null,
      entityId: event.entityId || null,
      payload: event.payload || {},
      occurredAt: event.occurredAt || event.createdAt || null
    });
  }

  getDefinition(eventType) {
    const entityName = event => event.entityName || event.payload?.app || 'application';
    const definitions = {
      APP_CREATED: { role: 'ADMIN', title: 'New application added', message: event => `A new application "${entityName(event)}" was added.` },
      APP_UPDATED: { role: 'ADMIN', title: 'Application updated', message: event => `Application "${entityName(event)}" was updated.` },
      APP_DELETED: { role: 'USER', title: 'Application removed', message: event => `Application "${entityName(event)}" is no longer available.` },
      EDA_CREATED: { role: 'ADMIN', title: 'New EDA analysis completed', message: event => `A new EDA analysis was created (${event.entityId || 'new analysis'}).` },
      MODEL_PUBLISHED: { role: 'USER', title: 'New prediction model available', message: event => `A new ${event.payload?.task || 'prediction'} model is now available.` },
      MODEL_DELETED: { role: 'USER', title: 'Prediction model removed', message: event => `A prediction model (${event.entityId || 'model'}) was removed.` }
    };
    return definitions[eventType];
  }
}
