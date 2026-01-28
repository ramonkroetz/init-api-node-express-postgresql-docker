import type { NextFunction, Request, Response } from 'express'
import { createAppError } from '../infra/error'

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  const appError = createAppError(err)
  res.status(appError.statusCode).json(appError.toJSON())
}
