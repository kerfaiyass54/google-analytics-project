export class NotificationRepository {
  constructor(database) {
    this.database = database;
  }

  getPool() {
    return this.database.pool;
  }

  async findByRecipient(role, userId, limit, unreadOnly) {
    const result = await this.getPool().query(
      `SELECT n.id, n.event_id, n.event_type, n.title, n.message, n.entity_type, n.entity_id,
              n.payload, n.created_at, r.read_at
       FROM notifications n
       LEFT JOIN notification_reads r ON r.notification_id = n.id AND r.user_id = $2
       WHERE n.recipient_role = $1 ${unreadOnly ? 'AND r.read_at IS NULL' : ''}
       ORDER BY n.created_at DESC LIMIT $3`,
      [role, userId, limit]
    );
    return result.rows;
  }

  async countUnread(role, userId) {
    const result = await this.getPool().query(
      `SELECT COUNT(*)::int AS count
       FROM notifications n
       WHERE n.recipient_role=$1
         AND NOT EXISTS (
           SELECT 1 FROM notification_reads r
           WHERE r.notification_id=n.id AND r.user_id=$2
         )`,
      [role, userId]
    );
    return result.rows[0];
  }

  async markRead(notificationId, role, userId) {
    const exists = await this.getPool().query(
      'SELECT id FROM notifications WHERE id=$1 AND recipient_role=$2',
      [notificationId, role]
    );
    if (!exists.rowCount) return null;

    const result = await this.getPool().query(
      `INSERT INTO notification_reads (notification_id, user_id) VALUES ($1,$2)
       ON CONFLICT (notification_id,user_id) DO UPDATE SET read_at=notification_reads.read_at
       RETURNING notification_id AS id, read_at`,
      [notificationId, userId]
    );
    return result.rows[0];
  }

  async markAllRead(role, userId) {
    const result = await this.getPool().query(
      `INSERT INTO notification_reads (notification_id,user_id)
       SELECT n.id,$2 FROM notifications n
       WHERE n.recipient_role=$1
         AND NOT EXISTS (
           SELECT 1 FROM notification_reads r
           WHERE r.notification_id=n.id AND r.user_id=$2
         )
       ON CONFLICT (notification_id,user_id) DO NOTHING`,
      [role, userId]
    );
    return result.rowCount;
  }

  async persist(notification) {
    await this.getPool().query(
      `INSERT INTO notifications
        (id, event_id, recipient_role, event_type, title, message, entity_type, entity_id, payload, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,COALESCE($10::timestamptz,NOW()))
       ON CONFLICT (event_id, recipient_role) DO NOTHING`,
      [
        notification.id,
        notification.eventId,
        notification.recipientRole,
        notification.eventType,
        notification.title,
        notification.message,
        notification.entityType,
        notification.entityId,
        JSON.stringify(notification.payload),
        notification.occurredAt
      ]
    );
  }
}
