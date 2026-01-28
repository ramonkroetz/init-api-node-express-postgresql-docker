import type { Request, Response } from 'express'
import { createAppError } from './error'

type SuccessType = {
  status: number
  data: unknown
}

export async function handleApiRequest(_: Request, res: Response, fn: () => Promise<SuccessType>) {
  try {
    const result = await fn()
    res.status(result.status).json(result.data)
  } catch (error) {
    const appError = createAppError(error)
    res.status(appError.statusCode).json(appError.toJSON())
  }
}
