import React, { createContext, useContext, useMemo, useReducer, useEffect } from 'react';
import {
  baseUser, baseStats, initialQuestions, initialCalls, initialGangs, initialNotifications,
  initialFollowing, initialModeration, initialCampaigns, DAILY_DONE_BEFORE,
} from './data';

// IQ scoring: conviction raises both the reward and the risk.
export const IQ_RULES = {
  hunch: { win: 18, loss: -6 },
  sure: { win: 30, loss: -15 },
};

let uid = 100;
const nextId = (p) => `${p}${++uid}`;

const initialState = () => ({
  onboarded: false,
  user: { ...baseUser },
  questions: initialQuestions.map((q) => ({ ...q, takes: [...(q.takes || [])] })),
  calls: { ...initialCalls },
  upvoted: {},
  following: [...initialFollowing],
  reported: {},
  gangs: initialGangs.map((g) => ({ ...g })),
  notifications: initialNotifications.map((n) => ({ ...n })),
  moderation: [...initialModeration],
  campaigns: initialCampaigns.map((c) => ({ ...c })),
  sessionIq: 0, // IQ change from resolutions in this session
  sessionResolved: 0,
  sessionCorrect: 0,
  dailyDone: DAILY_DONE_BEFORE,
  settings: { haptics: true, pushResolved: true, pushGang: true, pushStreak: true },
  toast: null,
});

function pushNotification(state, n) {
  return [{ id: nextId('n'), time: 'now', read: false, ...n }, ...state.notifications];
}

function reducer(state, action) {
  switch (action.type) {
    case 'COMPLETE_ONBOARDING': {
      const user = { ...state.user, ...action.user };
      const old = state.user.handle;
      if (user.handle === old) return { ...state, onboarded: true, user };
      // the demo persona's history follows whatever handle the tester picks
      const swap = (h) => (h === old ? user.handle : h);
      return {
        ...state,
        onboarded: true,
        user,
        gangs: state.gangs.map((g) => ({ ...g, winner: swap(g.winner), board: g.board.map((m) => ({ ...m, handle: swap(m.handle) })) })),
        questions: state.questions.map((q) => ({ ...q, author: q.author && swap(q.author), takes: (q.takes || []).map((tk) => ({ ...tk, user: swap(tk.user), mine: tk.user === old || tk.mine })) })),
      };
    }

    case 'CALL': {
      const { qid, choice, conviction } = action;
      if (state.calls[qid]) return state; // calls are locked once made
      const q = state.questions.find((x) => x.id === qid);
      const questions = state.questions.map((x) => {
        if (x.id !== qid) return x;
        // the sample crowd absorbs your call so the split reacts
        const yesVotes = Math.round((x.yesPct / 100) * x.total) + (choice === 'YES' ? 1 : 0);
        const total = x.total + 1;
        return { ...x, total, yesPct: Math.round((yesVotes / total) * 100) };
      });
      return {
        ...state,
        questions,
        calls: { ...state.calls, [qid]: { choice, conviction: conviction || 'hunch', at: Date.now() } },
        dailyDone: q && q.kind === 'daily' ? state.dailyDone + 1 : state.dailyDone,
      };
    }

    case 'UPVOTE': {
      const key = `${action.qid}:${action.takeId}`;
      const on = !state.upvoted[key];
      return {
        ...state,
        upvoted: { ...state.upvoted, [key]: on },
        questions: state.questions.map((q) => (q.id !== action.qid ? q : {
          ...q,
          takes: q.takes.map((tk) => (tk.id === action.takeId ? { ...tk, up: tk.up + (on ? 1 : -1) } : tk)),
        })),
      };
    }

    case 'ADD_TAKE':
      return {
        ...state,
        questions: state.questions.map((q) => (q.id !== action.qid ? q : {
          ...q,
          comments: (q.comments || 0) + 1,
          takes: [{ id: nextId('tk'), user: state.user.handle, text: action.text, up: 0, mine: true }, ...q.takes],
        })),
      };

    case 'FOLLOW': {
      const has = state.following.includes(action.handle);
      return { ...state, following: has ? state.following.filter((h) => h !== action.handle) : [...state.following, action.handle] };
    }

    case 'REPORT':
      return { ...state, reported: { ...state.reported, [action.qid]: true } };

    case 'PUBLISH_QUESTION': {
      const q = {
        id: nextId('u'), kind: 'debate', author: state.user.handle, age: 'now', yesPct: 50, total: 0,
        cities: [], takes: [], comments: 0, status: 'review', ...action.q,
      };
      return {
        ...state,
        questions: [q, ...state.questions],
        moderation: q.status === 'review'
          ? [{ id: nextId('m'), kind: 'New question', who: state.user.handle, text: `"${q.headline}"`, reason: 'Awaiting review before going public', qid: q.id }, ...state.moderation]
          : state.moderation,
      };
    }

    case 'RESOLVE': {
      const { qid, outcome, evidence } = action;
      const q = state.questions.find((x) => x.id === qid);
      if (!q || q.status === 'resolved' || q.status === 'void') return state;
      const questions = state.questions.map((x) => (x.id === qid ? { ...x, status: outcome === 'VOID' ? 'void' : 'resolved', outcome, evidence, date: 'Today' } : x));
      const mine = state.calls[qid];
      let { sessionIq, sessionResolved, sessionCorrect, notifications } = state;
      if (mine && outcome !== 'VOID') {
        const correct = mine.choice === outcome;
        const rule = IQ_RULES[mine.conviction] || IQ_RULES.hunch;
        const delta = correct ? rule.win : rule.loss;
        sessionIq += delta; sessionResolved += 1; sessionCorrect += correct ? 1 : 0;
        notifications = pushNotification({ notifications }, correct ? {
          type: 'resolved', title: `You nailed "${q.headline}"`, body: `Resolved ${outcome} · Prediction IQ +${delta}. Tap to make your story card.`, target: { screen: 'ShareCard', params: { qid } },
        } : {
          type: 'missed', title: `Missed: "${q.headline}"`, body: `Resolved ${outcome} · Prediction IQ ${delta}. Every forecaster misses some.`, target: { screen: 'Tabs', params: { screen: 'Calls' } },
        });
      } else if (mine && outcome === 'VOID') {
        notifications = pushNotification({ notifications }, {
          type: 'void', title: `Voided: "${q.headline}"`, body: 'This call was cancelled. No change to your Prediction IQ.', target: { screen: 'Tabs', params: { screen: 'Calls' } },
        });
      }
      return { ...state, questions, sessionIq, sessionResolved, sessionCorrect, notifications };
    }

    case 'SCHEDULE_CALL': {
      const q = {
        id: nextId('s'), kind: 'daily', yesPct: 50, total: 0, cities: [], takes: [], status: 'open', closes: 'Today, 7:00 PM', ...action.q,
      };
      return { ...state, questions: [...state.questions, q] };
    }

    case 'MODERATE': {
      const item = state.moderation.find((m) => m.id === action.id);
      let questions = state.questions;
      if (item && item.qid) {
        questions = questions.map((q) => (q.id !== item.qid ? q : { ...q, status: action.decision === 'approve' ? 'open' : 'rejected' }));
      }
      let notifications = state.notifications;
      if (item && item.qid) {
        notifications = pushNotification(state, action.decision === 'approve'
          ? { type: 'debate', title: 'Your question is live', body: item.text, target: { screen: 'Question', params: { qid: item.qid } } }
          : { type: 'void', title: 'Your question wasn\u2019t approved', body: `${item.text} didn\u2019t meet the community guidelines.` });
      }
      return { ...state, questions, notifications, moderation: state.moderation.filter((m) => m.id !== action.id) };
    }

    case 'TOGGLE_CAMPAIGN':
      return { ...state, campaigns: state.campaigns.map((c) => (c.id === action.id ? { ...c, active: !c.active } : c)) };

    case 'CREATE_GANG':
      return {
        ...state,
        gangs: [{ id: nextId('g'), name: action.name, members: 1, winner: state.user.handle, yourRank: 1, code: `CALLIT-${state.user.city.slice(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`, board: [{ handle: state.user.handle, acc: 76.5, streak: 14 }], isNew: true }, ...state.gangs],
      };

    case 'JOIN_GANG':
      return {
        ...state,
        gangs: [...state.gangs, { id: nextId('g'), name: action.name, members: action.members || 9, winner: 'ananya_hyd', yourRank: action.members ? action.members + 1 : 10, code: action.code, board: [{ handle: 'ananya_hyd', acc: 81.2, streak: 19 }, { handle: state.user.handle, acc: 76.5, streak: 14 }] }],
      };

    case 'LEAVE_GANG':
      return { ...state, gangs: state.gangs.filter((g) => g.id !== action.id) };

    case 'INVITE_RESPONSE': {
      const n = state.notifications.find((x) => x.id === action.nid);
      let gangs = state.gangs;
      if (n && action.accept) {
        gangs = [...gangs, { id: nextId('g'), name: n.invite.name, members: n.invite.members + 1, winner: 'ananya_hyd', yourRank: n.invite.members + 1, code: 'CALLIT-HYD-31', board: [{ handle: 'ananya_hyd', acc: 81.2, streak: 19 }, { handle: state.user.handle, acc: 76.5, streak: 14 }] }];
      }
      return {
        ...state,
        gangs,
        notifications: state.notifications.map((x) => (x.id === action.nid ? { ...x, read: true, invite: null, body: action.accept ? 'Joined · say hi to the gang.' : 'Invite declined.' } : x)),
      };
    }

    case 'MARK_READ':
      return { ...state, notifications: state.notifications.map((n) => (n.id === action.id ? { ...n, read: true } : n)) };
    case 'MARK_ALL_READ':
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) };

    case 'LIVE_TICK':
      return {
        ...state,
        questions: state.questions.map((q) => {
          if (q.kind !== 'live' || q.status !== 'open') return q;
          const viewers = q.viewers + Math.floor(Math.random() * 120);
          const drift = Math.random() < 0.5 ? -1 : 1;
          const yesPct = Math.min(95, Math.max(5, q.yesPct + (Math.random() < 0.35 ? drift : 0)));
          return { ...q, viewers, total: q.total + Math.floor(Math.random() * 60), yesPct };
        }),
      };

    case 'SETTING':
      return { ...state, settings: { ...state.settings, [action.key]: action.value } };

    case 'TOAST':
      return { ...state, toast: { msg: action.msg, id: Date.now() } };
    case 'CLEAR_TOAST':
      return { ...state, toast: null };

    case 'RESET':
      return initialState();

    default:
      return state;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  useEffect(() => {
    if (!state.toast) return undefined;
    const id = setTimeout(() => dispatch({ type: 'CLEAR_TOAST' }), 2400);
    return () => clearTimeout(id);
  }, [state.toast]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  return useContext(Ctx);
}

// ---------- selectors ----------
export function getStats(state) {
  const resolved = baseStats.resolved + state.sessionResolved;
  const correct = baseStats.correct + state.sessionCorrect;
  const open = Object.keys(state.calls).filter((id) => {
    const q = state.questions.find((x) => x.id === id);
    return q && q.status === 'open' && !q.opinion;
  }).length;
  return {
    iq: baseStats.iq + state.sessionIq,
    iqThisWeek: baseStats.iqThisWeek + state.sessionIq,
    resolved,
    correct,
    missed: resolved - correct,
    accuracy: (correct / resolved) * 100,
    streak: baseStats.streak,
    freezes: baseStats.freezes,
    open,
  };
}

export function useQuestion(qid) {
  const { state } = useStore();
  return state.questions.find((q) => q.id === qid);
}

export const fmtK = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : `${n}`);
export const fmtNum = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
