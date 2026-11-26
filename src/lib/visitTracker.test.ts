import { describe, it, expect, vi, afterEach } from 'vitest'
import { trackVisit, visitCountUrl } from './visitTracker'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('trackVisit', () => {
  it('üretim hostunda sayaç isteği gönderir', async () => {
    const fetchMock = vi.fn().mockResolvedValue({})
    vi.stubGlobal('fetch', fetchMock)

    await trackVisit('aytekin1111.github.io')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toContain('/api/v1/hit/aytekin1111-afad-deprem-parametreleri')
  })

  it('localhost veya başka hostta istek göndermez', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await trackVisit('localhost')
    await trackVisit('example.com')

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sayaç servisi erişilemezse sessizce geçer', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))

    await expect(trackVisit('aytekin1111.github.io')).resolves.toBeUndefined()
  })
})

describe('visitCountUrl', () => {
  it('sayacı okumak için kullanılabilir adres döner', () => {
    expect(visitCountUrl()).toContain('/api/v1/get/aytekin1111-afad-deprem-parametreleri')
  })
})
