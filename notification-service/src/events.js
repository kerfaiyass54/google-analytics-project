const definitions = {
  APP_CREATED: { role: 'ADMIN', title: 'New application added', message: e => `A new application "${e.entityName || e.payload?.app || 'application'}" was added.` },
  APP_UPDATED: { role: 'ADMIN', title: 'Application updated', message: e => `Application "${e.entityName || e.payload?.app || 'application'}" was updated.` },
  APP_DELETED: { role: 'USER', title: 'Application removed', message: e => `Application "${e.entityName || e.payload?.app || 'application'}" is no longer available.` },
  EDA_CREATED: { role: 'ADMIN', title: 'New EDA analysis completed', message: e => `A new EDA analysis was created (${e.entityId || 'new analysis'}).` },
  MODEL_PUBLISHED: { role: 'USER', title: 'New prediction model available', message: e => `A new ${e.payload?.task || 'prediction'} model is now available.` },
  MODEL_DELETED: { role: 'USER', title: 'Prediction model removed', message: e => `A prediction model (${e.entityId || 'model'}) was removed.` }
};

export function toNotification(event) {
  const type = String(event?.eventType || event?.type || '').toUpperCase();
  const definition = definitions[type];
  if (!definition) return null;
  return {
    eventId: String(event.eventId || event.id || ''),
    recipientRole: definition.role,
    eventType: type,
    title: definition.title,
    message: definition.message(event),
    entityType: event.entityType || null,
    entityId: event.entityId || null,
    payload: event.payload || {},
    createdAt: event.occurredAt || event.createdAt || null
  };
}
