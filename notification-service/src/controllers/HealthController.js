export class HealthController {
  constructor(database) {
    this.database = database;
  }

  status = async (_req, res) => {
    try {
      await this.database.pool.query('SELECT 1');
      res.json({ status: 'UP', database: 'connected' });
    } catch {
      res.status(503).json({ status: 'DOWN' });
    }
  };
}
