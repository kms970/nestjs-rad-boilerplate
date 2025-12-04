/**
 * Configuration Schema
 * Centralized configuration with environment variable validation
 */

export default () => ({
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  apiPrefix: process.env.API_PREFIX || 'api/v1',

  database: {
    url: process.env.DATABASE_URL,
  },

  auth: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
    },
    apple: {
      clientId: process.env.APPLE_CLIENT_ID, // Your app's bundle ID (e.g., com.yourcompany.yourapp)
    },
  },

  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'access-secret-key',
    accessExpiration: process.env.JWT_ACCESS_EXPIRATION || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'refresh-secret-key',
    refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '7d',
  },

  throttle: {
    ttl: parseInt(process.env.THROTTLE_TTL || '60', 10),
    limit: parseInt(process.env.THROTTLE_LIMIT || '10', 10),
  },

  cors: {
    origins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
  },

  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },

  payment: {
    google: {
      packageName: process.env.GOOGLE_PACKAGE_NAME,
      serviceAccountPath: process.env.GOOGLE_SERVICE_ACCOUNT_PATH,
    },
    apple: {
      sharedSecret: process.env.APPLE_SHARED_SECRET,
    },
  },
});
