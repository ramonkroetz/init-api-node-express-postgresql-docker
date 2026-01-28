import type { Request, Response } from 'express'
import { z } from 'zod'
import { query } from '@/src/database/connection.js'
import { AppError } from '@/src/infra/error'
import { handleApiRequest } from '@/src/infra/handleApiRequest'

const createUserSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
})

/**
 * Get all users
 */
export async function get(req: Request, res: Response): Promise<void> {
  handleApiRequest(req, res, async () => {
    const result = await query('SELECT id, name, email FROM users ORDER BY id')
    return {
      status: 200,
      data: result.rows,
    }
  })
}

/**
 * Create new user
 */
export async function post(req: Request, res: Response): Promise<void> {
  handleApiRequest(req, res, async () => {
    const validation = createUserSchema.safeParse(req.body)

    if (!validation.success) {
      throw new AppError({
        statusCode: 400,
        codes: ['VALIDATION_ERROR'],
      })
    }

    const { name, email } = validation.data

    const result = await query('INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email', [
      name,
      email,
    ])

    return {
      status: 201,
      data: result.rows[0],
    }
  })
}
