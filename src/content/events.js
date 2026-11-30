// Order, side, and map links for every ceremony. Words live in en.js / bn.js / hi.js.

export const MAP_URLS = {
  telco: 'https://maps.app.goo.gl/STejtWKCVSL1oeJ17?g_st=ic',
  dehamray: 'https://maps.app.goo.gl/bS7SRJZtc9jWrPwt6?g_st=ic',
  groom: 'https://maps.app.goo.gl/jti66nbp9dRXCUbD6?g_st=ic',
  bride: 'https://maps.app.goo.gl/1hvVfzHP9LbycsgTA?g_st=ic',
}

export const EVENT_MAPS = {
  briddhi: 'bride',
  tilak: 'dehamray',
  mehendi: 'bride',
  aiburobhaat: 'bride',
  groomHaldi: 'dehamray',
  haldi: 'telco',
  sangeet: 'telco',
  wedding: ['dehamray', 'telco'],
  reception: 'dehamray',
}

export function venueGroups(id, venue) {
  if (!venue?.length) return []
  const map = EVENT_MAPS[id]
  if (Array.isArray(map)) {
    return venue.map((group, i) => ({
      href: MAP_URLS[map[i]],
      lines: Array.isArray(group) ? group : [group],
    }))
  }
  return [{ href: map ? MAP_URLS[map] : null, lines: venue }]
}

export const EVENTS = [
  { id: 'briddhi', side: 'bride' },
  { id: 'tilak', side: 'groom' },
  { id: 'mehendi', side: 'bride' },
  { id: 'aiburobhaat', side: 'bride' },
  { id: 'haldi', side: '' },
  { id: 'sangeet', side: 'both' },
  { id: 'wedding', side: 'both' },
  { id: 'reception', side: 'groom' },
]

// 27 January 2027, 5:30 PM in India
export const WEDDING_AT = new Date('2027-01-27T17:30:00+05:30').getTime()
