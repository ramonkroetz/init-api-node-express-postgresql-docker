import type { Request, Response } from 'express'
import { handleApiRequest } from '@/src/infra/handleApiRequest'

export function get(req: Request, res: Response): void {
  handleApiRequest(req, res, async () => {
    return {
      status: 200,
      data: { message: 'Welcome to the API!' },
    }
  })
}
