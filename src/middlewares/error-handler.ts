import type { ErrorHandler, NotFoundHandler } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import { HttpError } from '../libs/errors.js'

export const errorHandler: ErrorHandler = (err, c) => {
  if (err instanceof HttpError) {
    return c.json({ error: err.message }, err.status as ContentfulStatusCode)
  }

  c.var.logger?.error(err)
  return c.json({ error: 'Internal Server Error' }, 500)
}

export const notFoundHandler: NotFoundHandler = (c) => {
  return c.json({ error: `${c.req.path} not found` }, 404)
}
