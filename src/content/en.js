const BRIDE_VENUE = ["Bride's Residence", 'Flat No. 5701, Kaveri Block-57,', 'Vijaya Gardens, Baridih, Jamshedpur,', 'East Singhbhum, Jharkhand 831017']
const GROOM_VENUE = ["Groom's Residence", 'Duplex No. 7, Dev Villa, Subhash Colony,', 'P.O Road, Mango, Jamshedpur,', 'Jharkhand 831012']
const DEHAMRAY = ["Hotel De'Hamray", 'New Kalimati Road, Hirasingh Bagan,', 'Sakchi, Jamshedpur, Jharkhand 831007']
const TELCO = ['Telco Club', 'K42, Cross Road Number 14,', 'Telco Colony, Jamshedpur, Jharkhand 831004']

export default {
  lang: 'English',
  title: 'Debashruti Weds Shashank',
  gate: { line: 'The wedding of', date: '27 January 2027 · Jamshedpur', open: 'Open the invitation', seal: ['Shubh', 'Vivaah'], tap: 'Tap to enter', choose: 'Select a language' },
  hero: { invocation: '॥ Om Shri Ganeshaya Namah ॥', groom: 'Shashank', and: 'Weds', bride: 'Debashruti', scroll: 'Scroll' },
  schedule: { kicker: '25 & 26 January 2027', title: 'The Ceremonies', beforeKicker: 'At home, before the wedding', before: 'Before the Wedding' },
  family: {
    title: 'The Invitation',
    archLine: 'The beginning of our happily ever after',
    tapOpen: 'Tap to Open',
    tapNext: 'Tap for the Next Page',
    request: ['With the blessings of our elders, we invite you', 'to the wedding of'],
    groom: 'Shashank Prasad',
    groomLines: [
      ['Son of', 'Mrs. Indu Kumari\n& Mr. Bindeshwar Prasad'],
    ],
    and: 'AND',
    bride: 'Debashruti Bhattacharjee',
    brideLines: [
      ['Daughter of', 'Mrs. Sanjukta Bhattacharjee\n& Mr. Kalyan Bhattacharjee'],
    ],
    invite: [
      'Join us for an evening filled with love, laughter, cherished moments and beautiful beginnings.',
      'Your presence and blessings will make this celebration even more special.',
    ],
  },
  side: { bride: "Bride's family", groom: "Groom's family", both: 'Both families' },
  events: {
    briddhi: { title: 'Briddhi', tag: 'Asking those who came before us for their blessing', day: 'Monday', date: '25 January 2027', time: 'Morning', venue: BRIDE_VENUE },
    tilak: { title: 'Dhanbatti, Tilak,\nMatkor & Madwa', tag: 'The mandap goes up and the wedding begins at home', day: 'Monday', date: '25 January 2027', time: '', venue: DEHAMRAY },
    mehendi: { title: 'Mehendi', tag: 'His name, hidden somewhere in her hands', day: 'Monday', date: '25 January 2027', time: 'Evening', venue: BRIDE_VENUE },
    aiburobhaat: { title: 'Aiburobhaat', tag: 'One last feast as the daughter of the house', day: 'Tuesday', date: '26 January 2027', time: 'Morning', venue: BRIDE_VENUE },
    groomHaldi: { title: 'Groom Haldi', tag: '', day: 'Tuesday', date: '26 January 2027', time: 'Morning', venue: DEHAMRAY },
    haldi: { title: 'Haldi', tag: 'Turmeric, laughter and nobody left clean', day: 'Wednesday', date: '27 January 2027', time: 'Morning', venue: TELCO },
    sangeet: { title: 'Sangeet &\nEngagement', tag: 'Two rings and a floor full of family', day: 'Tuesday', date: '26 January 2027', time: 'Evening', venue: TELCO },
    wedding: { title: 'Wedding', tag: 'Seven steps, one fire, every day after', day: 'Wednesday', date: '27 January 2027', time: '5:30 PM onwards', venue: [["Baraat leaves from Hotel De'Hamray,", 'New Kalimati Road, Hirasingh Bagan,', 'Sakchi, Jamshedpur, Jharkhand 831007'], ['Wedding at Telco Club,', 'K42, Cross Road Number 14,', 'Telco Colony, Jamshedpur, Jharkhand 831004']] },
    reception: { title: 'Reception', tag: 'The first meal she serves in her new home', day: 'Thursday', date: '28 January 2027', time: '7:30 PM onwards', venue: DEHAMRAY },
  },
  closing: {
    lines: ['Come as you are.', 'Stay till the last song.'],
    awaiting: 'Awaiting your presence',
    names: ['Sneha Prasad', 'Swati Prasad', 'Arvind Sah', 'Debaneeta Bhattacharjee', '& Little Sharvik Sah'],
    rsvp: 'RSVP',
    call: 'Prasad Family',
    homes: ['Prasad residence', 'Bhattacharjee residence'],
    units: ['days', 'hours', 'minutes', 'seconds'],
    until: 'until the wedding',
  },
  date: {
    title: 'Save the Date',
    sub: 'A union of two homes',
    save: 'The Wedding Day',
    brideSide: "Bride's Family",
    brideRole: 'Bride',
    brideName: 'Debashruti',
    brideParents: [['Mother', 'Mrs. Sanjukta Bhattacharjee'], ['Father', 'Mr. Kalyan Bhattacharjee']],
    brideAddress: BRIDE_VENUE.slice(1).join(' '),
    groomSide: "Groom's Family",
    groomRole: 'Groom',
    groomName: 'Shashank',
    groomParents: [['Mother', 'Mrs. Indu Kumari'], ['Father', 'Mr. Bindeshwar Prasad']],
    groomAddress: GROOM_VENUE.slice(1).join(' '),
    parts: ['Day', 'Month', 'Year'],
    add: 'Add to calendar',
    apps: ['Google', 'Apple', 'Outlook'],
    place: 'Telco Club, K42, Cross Road Number 14, Telco Colony, Jamshedpur, Jharkhand 831004',
  },
  ui: { scratch: 'Scratch to See the Date', play: 'Play', pause: 'Pause', sound: 'Music', replay: 'Watch again', light: 'Tap to Light the Lamp of a New Beginning' },
}
