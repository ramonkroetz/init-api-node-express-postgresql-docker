import { beforeAll, describe, expect, it } from '@jest/globals'
import { api } from '../api'
import { BASE_URL, waitServerReady } from '../setup'

describe('GET /', () => {
  beforeAll(async () => {
    await waitServerReady()
  })

  it('should return welcome message', async () => {
    const { data } = await api(`${BASE_URL}/`)

    expect(data).toHaveProperty('message')
  })
})
