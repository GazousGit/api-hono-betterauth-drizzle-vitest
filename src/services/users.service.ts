import { eq } from 'drizzle-orm'
import { db } from '../db/index.js'
import { users } from '../db/schema.js'
import { NotFound, Conflict } from '../libs/errors.js'
import type { CreateUserInput, UpdateUserInput, PatchUserInput } from '../validators/users.validator.js'

export async function findAllUsers() {
  return db.select().from(users)
}

export async function findUserById(id: string) {
  const [user] = await db.select().from(users).where(eq(users.id, id))
  if (!user) throw new NotFound('User not found')
  return user
}

export async function createUser(input: CreateUserInput) {
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, input.email))
  if (existing) throw new Conflict('Email already in use')

  const [user] = await db.insert(users).values(input).returning()
  return user
}

export async function updateUser(id: string, input: UpdateUserInput) {
  await findUserById(id)
  const [user] = await db.update(users).set(input).where(eq(users.id, id)).returning()
  return user
}

export async function patchUser(id: string, input: PatchUserInput) {
  await findUserById(id)
  const [user] = await db.update(users).set(input).where(eq(users.id, id)).returning()
  return user
}

export async function deleteUser(id: string) {
  await findUserById(id)
  await db.delete(users).where(eq(users.id, id))
}
