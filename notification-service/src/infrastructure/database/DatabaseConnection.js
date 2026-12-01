import pg from 'pg';

const { Pool, Client } = pg;

export class DatabaseConnection {
  constructor(configuration) {
    this.configuration = configuration;
    this.pool = null;
  }

  async initialize() {
    const admin = new Client({
      host: this.configuration.host,
      port: this.configuration.port,
      user: this.configuration.user,
      password: this.configuration.password,
      database: this.configuration.adminDatabase
    });

    await admin.connect();
    const databaseName = this.configuration.notificationsDatabase;
    const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [databaseName]);
    if (!exists.rowCount) {
      await admin.query(`CREATE DATABASE "${databaseName.replace(/"/g, '""')}"`);
    }
    await admin.end();

    this.pool = new Pool({
      host: this.configuration.host,
      port: this.configuration.port,
      user: this.configuration.user,
      password: this.configuration.password,
      database: databaseName,
      max: 10
    });

    await this.createSchema();
  }

  async createSchema() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id UUID PRIMARY KEY,
        event_id VARCHAR(160) NOT NULL,
        recipient_role VARCHAR(32) NOT NULL,
        event_type VARCHAR(64) NOT NULL,
        title VARCHAR(200) NOT NULL,
        message TEXT NOT NULL,
        entity_type VARCHAR(64),
        entity_id VARCHAR(160),
        payload JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        read_at TIMESTAMPTZ,
        CONSTRAINT uq_notifications_event_role UNIQUE (event_id, recipient_role)
      );
      CREATE INDEX IF NOT EXISTS idx_notifications_role_created
        ON notifications (recipient_role, created_at DESC);
      CREATE TABLE IF NOT EXISTS notification_reads (
        notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
        user_id VARCHAR(160) NOT NULL,
        read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (notification_id, user_id)
      );
      CREATE INDEX IF NOT EXISTS idx_notification_reads_user
        ON notification_reads (user_id, read_at);
    `);
  }

  async close() {
    if (this.pool) await this.pool.end();
  }
}
