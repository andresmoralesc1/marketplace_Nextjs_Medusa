// Medusa v2 Configuration - Marketplace Backend
// =============================================

const config = {
  projectConfig: {
    // Conexiones a bases de datos y caché
    database: {
      client: "postgres",
      connectionUrl: process.env.DATABASE_URL,
      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000,
      },
      ssl: process.env.DB_USE_SSL === "true" ? { rejectUnauthorized: false } : false,
    },

    redis: {
      url: process.env.REDIS_URL,
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      connectTimeout: 10000,
    },

    // Puerto y entorno
    server: {
      port: parseInt(process.env.PORT) || 9000,
      nodeEnv: process.env.NODE_ENV || "development",
      sessionSecret: process.env.COOKIES_SECRET,
    },

    // CORS - Configuración CRÍTICA para Vercel
    cors: {
      // Admin Dashboard (Next.js en Vercel)
      adminCors: [
        process.env.ADMIN_CORS || "https://medusa-marketplace.vercel.app",
        "http://localhost:8000", // Admin local
      ].filter(Boolean),

      // Storefront (puede ser otro dominio o localhost)
      storeCors: [
        process.env.STORE_CORS || "https://medusa-marketplace.vercel.app",
        "http://localhost:3000", // Storefront local
      ].filter(Boolean),

      // Configuración de cookies
      cookieOptions: {
        domain: process.env.COOKIE_DOMAIN || undefined,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000, // 24 horas
      },
    },
  },

  // Plugins del sistema
  plugins: [
    // Redis para caching y eventos
    {
      resolve: "@medusajs/medusa-redis",
      options: {
        redisUrl: process.env.REDIS_URL,
        poolSize: 10,
      },
    },

    // Scheduler para jobs (crítico para producción)
    {
      resolve: "@medusajs/medusa-scheduler",
      options: {
        redisUrl: process.env.REDIS_URL,
        prefix: "medusa_jobs",
        catchHealthCheckFailures: true,
      },
    },

    // S3 para archivos/imágenes (ej: AWS S3, MinIO, DigitalOcean Spaces)
    {
      resolve: "@medusajs/file-provider-s3",
      options: {
        region: process.env.S3_REGION || "us-east-1",
        bucket: process.env.S3_BUCKET,
        access_key_id: process.env.S3_ACCESS_KEY,
        secret_access_key: process.env.S3_SECRET_KEY,
        endpoint: process.env.S3_ENDPOINT, // Opcional: para MinIO/DigitalOcean Spaces
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
      },
    },
  ],

  // Feature flags para Medusa v2
  featureFlags: {
    // Formas de pago personalizadas
    payment_collections: true,
    // Nuevos flujos de order/editing
    order_editing: true,
    // Metrics y analytics
    analytics: true,
  },

  // JWT Configuration
  jwtSecret: process.env.JWT_SECRET,
  cookieSecret: process.env.COOKIES_SECRET,

  // Upload de archivos (límites)
  uploads: {
    limit: 10 * 1024 * 1024, // 10MB
    allowedOrigins: [
      process.env.ADMIN_CORS,
      process.env.STORE_CORS,
    ].filter(Boolean),
  },
};

module.exports = config;