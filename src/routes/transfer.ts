import type { Request, Response } from 'express'
import { z } from 'zod'
import { transaction } from '@/src/database/connection.js'
import { AppError } from '@/src/infra/error'
import { handleApiRequest } from '@/src/infra/handleApiRequest'

const transferSchema = z.object({
  fromUserId: z.number().int().positive('From user ID must be positive'),
  toUserId: z.number().int().positive('To user ID must be positive'),
  amount: z.number().positive('Amount must be positive'),
})

/**
 * Transfer credits between users using a transaction
 * This ensures atomicity: either both updates succeed or both fail
 */
export async function post(req: Request, res: Response): Promise<void> {
  handleApiRequest(req, res, async () => {
    const validation = transferSchema.safeParse(req.body)

    if (!validation.success) {
      throw new AppError({
        statusCode: 400,
        codes: ['VALIDATION_ERROR'],
      })
    }

    const { fromUserId, toUserId, amount } = validation.data

    if (fromUserId === toUserId) {
      throw new AppError({
        statusCode: 400,
        codes: ['INVALID_TRANSFER'],
      })
    }

    const result = await transaction(async (client) => {
      // Get and lock the sender's row
      const senderResult = await client.query('SELECT id, balance FROM users WHERE id = $1 FOR UPDATE', [fromUserId])

      if (senderResult.rows.length === 0) {
        throw new AppError({
          statusCode: 404,
          codes: ['USER_NOT_FOUND'],
        })
      }

      const sender = senderResult.rows[0]
      if (sender.balance < amount) {
        throw new AppError({
          statusCode: 400,
          codes: ['INSUFFICIENT_BALANCE'],
        })
      }

      // Get and lock the recipient's row
      const recipientResult = await client.query('SELECT id, balance FROM users WHERE id = $1 FOR UPDATE', [toUserId])

      if (recipientResult.rows.length === 0) {
        throw new AppError({
          statusCode: 404,
          codes: ['USER_NOT_FOUND'],
        })
      }

      // Deduct from sender
      await client.query('UPDATE users SET balance = balance - $1 WHERE id = $2', [amount, fromUserId])

      // Add to recipient
      await client.query('UPDATE users SET balance = balance + $1 WHERE id = $2', [amount, toUserId])

      // Return updated balances
      const senderUpdated = await client.query('SELECT id, name, balance FROM users WHERE id = $1', [fromUserId])

      const recipientUpdated = await client.query('SELECT id, name, balance FROM users WHERE id = $1', [toUserId])

      return {
        from: senderUpdated.rows[0],
        to: recipientUpdated.rows[0],
        amount,
      }
    })

    return {
      status: 200,
      data: result,
    }
  })
}
