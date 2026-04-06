import { Hono } from 'hono'
import { loggerMiddleware } from './middlewares/logger.js'
import { secureHeadersMiddleware } from './middlewares/secure-headers.js'
import { corsMiddleware } from './middlewares/cors.js'
import { csrfMiddleware } from './middlewares/csrf.js'
import { rateLimitMiddleware } from './middlewares/rate-limit.js'
import { bodyLimitMiddleware } from './middlewares/body-limit.js'
import { timeoutMiddleware } from './middlewares/timeout.js'
import { errorHandler, notFoundHandler } from './middlewares/error-handler.js'
import router from './routes/index.js'

const app = new Hono()

app.use(loggerMiddleware)
app.use(secureHeadersMiddleware)
app.use(corsMiddleware)
app.use(csrfMiddleware)
app.use(rateLimitMiddleware)
app.use(bodyLimitMiddleware)
app.use(timeoutMiddleware)

app.get('/', (c) => c.json({ message: 'OK' }))
app.route('/api', router)

app.onError(errorHandler)
app.notFound(notFoundHandler)

export default app
