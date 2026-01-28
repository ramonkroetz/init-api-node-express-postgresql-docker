import { afterEach, beforeAll, describe, expect, it } from '@jest/globals'
import { ApiError, api } from '../api'
import { BASE_URL, cleanAfterTest, cleanBeforeTest, db, waitServerReady } from '../setup'

interface User {
  id: number
  name: string
  balance: string | number
}

interface TransferResponse {
  from: User
  to: User
  amount: number
}

describe('Transfer Route E2E Tests', () => {
  beforeAll(async () => {
    await waitServerReady()
    await cleanBeforeTest()
  })

  afterEach(async () => {
    await cleanAfterTest()
  })

  describe('POST /transfer', () => {
    it('should successfully transfer credits between users', async () => {
      // Create two test users
      const { data: user1 } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'Alice', email: 'alice@example.com' },
      })

      const { data: user2 } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'Bob', email: 'bob@example.com' },
      })

      // Set initial balance using database directly
      await db.query('UPDATE users SET balance = $1 WHERE id = $2', [100, user1.id])

      // Transfer credits
      const { status, data } = await api<TransferResponse>(`${BASE_URL}/transfer`, {
        method: 'POST',
        body: {
          fromUserId: user1.id,
          toUserId: user2.id,
          amount: 30,
        },
      })

      expect(status).toBe(200)
      expect(Number(data.from.balance)).toBe(70) // 100 - 30
      expect(Number(data.to.balance)).toBe(30) // 0 + 30
      expect(data.amount).toBe(30)
    })

    it('should reject transfer with insufficient balance', async () => {
      // Create two users
      const { data: user1 } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'Charlie', email: 'charlie@example.com' },
      })

      const { data: user2 } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'Diana', email: 'diana@example.com' },
      })

      // Try to transfer more than available (default balance is 0)
      try {
        await api(`${BASE_URL}/transfer`, {
          method: 'POST',
          body: {
            fromUserId: user1.id,
            toUserId: user2.id,
            amount: 100,
          },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as { codes: string[] }
        expect(apiError.status).toBe(400)
        expect(data.codes).toContain('INSUFFICIENT_BALANCE')
      }
    })

    it('should reject transfer to non-existent user', async () => {
      const { data: user1 } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'Eve', email: 'eve@example.com' },
      })

      // Set balance
      await db.query('UPDATE users SET balance = $1 WHERE id = $2', [100, user1.id])

      try {
        await api(`${BASE_URL}/transfer`, {
          method: 'POST',
          body: {
            fromUserId: user1.id,
            toUserId: 99999,
            amount: 50,
          },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as { codes: string[] }
        expect(apiError.status).toBe(404)
        expect(data.codes).toContain('USER_NOT_FOUND')
      }
    })

    it('should reject transfer from non-existent user', async () => {
      const { data: user2 } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'Frank', email: 'frank@example.com' },
      })

      try {
        await api(`${BASE_URL}/transfer`, {
          method: 'POST',
          body: {
            fromUserId: 99999,
            toUserId: user2.id,
            amount: 50,
          },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as { codes: string[] }
        expect(apiError.status).toBe(404)
        expect(data.codes).toContain('USER_NOT_FOUND')
      }
    })

    it('should reject self-transfer', async () => {
      const { data: user } = await api<User>(`${BASE_URL}/users`, {
        method: 'POST',
        body: { name: 'Grace', email: 'grace@example.com' },
      })

      // Set balance
      await db.query('UPDATE users SET balance = $1 WHERE id = $2', [100, user.id])

      try {
        await api(`${BASE_URL}/transfer`, {
          method: 'POST',
          body: {
            fromUserId: user.id,
            toUserId: user.id,
            amount: 50,
          },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as { codes: string[] }
        expect(apiError.status).toBe(400)
        expect(data.codes).toContain('INVALID_TRANSFER')
      }
    })

    it('should reject invalid input', async () => {
      try {
        await api(`${BASE_URL}/transfer`, {
          method: 'POST',
          body: {
            fromUserId: -1,
            toUserId: 1,
            amount: 50,
          },
        })
        expect('Should have thrown an error').toBeFalsy()
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        const apiError = error as ApiError
        const data = apiError.data as { codes: string[] }
        expect(apiError.status).toBe(400)
        expect(data.codes).toContain('VALIDATION_ERROR')
      }
    })
  })
})
