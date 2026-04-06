import { Hono } from 'hono'
import usersRouter from './users.js'

const router = new Hono()

router.route('/users', usersRouter)

export default router
