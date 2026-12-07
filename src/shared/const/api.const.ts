export const SERVER_URL = process.env.SERVER_URL

export const AUTH_API = {
  root: (url: string = '') => `${url ? url : ''}`,

  login: () => AUTH_API.root('/api/auth/login'),
  register: () => AUTH_API.root('/api/auth/register'),
  logout: () => AUTH_API.root('/api/auth/logout'),
}

export const USER_API = {
  root: (url: string = '') => `${url ? url : ''}`,

  updateInterests: (userId: string) => USER_API.root(`/api/users/${userId}`),
}

export const CALENDAR_API = {
  root: (url: string = '') => `${url ? url : ''}`,

  createCalendar: () => CALENDAR_API.root('/api/calendar/events'),
  deleteEvent: (eventId: string) =>
    CALENDAR_API.root(`/api/calendar/events/${eventId}`),
}

export const HABITS_API = {
  root: (url: string = '') => `${url ? url : ''}`,

  createHabit: () => HABITS_API.root('/api/habits'),
  setHabitCheckin: (habitId: string, date: string) =>
    HABITS_API.root(`/api/habits/${habitId}/checkins/${date}`),
  deleteHabitCheckin: (habitId: string, date: string) =>
    HABITS_API.root(`/api/habits/${habitId}/checkins/${date}`),
}

export const TAROT_API = {
  root: (url: string = '') => `${url ? url : ''}`,

  drawTarot: () => TAROT_API.root('/api/extras/tarot'),
}

export const NEWS_API = {
  root: (url: string = '') => `${url ? url : ''}`,

  saveNewReaction: (articleId: string) =>
    NEWS_API.root(`/api/news/reactions/${articleId}`),
  clearNewsReaction: (articleId: string) =>
    NEWS_API.root(`/api/news/reactions/${articleId}`),
  resetNewsAdaption: () => NEWS_API.root('/api/news/adaptation'),
}

export const DICE_API = {
  root: (url: string = '') => `${url ? url : ''}`,

  roll: () => DICE_API.root('/api/extras/dice'),
}
