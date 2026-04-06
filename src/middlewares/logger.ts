import { pinoLogger } from 'hono-pino'
import pino from 'pino'

const isDev = process.env.NODE_ENV !== 'production'

export const loggerMiddleware = pinoLogger({
  pino: pino(
    { level: isDev ? 'debug' : 'info' },
    isDev ? pino.transport({ target: 'pino-pretty' }) : undefined,
  ),
})
