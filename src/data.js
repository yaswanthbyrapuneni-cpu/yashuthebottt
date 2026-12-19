// Sample data for the CallIt prototype. Every crowd number here is SAMPLE data.
// Brand and film names are fictional placeholders.

export const DAILY_TARGET = 8;
export const DAILY_DONE_BEFORE = 2; // calls already made earlier today

export const baseUser = {
  name: 'Aarav Sharma',
  handle: 'aarav_blr',
  city: 'Bengaluru',
  id: 'CI-88412',
  phone: '',
  interests: ['Cricket', 'Tech', 'Cinema'],
};

// Lifetime stats before anything happens in this session
export const baseStats = { iq: 1420, resolved: 68, correct: 52, streak: 14, freezes: 2, iqThisWeek: 42 };

export const accuracyTrend = [
  { label: 'W1', value: 68.2 },
  { label: 'W2', value: 70.1 },
  { label: 'W3', value: 69.4 },
  { label: 'W4', value: 72.8 },
  { label: 'W5', value: 74.0 },
  { label: 'Now', value: 76.5 },
];

export const mastery = [
  { cat: 'Cricket', title: 'Cricket Expert', correct: 23, total: 28 },
  { cat: 'Cinema', title: 'Cinema Critic', correct: 12, total: 16 },
  { cat: 'Tech', title: 'Tech Insider', correct: 11, total: 14 },
  { cat: 'Everyday', title: 'Everyday Observer', correct: 6, total: 10 },
];

export const levels = ['Observer', 'Sharp Mind', 'Trendspotter', 'Master Forecaster'];

const t = (id, user, text, up) => ({ id, user, text, up });

export const initialQuestions = [
  // ---------- Daily deck ----------
  {
    id: 'd1', kind: 'daily', category: 'Cricket',
    headline: 'Will India reach the final?',
    desc: 'Wankhede knockout under lights. Closes before the toss at 7:00 PM IST.',
    yesPct: 74, total: 34820, closes: 'Today, 7:00 PM',
    cities: [['Mumbai', 81], ['Bengaluru', 72], ['Hyderabad', 76]],
    resolution: { rule: 'YES if India win the semi-final (incl. super over).', source: 'bcci.tv/match-centre' },
    takes: [t('d1a', 'ananya_hyd', 'Middle-order spin will seal it after the powerplay.', 142), t('d1b', 'rohan_mum', 'Dew at Wankhede makes chasing a cheat code. Toss decides it.', 97)],
    status: 'open',
  },
  {
    id: 'd2', kind: 'daily', category: 'Cinema',
    headline: 'Will the big Sankranti release cross ₹500 Cr worldwide in 10 days?',
    desc: 'Pan-India action sequel opens on 6,200 screens this Friday.',
    yesPct: 63, total: 28410, closes: 'Fri, 9:00 AM',
    cities: [['Hyderabad', 84], ['Chennai', 68], ['Delhi', 49]],
    resolution: { rule: 'YES if producer-verified worldwide gross ≥ ₹500 Cr by day 10.', source: 'Official producer handle' },
    takes: [t('d2a', 'divya_hyd', 'Telugu states alone will do half of it. Easy YES.', 88), t('d2b', 'kabir_del', 'Hindi belt is tired of sequels. Watch the Monday drop.', 54)],
    status: 'open',
  },
  {
    id: 'd3', kind: 'daily', category: 'Tech',
    headline: 'Will an Indian AI startup hit a $1B valuation in 2027?',
    desc: 'Voice-first regional LLMs are raising record rounds in Bengaluru.',
    yesPct: 82, total: 19950, closes: 'Sun, 11:59 PM',
    cities: [['Bengaluru', 88], ['Mumbai', 79], ['Visakhapatnam', 77]],
    resolution: { rule: 'YES if a priced round values an India-HQ AI startup at ≥ $1B in 2027.', source: 'Company press release' },
    takes: [t('d3a', 'karthik_vsk', 'Indic voice is the wedge. Someone gets there by Q3.', 121), t('d3b', 'nikhil_blr', 'Valuations need revenue now. 2028 more likely.', 40)],
    status: 'open',
  },
  {
    id: 'd4', kind: 'daily', category: 'Hot Takes',
    headline: 'Is filter coffee better than cold brew?',
    desc: 'Eternal South vs metro café debate. Settling this once and for all.',
    yesPct: 69, total: 41200, closes: 'Opinion · no resolution',
    cities: [['Chennai', 92], ['Bengaluru', 78], ['Mumbai', 51]],
    resolution: { rule: 'Opinion call — shows the crowd split, does not affect Prediction IQ.', source: '—' },
    opinion: true,
    takes: [t('d4a', 'meera_chn', 'Decoction at 6 AM > anything in a plastic cup.', 210), t('d4b', 'priya_mum', 'Cold brew in Mumbai humidity is survival, not a trend.', 133)],
    status: 'open',
  },
  {
    id: 'd5', kind: 'daily', category: 'Everyday',
    headline: 'Will Namma Metro Yellow Line run every 10 minutes by March?',
    desc: 'More trains are arriving in batches. Current frequency is about 25 minutes.',
    yesPct: 41, total: 15230, closes: 'Mar 1, 9:00 AM',
    cities: [['Bengaluru', 38], ['Mumbai', 47], ['Delhi', 45]],
    resolution: { rule: 'YES if BMRCL publishes ≤ 10-min peak headway by 31 Mar.', source: 'bmrc.co.in' },
    takes: [t('d5a', 'nikhil_blr', 'Trains arrive, signalling approval doesn\u2019t. NO.', 77), t('d5b', 'arjun_blr', 'Silk Board folks deserve this. Manifesting YES.', 61)],
    status: 'open',
  },
  {
    id: 'd6', kind: 'daily', category: 'Cricket',
    headline: 'Will a spinner be Player of the Match in the final?',
    desc: 'Slow, dry surface expected. Both sides carry three spin options.',
    yesPct: 57, total: 12780, closes: 'Sun, 7:00 PM',
    cities: [['Chennai', 66], ['Mumbai', 52], ['Hyderabad', 58]],
    resolution: { rule: 'YES if the official Player of the Match is a specialist spinner.', source: 'bcci.tv' },
    takes: [t('d6a', 'rohan_mum', 'Death overs decide finals. Pacer gets it.', 45), t('d6b', 'ananya_hyd', 'Three wickets in the middle overs = POTM. Spinner.', 52)],
    status: 'open',
  },

  // ---------- Brand Pulse ----------
  {
    id: 'b1', kind: 'brand', category: 'Tech', sponsor: 'Nimbus Phones',
    headline: 'Will transparent-back phones go mainstream in India by 2027?',
    desc: 'Call to see how Bengaluru and Delhi techies split on design-first phones.',
    yesPct: 62, total: 12400, cities: [['Bengaluru', 68], ['Delhi', 57], ['Mumbai', 60]],
    takes: [], status: 'open', opinion: true,
  },

  // ---------- Community debates ----------
  {
    id: 'db1', kind: 'debate', category: 'Hot Takes', author: 'rohan_mum', age: '3h',
    headline: 'Is working from home better than office work?',
    desc: 'Hybrid mandates are back across Bengaluru and Pune tech parks.',
    yesPct: 79, total: 19120, cities: [['Bengaluru', 86], ['Pune', 81], ['Mumbai', 72]],
    takes: [t('db1a', 'aarav_blr', 'Saves 2 hours of Silk Board traffic every single day.', 318), t('db1b', 'kabir_del', 'Juniors learn nothing on mute. Office wins for year one.', 144)],
    status: 'open', opinion: true, comments: 84,
  },
  {
    id: 'db2', kind: 'debate', category: 'Cinema', author: 'ananya_hyd', age: '6h',
    headline: 'Are 8-episode OTT thrillers better than 3-hour theatricals?',
    desc: 'Streaming budgets are rising while theatrical windows shrink.',
    yesPct: 64, total: 11450, cities: [['Hyderabad', 58], ['Mumbai', 71], ['Delhi', 66]],
    takes: [t('db2a', 'divya_hyd', 'Interval biryani is part of the movie. Theatre wins.', 201)],
    status: 'open', opinion: true, comments: 42,
  },
  {
    id: 'db3', kind: 'debate', category: 'Everyday', author: 'karthik_vsk', age: '1d',
    headline: 'Will Vizag metro start construction before 2028?',
    desc: 'Tenders were floated this year. Land acquisition is the open question.',
    yesPct: 46, total: 8730, cities: [['Visakhapatnam', 52], ['Hyderabad', 44], ['Bengaluru', 41]],
    resolution: { rule: 'YES if civil works officially begin before 1 Jan 2028.', source: 'State government notification' },
    takes: [t('db3a', 'teja_vsk', 'Beach Road traffic says we needed it yesterday.', 93)],
    status: 'open', comments: 27,
  },
  {
    id: 'db4', kind: 'debate', category: 'Tech', author: 'meera_chn', age: '2d',
    headline: 'Should colleges allow AI tools in exams?',
    desc: 'Several autonomous colleges are piloting open-AI assessments.',
    yesPct: 38, total: 22610, cities: [['Chennai', 35], ['Bengaluru', 44], ['Delhi', 33]],
    takes: [t('db4a', 'sana_pune', 'Test judgement, not memory. Allow it with viva.', 167)],
    status: 'open', opinion: true, comments: 119,
  },

  // ---------- Live Pulse ----------
  {
    id: 'l1', kind: 'live', category: 'Cricket', event: 'IND vs AUS · 16th over',
    headline: 'Should India bring in a spinner next over?', yesPct: 66, total: 48200, viewers: 48200,
    cities: [], takes: [], status: 'open', opinion: true,
  },
  {
    id: 'l2', kind: 'live', category: 'Cinema', event: 'Teaser drop · first hour',
    headline: 'Will the teaser cross 15M views in 24 hours?', yesPct: 79, total: 22700, viewers: 22700,
    resolution: { rule: 'YES if the official upload shows ≥ 15M views at 24h.', source: 'youtube.com' },
    cities: [], takes: [], status: 'open',
  },
  {
    id: 'l3', kind: 'live', category: 'Tech', event: 'Developer day keynote',
    headline: 'Will the new voice API launch with a free tier for students?', yesPct: 85, total: 9400, viewers: 9400,
    resolution: { rule: 'YES if official pricing lists a free student tier.', source: 'Official pricing page' },
    cities: [], takes: [], status: 'open',
  },
  {
    id: 'l4', kind: 'live', category: 'Cricket', event: 'WPL · powerplay',
    headline: 'Will Mumbai score 50+ in the powerplay?', yesPct: 58, total: 12100, viewers: 12100,
    resolution: { rule: 'YES if 50 or more runs after 6.0 overs.', source: 'Official scorecard' },
    cities: [], takes: [], status: 'open',
  },

  // ---------- Gang-only ----------
  {
    id: 'gq1', kind: 'gang', gangId: 'g1', category: 'Everyday',
    headline: 'Will Koramangala get its 2nd flyover lane open before Diwali?',
    yesPct: 36, total: 14, cities: [], takes: [], status: 'open',
    resolution: { rule: 'YES if BBMP opens the lane to traffic before Diwali.', source: 'BBMP notice' },
  },
  {
    id: 'gq2', kind: 'gang', gangId: 'g2', category: 'Cricket',
    headline: 'Will Rohit open in the next home ODI?',
    yesPct: 71, total: 11, cities: [], takes: [], status: 'open',
    resolution: { rule: 'YES if he opens the batting in the next home ODI.', source: 'Official scorecard' },
  },

  // ---------- Your resolved history (shows on Calls) ----------
  {
    id: 'h1', kind: 'history', category: 'Cricket', date: '16 Dec',
    headline: 'Will Shubman Gill score a 50+ in the 1st innings?', yesPct: 61, total: 28400,
    cities: [], takes: [], status: 'resolved', outcome: 'YES', evidence: 'bcci.tv', finalNote: '78*',
  },
  {
    id: 'h2', kind: 'history', category: 'Tech', date: '12 Dec',
    headline: 'Will a made-in-India flagship phone ship before Q4?', yesPct: 62, total: 17300,
    cities: [], takes: [], status: 'resolved', outcome: 'NO', evidence: 'Company newsroom',
  },
  {
    id: 'h3', kind: 'history', category: 'Cinema', date: '09 Dec',
    headline: 'Will the Diwali OTT premiere beat its theatrical opening buzz?', yesPct: 72, total: 20900,
    cities: [], takes: [], status: 'resolved', outcome: 'NO', evidence: 'Platform top-10 list',
  },
  {
    id: 'h4', kind: 'history', category: 'Everyday', date: '05 Dec',
    headline: 'Will Bengaluru record a sub-15°C morning before Dec 10?', yesPct: 55, total: 9800,
    cities: [], takes: [], status: 'resolved', outcome: 'YES', evidence: 'IMD Bengaluru',
  },
];

// Calls you made before this session (keyed by question id)
export const initialCalls = {
  h1: { choice: 'YES', conviction: 'sure' },
  h2: { choice: 'NO', conviction: 'hunch' },
  h3: { choice: 'YES', conviction: 'hunch' },
  h4: { choice: 'YES', conviction: 'sure' },
};

// Leaderboard pool (min. 20 resolved calls to rank)
export const rankPool = [
  { handle: 'ananya_hyd', city: 'Hyderabad', iq: 1580, acc: 81.2, resolved: 85, streak: 19, weekly: 38, monthly: 164 },
  { handle: 'aarav_blr', city: 'Bengaluru', iq: 1420, acc: 76.5, resolved: 68, streak: 14, weekly: 42, monthly: 131, you: true },
  { handle: 'rohan_mum', city: 'Mumbai', iq: 1390, acc: 74.8, resolved: 103, streak: 9, weekly: 21, monthly: 96 },
  { handle: 'karthik_vsk', city: 'Visakhapatnam', iq: 1355, acc: 74.0, resolved: 50, streak: 11, weekly: 55, monthly: 120 },
  { handle: 'meera_chn', city: 'Chennai', iq: 1310, acc: 73.2, resolved: 56, streak: 8, weekly: 12, monthly: 88 },
  { handle: 'kabir_del', city: 'Delhi', iq: 1285, acc: 71.4, resolved: 49, streak: 15, weekly: 30, monthly: 102 },
  { handle: 'divya_hyd', city: 'Hyderabad', iq: 1240, acc: 70.8, resolved: 65, streak: 6, weekly: 18, monthly: 70 },
  { handle: 'sana_pune', city: 'Pune', iq: 1222, acc: 70.1, resolved: 44, streak: 4, weekly: 47, monthly: 90 },
  { handle: 'nikhil_blr', city: 'Bengaluru', iq: 1214, acc: 69.8, resolved: 72, streak: 12, weekly: 9, monthly: 64 },
  { handle: 'priya_mum', city: 'Mumbai', iq: 1198, acc: 69.0, resolved: 39, streak: 3, weekly: 26, monthly: 58 },
  { handle: 'arjun_blr', city: 'Bengaluru', iq: 1176, acc: 68.4, resolved: 41, streak: 7, weekly: 33, monthly: 77 },
  { handle: 'isha_del', city: 'Delhi', iq: 1150, acc: 67.9, resolved: 37, streak: 2, weekly: 15, monthly: 49 },
  { handle: 'teja_vsk', city: 'Visakhapatnam', iq: 1132, acc: 67.5, resolved: 33, streak: 5, weekly: 40, monthly: 81 },
  { handle: 'farhan_hyd', city: 'Hyderabad', iq: 1101, acc: 66.8, resolved: 52, streak: 1, weekly: 7, monthly: 35 },
  { handle: 'lakshmi_chn', city: 'Chennai', iq: 1093, acc: 66.2, resolved: 30, streak: 6, weekly: 19, monthly: 44 },
];

export const RANK_CITIES = ['Bengaluru', 'Mumbai', 'Hyderabad', 'Chennai', 'Delhi', 'Visakhapatnam', 'Pune', 'Kolkata'];

export const initialFollowing = ['ananya_hyd', 'rohan_mum', 'meera_chn', 'karthik_vsk', 'nikhil_blr'];

export const initialGangs = [
  {
    id: 'g1', name: 'Koramangala Hot Takes', members: 18, winner: 'ananya_hyd', yourRank: 2, code: 'CALLIT-BLR-94',
    board: [
      { handle: 'ananya_hyd', acc: 81.2, streak: 19 },
      { handle: 'aarav_blr', acc: 76.5, streak: 14 },
      { handle: 'rohan_mum', acc: 72.0, streak: 9 },
      { handle: 'nikhil_blr', acc: 70.4, streak: 12 },
    ],
  },
  {
    id: 'g2', name: 'Wankhede Watchparty', members: 12, winner: 'rohan_mum', yourRank: 1, code: 'CALLIT-MUM-12',
    board: [
      { handle: 'aarav_blr', acc: 76.5, streak: 14 },
      { handle: 'rohan_mum', acc: 74.8, streak: 9 },
      { handle: 'priya_mum', acc: 69.0, streak: 3 },
    ],
  },
];

export const gangBattle = {
  ends: 'Sun 11:59 PM',
  home: { name: 'Koramangala Hot Takes', acc: 78.4 },
  away: { name: 'Bandra Film Club', acc: 74.1 },
};

export const friendActivity = [
  { id: 'fa1', user: 'ananya_hyd', text: 'called YES (100% Sure) on "Will India reach the final?"', meta: '12m ago · Koramangala Hot Takes' },
  { id: 'fa2', user: 'meera_chn', text: 'unlocked the "Cinema Critic" badge', meta: '1h ago' },
  { id: 'fa3', user: 'rohan_mum', text: 'started a debate: "Is working from home better than office work?"', meta: '3h ago' },
];

export const initialNotifications = [
  { id: 'n1', type: 'resolved', title: 'You nailed "Will Shubman Gill score 50+?"', body: 'Tap to make your I Called It story card.', time: '14m', read: false, target: { screen: 'ShareCard', params: { qid: 'h1' } } },
  { id: 'n2', type: 'invite', title: '@ananya_hyd invited you to Hyderabad Cinema Buffs', body: '16 members · Weekly battle starts Monday.', time: '1h', read: false, invite: { name: 'Hyderabad Cinema Buffs', members: 16 } },
  { id: 'n3', type: 'rank', title: 'You\u2019re #1 in Bengaluru', body: 'Prediction IQ rose +42 to 1,420 this week.', time: '3h', read: false, target: { screen: 'Tabs', params: { screen: 'Ranks' } } },
  { id: 'n4', type: 'streak', title: 'Keep your 14-day streak alive', body: 'Make 1 more call before midnight IST.', time: '5h', read: true, target: { screen: 'Tabs', params: { screen: 'Pulse' } } },
  { id: 'n5', type: 'debate', title: '@rohan_mum\u2019s debate crossed 19k calls', body: '"Is working from home better than office work?"', time: '1d', read: true, target: { screen: 'Question', params: { qid: 'db1' } } },
  { id: 'n6', type: 'achievement', title: 'Unlocked "Cricket Expert" badge', body: '82% accuracy across 28 resolved cricket calls.', time: '2d', read: true, target: { screen: 'Tabs', params: { screen: 'Profile' } } },
];

export const badges = [
  { id: 'first', name: 'First Call', icon: 'check-decagram-outline', unlocked: true },
  { id: 'sharp', name: 'Sharp Mind', icon: 'brain', unlocked: true },
  { id: 'contra', name: 'Contrarian', icon: 'swap-horizontal', unlocked: true },
  { id: 'cricket', name: 'Cricket Expert', icon: 'cricket', unlocked: true },
  { id: 'cinema', name: 'Cinema Critic', icon: 'movie-open-outline', unlocked: true },
  { id: 'tech', name: 'Tech Insider', icon: 'chip', unlocked: true },
  { id: 'streak30', name: '30-Day Streak', icon: 'fire', unlocked: false, hint: '16 days to go' },
  { id: 'oracle', name: 'Oracle', icon: 'crystal-ball', unlocked: false, hint: '90% over 50 calls' },
];

export const adminMetrics = [
  { label: 'Total users (sample)', value: '412,800', sub: '+14.2% MoM', tone: 'yes' },
  { label: 'Daily active users', value: '94,320', sub: '6.8 calls/user avg', tone: 'muted' },
  { label: 'New registrations (24h)', value: '3,840', sub: 'Top city: Bengaluru', tone: 'muted' },
];

export const initialModeration = [
  { id: 'm1', kind: 'Take', who: 'user_991', text: '"Best deals here → bit.ly/xxxx"', reason: 'Off-topic promotional link' },
  { id: 'm2', kind: 'Question', who: 'user_204', text: '"Will my neighbour\u2019s wedding get called off?"', reason: 'About a private individual' },
  { id: 'm3', kind: 'Take', who: 'user_377', text: '"YES YES YES YES YES YES"', reason: 'Spam / repeated text' },
];

export const initialCampaigns = [
  { id: 'c1', brand: 'Nimbus Phones', title: 'Transparent-back phones', calls: '12.4k', ctr: '4.8%', active: true },
  { id: 'c2', brand: 'FizzUp', title: 'Cold coffee vs chai in metros', calls: '8.1k', ctr: '3.9%', active: false },
];
