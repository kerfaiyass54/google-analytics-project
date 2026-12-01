export class ErrorHandler {
  static handle(error, _req, res, _next) {
    console.error(error);
    res.status(500).json({ message: 'Notification service request failed.' });
  }
}
