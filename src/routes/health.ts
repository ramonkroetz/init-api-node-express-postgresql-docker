import type { Request, Response } from 'express'
import { getPoolStats } from '@/src/database/connection.js'
import { handleApiRequest } from '@/src/infra/handleApiRequest'

export function get(req: Request, res: Response): void {
  handleApiRequest(req, res, async () => {
    const stats = getPoolStats()
    return {
      status: 200,
      data: {
        status: 'ok',
        database: stats.isConnected ? 'connected' : 'disconnected',
        pool: stats,
      },
    }
  })
}
