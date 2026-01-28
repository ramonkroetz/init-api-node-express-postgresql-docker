import { afterEach, beforeAll, describe, expect, it } from '@jest/globals'
import { ApiError, api } from '../api'
import { BASE_URL, cleanAfterTest, cleanBeforeTest, waitServerReady } from '../setup'

interface User {
  id: number
  name: string
  email: string
}

interface ValidationError {
  codes: string[]
  statusCode: number
}

interface ErrorResponse {
  codes: string[]
  statusCode: number
}

describe('User Routes E2E Tests', () => {
  beforeAll(async () => {
    await waitServerReady()
    await cleanBeforeTest()
  })

  afterEach(async () => {
    await cleanAfterTest()
  })

  describe('GET /users', () => {
    it('should return empty array when no users exist', async () => {
      const { data } = await api<User[]>(`${BASE_URL}/users`)

      expect(Array.isArray(data)).toBe(true)
      expect(data).toHaveLength(0)
    })

    it('should return all users', async () => {
      // Create test users
      await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'John Doe', email: 'john@example.com' },
      })

      await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'Jane Smith', email: 'jane@example.com' },
      })

      // Fetch all users
      const { data } = await api<User[]>(`${BASE_URL}/users`)

      expect(Array.isArray(data)).toBe(true)
      expect(data).toHaveLength(2)
      expect(data[0]).toHaveProperty('id')
      expect(data[0]).toHaveProperty('name')
      expect(data[0]).toHaveProperty('email')
    })
  })

  describe('POST /users', () => {
    it('should create a new user with valid data', async () => {
      const { data } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'John Doe', email: 'john@example.com' },
      })

      expect(data).toHaveProperty('id')
      expect(data.name).toBe('John Doe')
      expect(data.email).toBe('john@example.com')
    })

    it('should reject user with missing name', async () => {
      try {
        await api(`${BASE_URL}/users`, {
          method: 'POST',
          body: { email: 'john@example.com' },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as ValidationError
        expect(apiError.status).toBe(400)
        expect(data.codes).toContain('VALIDATION_ERROR')
        expect(data.statusCode).toBe(400)
      }
    })

    it('should reject user with missing email', async () => {
      try {
        await api(`${BASE_URL}/users`, {
          method: 'POST',
          body: { name: 'John Doe' },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as ValidationError
        expect(apiError.status).toBe(400)
        expect(data.codes).toContain('VALIDATION_ERROR')
        expect(data.statusCode).toBe(400)
      }
    })

    it('should reject user with invalid email format', async () => {
      try {
        await api(`${BASE_URL}/users`, {
          method: 'POST',
          body: { name: 'John Doe', email: 'invalid-email' },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as ValidationError
        expect(apiError.status).toBe(400)
        expect(data.codes).toContain('VALIDATION_ERROR')
        expect(data.statusCode).toBe(400)
      }
    })

    it('should reject user with name shorter than 3 characters', async () => {
      try {
        await api(`${BASE_URL}/users`, {
          method: 'POST',
          body: { name: 'Jo', email: 'john@example.com' },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as ValidationError
        expect(apiError.status).toBe(400)
        expect(data.codes).toContain('VALIDATION_ERROR')
        expect(data.statusCode).toBe(400)
      }
    })

    it('should reject user with empty name', async () => {
      try {
        await api(`${BASE_URL}/users`, {
          method: 'POST',
          body: { name: '', email: 'john@example.com' },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as ValidationError
        expect(apiError.status).toBe(400)
        expect(data.codes).toContain('VALIDATION_ERROR')
        expect(data.statusCode).toBe(400)
      }
    })
  })

  describe('GET /users/:id', () => {
    it('should return user by id', async () => {
      // Create a user
      const { data: createdUser } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'John Doe', email: 'john@example.com' },
      })

      // Fetch the user
      const { data } = await api<User>(`${BASE_URL}/users/${createdUser.id}`)

      expect(data.id).toBe(createdUser.id)
      expect(data.name).toBe('John Doe')
      expect(data.email).toBe('john@example.com')
    })

    it('should return 404 for non-existent user', async () => {
      try {
        await api(`${BASE_URL}/users/99999`)
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as ErrorResponse
        expect(apiError.status).toBe(404)
        expect(data.codes).toContain('USER_NOT_FOUND')
        expect(data.statusCode).toBe(404)
      }
    })
  })

  describe('PUT /users/:id', () => {
    it('should update user name', async () => {
      // Create a user
      const { data: createdUser } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'John Doe', email: 'john@example.com' },
      })

      // Update the user
      const { data: updatedUser } = await api<User>(`${BASE_URL}/users/${createdUser.id}`, {
        method: 'PUT',
        body: { name: 'Jane Doe' },
      })

      expect(updatedUser.id).toBe(createdUser.id)
      expect(updatedUser.name).toBe('Jane Doe')
      expect(updatedUser.email).toBe('john@example.com')
    })

    it('should update user email', async () => {
      // Create a user
      const { data: createdUser } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'John Doe', email: 'john@example.com' },
      })

      // Update the user
      const { data: updatedUser } = await api<User>(`${BASE_URL}/users/${createdUser.id}`, {
        method: 'PUT',
        body: { email: 'newemail@example.com' },
      })

      expect(updatedUser.id).toBe(createdUser.id)
      expect(updatedUser.name).toBe('John Doe')
      expect(updatedUser.email).toBe('newemail@example.com')
    })

    it('should update both name and email', async () => {
      // Create a user
      const { data: createdUser } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'John Doe', email: 'john@example.com' },
      })

      // Update the user
      const { data: updatedUser } = await api<User>(`${BASE_URL}/users/${createdUser.id}`, {
        method: 'PUT',
        body: { name: 'Jane Smith', email: 'jane@example.com' },
      })

      expect(updatedUser.id).toBe(createdUser.id)
      expect(updatedUser.name).toBe('Jane Smith')
      expect(updatedUser.email).toBe('jane@example.com')
    })

    it('should reject update with invalid email', async () => {
      // Create a user
      const { data: createdUser } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'John Doe', email: 'john@example.com' },
      })

      // Try to update with invalid email
      try {
        await api(`${BASE_URL}/users/${createdUser.id}`, {
          method: 'PUT',
          body: { email: 'invalid-email' },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as ValidationError
        expect(apiError.status).toBe(400)
        expect(data.codes).toContain('VALIDATION_ERROR')
        expect(data.statusCode).toBe(400)
      }
    })

    it('should reject update with name shorter than 3 characters', async () => {
      // Create a user
      const { data: createdUser } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'John Doe', email: 'john@example.com' },
      })

      // Try to update with invalid name
      try {
        await api(`${BASE_URL}/users/${createdUser.id}`, {
          method: 'PUT',
          body: { name: 'Jo' },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as ValidationError
        expect(apiError.status).toBe(400)
        expect(data.codes).toContain('VALIDATION_ERROR')
        expect(data.statusCode).toBe(400)
      }
    })

    it('should return 404 when updating non-existent user', async () => {
      try {
        await api(`${BASE_URL}/users/99999`, {
          method: 'PUT',
          body: { name: 'Jane Doe' },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as ErrorResponse
        expect(apiError.status).toBe(404)
        expect(data.codes).toContain('USER_NOT_FOUND')
        expect(data.statusCode).toBe(404)
      }
    })
  })

  describe('DELETE /users/:id', () => {
    it('should delete user by id', async () => {
      // Create a user
      const { data: createdUser } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'John Doe', email: 'john@example.com' },
      })

      // Delete the user
      const { data: deletedUser } = await api<User>(`${BASE_URL}/users/${createdUser.id}`, {
        method: 'DELETE',
      })

      expect(deletedUser.id).toBe(createdUser.id)
      expect(deletedUser.name).toBe('John Doe')
      expect(deletedUser.email).toBe('john@example.com')
    })

    it('should verify user is deleted after deletion', async () => {
      // Create a user
      const { data: createdUser } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'John Doe', email: 'john@example.com' },
      })

      // Delete the user
      await api<User>(`${BASE_URL}/users/${createdUser.id}`, {
        method: 'DELETE',
      })

      // Try to fetch the deleted user
      try {
        await api(`${BASE_URL}/users/${createdUser.id}`)
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as ErrorResponse
        expect(apiError.status).toBe(404)
        expect(data.codes).toContain('USER_NOT_FOUND')
        expect(data.statusCode).toBe(404)
      }
    })

    it('should return 404 when deleting non-existent user', async () => {
      try {
        await api(`${BASE_URL}/users/99999`, {
          method: 'DELETE',
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as ErrorResponse
        expect(apiError.status).toBe(404)
        expect(data.codes).toContain('USER_NOT_FOUND')
        expect(data.statusCode).toBe(404)
      }
    })
  })
})
