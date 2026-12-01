import { Kafka } from 'kafkajs';

export class NotificationKafkaConsumer {
  constructor(configuration, service) {
    this.configuration = configuration;
    this.service = service;
    this.kafka = new Kafka({
      clientId: 'analytics-notification-service',
      brokers: configuration.bootstrapServers
    });
    this.consumer = this.kafka.consumer({ groupId: configuration.groupId });
  }

  async start() {
    await this.connect();
    for (const topic of this.configuration.topics) {
      await this.consumer.subscribe({ topic, fromBeginning: false });
    }
    await this.consumer.run({
      eachMessage: async ({ message }) => {
        if (!message.value) return;
        const event = JSON.parse(message.value.toString());
        await this.service.persistEvent(event);
      }
    });
    console.info('Notification consumer subscribed:', this.configuration.topics.join(', '));
  }

  async connect() {
    while (true) {
      try {
        await this.consumer.connect();
        return;
      } catch (error) {
        console.error('Kafka is not ready yet; retrying in 5 seconds.', error.message);
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
  }

  async stop() {
    await this.consumer.disconnect();
  }
}
