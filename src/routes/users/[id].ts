import type { Request, Response } from 'express'
import { z } from 'zod'
import { query } from '@/src/database/connection.js'
import { AppError } from '@/src/infra/error'
import { handleApiRequest } from '@/src/infra/handleApiRequest'

const updateUserSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').optional(),
  email: z.string().email('Invalid email address').optional(),
})

/**
 * Get user by ID
 */
export async function get(req: Request, res: Response): Promise<void> {
  handleApiRequest(req, res, async () => {
    const { id } = req.params
    const result = await query('SELECT id, name, email FROM users WHERE id = $1', [id])

    if (result.rows.length === 0) {
      throw new AppError({
        statusCode: 404,
        codes: ['USER_NOT_FOUND'],
      })
    }

    return {
      status: 200,
      data: result.rows[0],
    }
  })
}

/**
 * Update user
 */
export async function put(req: Request, res: Response): Promise<void> {
  handleApiRequest(req, res, async () => {
    const { id } = req.params
    const validation = updateUserSchema.safeParse(req.body)

    if (!validation.success) {
      throw new AppError({
        statusCode: 400,
        codes: ['VALIDATION_ERROR'],
      })
    }

    const { name, email } = validation.data

    const result = await query(
      `UPDATE users 
       SET name = COALESCE($1, name), 
           email = COALESCE($2, email)
       WHERE id = $3
       RETURNING id, name, email`,
      [name || null, email || null, id],
    )

    if (result.rows.length === 0) {
      throw new AppError({
        statusCode: 404,
        codes: ['USER_NOT_FOUND'],
      })
    }

    return {
      status: 200,
      data: result.rows[0],
    }
  })
}

/**
 * Delete user
 */
export async function del(req: Request, res: Response): Promise<void> {
  handleApiRequest(req, res, async () => {
    const { id } = req.params
    const result = await query('DELETE FROM users WHERE id = $1 RETURNING id, name, email', [id])

    if (result.rows.length === 0) {
      throw new AppError({
        statusCode: 404,
        codes: ['USER_NOT_FOUND'],
      })
    }

    return {
      status: 200,
      data: result.rows[0],
    }
  })
}
