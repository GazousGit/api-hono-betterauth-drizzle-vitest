import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Hono } from 'hono'
import { NotFound, Conflict } from '../libs/errors.js'
import { errorHandler, notFoundHandler } from '../middlewares/error-handler.js'

const mockService = {
  findAllUsers: vi.fn(),
  findUserById: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
  patchUser: vi.fn(),
  deleteUser: vi.fn(),
}

vi.mock('../services/users.service.js', () => mockService)

const { default: usersRouter } = await import('../routes/users.js')

const app = new Hono()
app.route('/users', usersRouter)
app.onError(errorHandler)
app.notFound(notFoundHandler)

const mockUser = {
  id: '01900000-0000-7000-8000-000000000001',
  firstName: 'John',
  lastName: 'Doe',
  username: 'johndoe',
  email: 'john@example.com',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

beforeEach(() => vi.clearAllMocks())

describe('GET /users', () => {
  it('returns 200 with list of users', async () => {
    mockService.findAllUsers.mockResolvedValue([mockUser])
    const res = await app.request('/users')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual([mockUser])
  })
})

describe('GET /users/:id', () => {
  it('returns 200 with user', async () => {
    mockService.findUserById.mockResolvedValue(mockUser)
    const res = await app.request(`/users/${mockUser.id}`)
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual(mockUser)
  })

  it('returns 404 when user not found', async () => {
    mockService.findUserById.mockRejectedValue(new NotFound('User not found'))
    const res = await app.request('/users/missing-id')
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ error: 'User not found' })
  })
})

describe('POST /users', () => {
  const body = { firstName: 'John', lastName: 'Doe', username: 'johndoe', email: 'john@example.com' }

  it('returns 201 with created user', async () => {
    mockService.createUser.mockResolvedValue(mockUser)
    const res = await app.request('/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    expect(res.status).toBe(201)
    expect(await res.json()).toEqual(mockUser)
  })

  it('returns 400 on invalid body', async () => {
    const res = await app.request('/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName: 'John' }),
    })
    expect(res.status).toBe(400)
  })

  it('returns 409 on duplicate email', async () => {
    mockService.createUser.mockRejectedValue(new Conflict('Email already in use'))
    const res = await app.request('/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    expect(res.status).toBe(409)
    expect(await res.json()).toEqual({ error: 'Email already in use' })
  })
})

describe('PUT /users/:id', () => {
  const body = { firstName: 'Jane', lastName: 'Doe', username: 'janedoe', email: 'jane@example.com' }

  it('returns 200 with updated user', async () => {
    mockService.updateUser.mockResolvedValue({ ...mockUser, ...body })
    const res = await app.request(`/users/${mockUser.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    expect(res.status).toBe(200)
  })

  it('returns 404 when user not found', async () => {
    mockService.updateUser.mockRejectedValue(new NotFound('User not found'))
    const res = await app.request(`/users/missing-id`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    expect(res.status).toBe(404)
  })
})

describe('PATCH /users/:id', () => {
  it('returns 200 with patched user', async () => {
    mockService.patchUser.mockResolvedValue({ ...mockUser, firstName: 'Jane' })
    const res = await app.request(`/users/${mockUser.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName: 'Jane' }),
    })
    expect(res.status).toBe(200)
  })
})

describe('DELETE /users/:id', () => {
  it('returns 204 on success', async () => {
    mockService.deleteUser.mockResolvedValue(undefined)
    const res = await app.request(`/users/${mockUser.id}`, { method: 'DELETE' })
    expect(res.status).toBe(204)
  })

  it('returns 404 when user not found', async () => {
    mockService.deleteUser.mockRejectedValue(new NotFound('User not found'))
    const res = await app.request('/users/missing-id', { method: 'DELETE' })
    expect(res.status).toBe(404)
  })
})
