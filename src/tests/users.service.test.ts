import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NotFound, Conflict } from '../libs/errors.js'

const mockDb = {
  select: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

vi.mock('../db/index.js', () => ({ db: mockDb }))

const { findAllUsers, findUserById, createUser, updateUser, patchUser, deleteUser } = await import(
  '../services/users.service.js'
)

const mockUser = {
  id: '01900000-0000-7000-8000-000000000001',
  firstName: 'John',
  lastName: 'Doe',
  username: 'johndoe',
  email: 'john@example.com',
  createdAt: new Date(),
  updatedAt: new Date(),
}

function makeChain(returnValue: unknown) {
  const chain: Record<string, unknown> = {}
  const methods = ['select', 'insert', 'update', 'delete', 'from', 'where', 'set', 'values', 'returning']
  methods.forEach((m) => { chain[m] = vi.fn(() => chain) })
  chain['then'] = (resolve: (v: unknown) => unknown) => Promise.resolve(resolve(returnValue))
  return chain
}

beforeEach(() => vi.clearAllMocks())

describe('findAllUsers', () => {
  it('returns all users', async () => {
    const chain = makeChain([mockUser])
    mockDb.select.mockReturnValue(chain)
    const result = await findAllUsers()
    expect(result).toEqual([mockUser])
  })
})

describe('findUserById', () => {
  it('returns user when found', async () => {
    const chain = makeChain([mockUser])
    mockDb.select.mockReturnValue(chain)
    const result = await findUserById(mockUser.id)
    expect(result).toEqual(mockUser)
  })

  it('throws NotFound when user does not exist', async () => {
    const chain = makeChain([])
    mockDb.select.mockReturnValue(chain)
    await expect(findUserById('missing-id')).rejects.toThrow(NotFound)
  })
})

describe('createUser', () => {
  const input = { firstName: 'John', lastName: 'Doe', username: 'johndoe', email: 'john@example.com' }

  it('creates and returns user', async () => {
    const selectChain = makeChain([])
    const insertChain = makeChain([mockUser])
    mockDb.select.mockReturnValue(selectChain)
    mockDb.insert.mockReturnValue(insertChain)
    const result = await createUser(input)
    expect(result).toEqual(mockUser)
  })

  it('throws Conflict when email already exists', async () => {
    const selectChain = makeChain([{ id: mockUser.id }])
    mockDb.select.mockReturnValue(selectChain)
    await expect(createUser(input)).rejects.toThrow(Conflict)
  })
})

describe('updateUser', () => {
  const input = { firstName: 'Jane', lastName: 'Doe', username: 'janedoe', email: 'jane@example.com' }

  it('updates and returns user', async () => {
    const updated = { ...mockUser, ...input }
    const selectChain = makeChain([mockUser])
    const updateChain = makeChain([updated])
    mockDb.select.mockReturnValue(selectChain)
    mockDb.update.mockReturnValue(updateChain)
    const result = await updateUser(mockUser.id, input)
    expect(result).toEqual(updated)
  })

  it('throws NotFound when user does not exist', async () => {
    const selectChain = makeChain([])
    mockDb.select.mockReturnValue(selectChain)
    await expect(updateUser('missing-id', input)).rejects.toThrow(NotFound)
  })
})

describe('patchUser', () => {
  it('patches and returns user', async () => {
    const patched = { ...mockUser, firstName: 'Jane' }
    const selectChain = makeChain([mockUser])
    const updateChain = makeChain([patched])
    mockDb.select.mockReturnValue(selectChain)
    mockDb.update.mockReturnValue(updateChain)
    const result = await patchUser(mockUser.id, { firstName: 'Jane' })
    expect(result).toEqual(patched)
  })
})

describe('deleteUser', () => {
  it('deletes user successfully', async () => {
    const selectChain = makeChain([mockUser])
    const deleteChain = makeChain(undefined)
    mockDb.select.mockReturnValue(selectChain)
    mockDb.delete.mockReturnValue(deleteChain)
    await expect(deleteUser(mockUser.id)).resolves.toBeUndefined()
  })

  it('throws NotFound when user does not exist', async () => {
    const selectChain = makeChain([])
    mockDb.select.mockReturnValue(selectChain)
    await expect(deleteUser('missing-id')).rejects.toThrow(NotFound)
  })
})
