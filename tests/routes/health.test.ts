import { beforeAll, describe, expect, it } from '@jest/globals'
import { api } from '../api'
import { BASE_URL, waitServerReady } from '../setup'

describe('GET /health', () => {
  beforeAll(async () => {
    await waitServerReady()
  })

  it('should return health status', async () => {
    const { data } = await api(`${BASE_URL}/health`)

    expect(data).toHaveProperty('status')
    expect(data).toHaveProperty('pool')
  })
})
