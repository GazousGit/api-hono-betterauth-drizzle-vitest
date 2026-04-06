import { bodyLimit } from 'hono/body-limit'

export const bodyLimitMiddleware = bodyLimit({
  maxSize: 100 * 1024, // 100kb
  onError: (c) => c.json({ error: 'Payload too large' }, 413),
})
