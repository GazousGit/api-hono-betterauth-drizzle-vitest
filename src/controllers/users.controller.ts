import type { Context } from 'hono'
import { BadRequest } from '../libs/errors.js'
import {
  createUserSchema,
  updateUserSchema,
  patchUserSchema,
} from '../validators/users.validator.js'
import * as usersService from '../services/users.service.js'

function getId(c: Context): string {
  const id = c.req.param('id')
  if (!id) throw new BadRequest('Missing id parameter')
  return id
}

export async function getAllUsers(c: Context) {
  const users = await usersService.findAllUsers()
  return c.json(users)
}

export async function getUserById(c: Context) {
  const user = await usersService.findUserById(getId(c))
  return c.json(user)
}

export async function createUser(c: Context) {
  const body = await c.req.json()
  const result = createUserSchema.safeParse(body)
  if (!result.success) throw new BadRequest(result.error.issues[0]?.message)
  const user = await usersService.createUser(result.data)
  return c.json(user, 201)
}

export async function updateUser(c: Context) {
  const body = await c.req.json()
  const result = updateUserSchema.safeParse(body)
  if (!result.success) throw new BadRequest(result.error.issues[0]?.message)
  const user = await usersService.updateUser(getId(c), result.data)
  return c.json(user)
}

export async function patchUser(c: Context) {
  const body = await c.req.json()
  const result = patchUserSchema.safeParse(body)
  if (!result.success) throw new BadRequest(result.error.issues[0]?.message)
  const user = await usersService.patchUser(getId(c), result.data)
  return c.json(user)
}

export async function deleteUser(c: Context) {
  await usersService.deleteUser(getId(c))
  return c.body(null, 204)
}
