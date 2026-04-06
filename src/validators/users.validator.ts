import { z } from 'zod'

export const createUserSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  username: z.string().min(3).max(32),
  email: z.email(),
})

export const updateUserSchema = createUserSchema

export const patchUserSchema = createUserSchema.partial()

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type PatchUserInput = z.infer<typeof patchUserSchema>
