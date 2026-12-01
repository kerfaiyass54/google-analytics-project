import express from 'express';
import cors from 'cors';
import { DatabaseConnection } from '../infrastructure/database/DatabaseConnection.js';
import { NotificationRepository } from '../repositories/NotificationRepository.js';
import { NotificationService } from '../services/NotificationService.js';
import { NotificationController } from '../controllers/NotificationController.js';
import { HealthController } from '../controllers/HealthController.js';
import { KeycloakAuthenticator } from '../auth/KeycloakAuthenticator.js';
import { NotificationKafkaConsumer } from '../infrastructure/messaging/NotificationKafkaConsumer.js';
import { ErrorHandler } from '../middleware/ErrorHandler.js';

export class Application {
  constructor(environment) {
    this.environment = environment;
    this.database = new DatabaseConnection(environment.database);
    this.repository = new NotificationRepository(this.database);
    this.notificationService = new NotificationService(this.repository);
    this.notificationController = new NotificationController(this.notificationService);
    this.healthController = new HealthController(this.database);
    this.authenticator = new KeycloakAuthenticator(environment.keycloak);
    this.kafkaConsumer = new NotificationKafkaConsumer(environment.kafka, this.notificationService);
    this.app = express();
  }

  configure() {
    this.app.use(cors({
      origin: this.environment.corsOrigins,
      credentials: true
    }));
    this.app.use(express.json());
    this.app.get('/health', this.healthController.status);

    this.app.use('/api/notifications', this.authenticator.middleware);
    this.app.get('/api/notifications', this.notificationController.list);
    this.app.get('/api/notifications/unread-count', this.notificationController.unreadCount);
    this.app.patch('/api/notifications/:id/read', this.notificationController.markRead);
    this.app.patch('/api/notifications/read-all', this.notificationController.markAllRead);
    this.app.use(ErrorHandler.handle);
  }

  async start() {
    await this.database.initialize();
    this.configure();
    this.server = this.app.listen(this.environment.port, '0.0.0.0', () => {
      console.info(`Notification service listening on ${this.environment.port}`);
    });
    this.kafkaConsumer.start().catch(error => {
      console.error('Kafka consumer stopped:', error);
    });
    this.registerShutdownHandlers();
  }

  registerShutdownHandlers() {
    const shutdown = async () => {
      await this.kafkaConsumer.stop();
      await new Promise(resolve => this.server.close(resolve));
      await this.database.close();
      process.exit(0);
    };
    process.once('SIGTERM', shutdown);
    process.once('SIGINT', shutdown);
  }
}
