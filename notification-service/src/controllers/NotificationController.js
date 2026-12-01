export class NotificationController {
  constructor(service) {
    this.service = service;
  }

  list = async (req, res, next) => {
    try {
      res.json(await this.service.list(req.identity, req.query));
    } catch (error) {
      next(error);
    }
  };

  unreadCount = async (req, res, next) => {
    try {
      res.json(await this.service.unreadCount(req.identity));
    } catch (error) {
      next(error);
    }
  };

  markRead = async (req, res, next) => {
    try {
      const notification = await this.service.markRead(req.params.id, req.identity);
      if (!notification) return res.status(404).json({ message: 'Notification not found.' });
      res.json(notification);
    } catch (error) {
      next(error);
    }
  };

  markAllRead = async (req, res, next) => {
    try {
      res.json(await this.service.markAllRead(req.identity));
    } catch (error) {
      next(error);
    }
  };
}
