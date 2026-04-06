import { timeout } from 'hono/timeout'

export const timeoutMiddleware = timeout(10000) // 10 seconds
