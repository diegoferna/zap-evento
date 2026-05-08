import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3333),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGIN: z.string().min(1),
  PUBLIC_APP_URL: z.string().min(1),
  PUBLIC_API_URL: z.string().min(1),
  UPLOAD_MAX_MB: z.coerce.number().default(5),
  UPLOAD_ALLOWED_MIME: z.string().default('image/jpeg,image/png,image/webp'),
  RATE_LIMIT_MAX: z.coerce.number().default(60),
  RATE_LIMIT_WINDOW: z.string().default('1 minute')
})

export const env = envSchema.parse(process.env)
