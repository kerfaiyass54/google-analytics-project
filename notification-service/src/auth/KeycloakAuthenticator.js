import { createRemoteJWKSet, jwtVerify } from 'jose';

export class KeycloakAuthenticator {
  constructor(configuration) {
    this.issuer = configuration.issuer;
    this.jwks = createRemoteJWKSet(new URL(configuration.jwksUrl));
  }

  middleware = async (req, res, next) => {
    try {
      const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
      if (!token) return res.status(401).json({ message: 'Bearer token required.' });

      const { payload } = await jwtVerify(token, this.jwks, { issuer: this.issuer });
      const realmRoles = payload.realm_access?.roles || [];
      const clientRoles = payload.resource_access?.['google-analytics-api']?.roles || [];
      const roles = [...new Set([...realmRoles, ...clientRoles].map(role => String(role).toUpperCase()))];
      const role = roles.includes('ADMIN') ? 'ADMIN' : roles.includes('USER') ? 'USER' : null;

      if (!role) return res.status(403).json({ message: 'A supported application role is required.' });
      req.identity = { userId: String(payload.sub), role };
      next();
    } catch {
      return res.status(401).json({ message: 'Invalid or expired access token.' });
    }
  };
}
