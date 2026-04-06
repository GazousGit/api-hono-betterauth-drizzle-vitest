import { Hono } from 'hono'

const app = new Hono()

app.get('/', (c) => c.json({ message: 'OK' }))

export default app
