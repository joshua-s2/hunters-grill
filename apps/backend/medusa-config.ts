import { loadEnv, defineConfig } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const REDIS_URL = process.env.REDIS_URL
const STRIPE_API_KEY = process.env.STRIPE_API_KEY

// Redis-backed infrastructure modules. Used whenever REDIS_URL is set
// (local Docker and production); without it Medusa falls back to in-memory.
const redisModules = REDIS_URL
  ? [
      {
        resolve: "@medusajs/medusa/event-bus-redis",
        options: {
          redisUrl: REDIS_URL,
          jobOptions: { attempts: 3, removeOnComplete: { age: 3600 } },
        },
      },
      {
        resolve: "@medusajs/medusa/workflow-engine-redis",
        options: {
          redis: { redisUrl: REDIS_URL },
        },
      },
      {
        resolve: "@medusajs/medusa/locking",
        options: {
          providers: [
            {
              resolve: "@medusajs/medusa/locking-redis",
              id: "locking-redis",
              is_default: true,
              options: { redisUrl: REDIS_URL },
            },
          ],
        },
      },
    ]
  : []

// Stripe handles cards, Apple Pay, Google Pay, PayPal and Pay by Bank.
const paymentModules = STRIPE_API_KEY
  ? [
      {
        resolve: "@medusajs/medusa/payment",
        options: {
          providers: [
            {
              resolve: "@medusajs/medusa/payment-stripe",
              id: "stripe",
              options: {
                apiKey: STRIPE_API_KEY,
                webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
                // Checkout only holds the money. The order-placed-capture-payment
                // subscriber takes it once the order exists. The exception is Pay
                // by Bank, which can't be held (see STRIPE_SESSION_DATA below).
                capture: false,
                // The storefront asks for specific methods (STRIPE_SESSION_DATA in
                // apps/storefront/src/lib/constants.tsx), and Stripe refuses
                // a list combined with automatic methods.
                automaticPaymentMethods: false,
                paymentDescription: "The Hunters' Grill order",
              },
            },
          ],
        },
      },
    ]
  : []

// Product images. Production keeps them in Cloudflare R2, which speaks the S3
// API. Without S3_BUCKET they're saved on disk and served from /static, which
// is what local development (and a server without R2) uses.
const fileModule = {
  resolve: "@medusajs/medusa/file",
  options: {
    providers: [
      process.env.S3_BUCKET
        ? {
            resolve: "@medusajs/medusa/file-s3",
            id: "s3",
            options: {
              bucket: process.env.S3_BUCKET,
              endpoint: process.env.S3_ENDPOINT,
              region: process.env.S3_REGION || "auto",
              access_key_id: process.env.S3_ACCESS_KEY_ID,
              secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
              // The bucket's public address, e.g. https://images.thehuntersgrill.co.uk
              file_url: process.env.S3_FILE_URL,
              // R2 has no per-file permissions: the bucket is public or not.
              acl: false,
            },
          }
        : {
            resolve: "@medusajs/medusa/file-local",
            id: "local",
            options: {
              backend_url: `${process.env.MEDUSA_PUBLIC_URL || "http://localhost:9000"}/static`,
            },
          },
    ],
  },
}

// Order emails. Without RESEND_API_KEY they are saved in apps/backend/.emails
// instead of sent, which is what local development wants.
const notificationModule = {
  resolve: "@medusajs/medusa/notification",
  options: {
    providers: [
      {
        resolve: "./src/modules/email",
        id: "email",
        options: {
          channels: ["email"],
          api_key: process.env.RESEND_API_KEY,
          from:
            process.env.EMAIL_FROM ||
            "The Hunters' Grill <orders@thehuntersgrill.co.uk>",
          reply_to: process.env.EMAIL_REPLY_TO,
          storefront_url: process.env.STOREFRONT_URL || "http://localhost:8000",
        },
      },
      {
        // New-order alerts on the staff's phones, through the ntfy app.
        resolve: "./src/modules/ntfy",
        id: "ntfy",
        options: {
          channels: ["push"],
          server_url: process.env.NTFY_URL || "https://ntfy.sh",
          topic: process.env.NTFY_TOPIC,
          access_token: process.env.NTFY_TOKEN,
          admin_url: process.env.ADMIN_URL || "http://localhost:9000/app",
        },
      },
    ],
  },
}

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    // Medusa removes ssl_mode from the URL after its first connection, so
    // the migration lock connection then assumes SSL and stalls against a
    // Postgres without it (the production Docker one). Say so explicitly.
    databaseDriverOptions: /[?&]ssl_mode=disable(&|$)/i.test(
      process.env.DATABASE_URL ?? ""
    )
      ? { connection: { ssl: false } }
      : undefined,
    redisUrl: REDIS_URL,
    // "shared" locally; production runs one "server" and one "worker" container.
    workerMode: (process.env.MEDUSA_WORKER_MODE || "shared") as
      | "shared"
      | "worker"
      | "server",
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
  admin: {
    // The worker container and any public-only instance run without the admin UI.
    disable: process.env.DISABLE_MEDUSA_ADMIN === "true",
    backendUrl: process.env.MEDUSA_BACKEND_URL,
  },
  modules: [
    ...redisModules,
    ...paymentModules,
    fileModule,
    notificationModule,
    // Checkout rules: minimum order, delivery postcodes, dispatch days, daily cap.
    { resolve: "./src/modules/shop-rules" },
    // Allergens and ingredients for each product.
    { resolve: "./src/modules/allergens" },
    // What each customer spends in a year, for a future reward.
    { resolve: "./src/modules/spend" },
    // Event catering: enquiries, quotes and deposits.
    {
      resolve: "./src/modules/catering",
      options: {
        stripe_api_key: STRIPE_API_KEY,
        // `stripe listen` uses one secret for everything, so locally the shop's
        // own is enough. In production each webhook has its own.
        stripe_webhook_secret:
          process.env.STRIPE_CATERING_WEBHOOK_SECRET ||
          process.env.STRIPE_WEBHOOK_SECRET,
        storefront_url: process.env.STOREFRONT_URL || "http://localhost:8000",
      },
    },
  ],
})
