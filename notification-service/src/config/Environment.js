export class Environment {
  constructor(source = {}) {
    this.port = Number(source.PORT || 8030);
    this.corsOrigins = (source.CORS_ORIGINS || 'http://localhost:4200').split(',');
    this.database = {
      host: source.POSTGRES_HOST || 'localhost',
      port: Number(source.POSTGRES_PORT || 5540),
      user: source.POSTGRES_USER || 'postgres',
      password: source.POSTGRES_PASSWORD || 'postgres',
      adminDatabase: source.POSTGRES_ADMIN_DB || 'postgres',
      notificationsDatabase: source.NOTIFICATIONS_DB || 'notifications_db'
    };
    this.kafka = {
      bootstrapServers: (source.KAFKA_BOOTSTRAP_SERVERS || 'localhost:9099').split(','),
      topics: (source.KAFKA_NOTIFICATION_TOPICS || 'application-events,eda-events,evaluation-events,model-events')
        .split(',')
        .map(topic => topic.trim())
        .filter(Boolean),
      groupId: source.KAFKA_NOTIFICATION_GROUP || 'analytics-notifications-v1'
    };
    this.keycloak = {
      issuer: source.KEYCLOAK_ISSUER || 'http://localhost:8280/realms/google-analytics',
      jwksUrl: source.KEYCLOAK_JWKS_URL || 'http://localhost:8280/realms/google-analytics/protocol/openid-connect/certs'
    };
  }
}
