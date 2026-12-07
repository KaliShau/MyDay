import type { NewsTopic } from '@/entities/news'

export interface NewsSource {
  id: string
  name: string
  url: string
  topics: NewsTopic[]
}

export const NEWS_SOURCES: NewsSource[] = [
  { id: 'lenta', name: 'Lenta.ru', url: 'https://lenta.ru/rss/news', topics: ['мир'] },
  { id: 'tass', name: 'ТАСС', url: 'https://tass.ru/rss/v2.xml', topics: ['политика'] },
  { id: 'interfax', name: 'Интерфакс', url: 'https://www.interfax.ru/rss', topics: ['политика'] },
  { id: 'rbc', name: 'РБК', url: 'https://rssexport.rbc.ru/rbcnews/news/30/full.rss', topics: ['бизнес'] },
  { id: 'habr', name: 'Хабр', url: 'https://habr.com/ru/rss/news/?fl=ru', topics: ['технологии'] },
  { id: 'nplus1', name: 'N + 1', url: 'https://nplus1.ru/rss', topics: ['наука'] },
  { id: 'championat', name: 'Чемпионат', url: 'https://www.championat.com/rss/news/', topics: ['спорт'] },
]

export const TOPIC_KEYWORDS: Record<NewsTopic, string[]> = {
  технологии: ['технолог', 'нейросет', 'искусственн', 'приложен', 'смартфон', 'android', 'apple', 'google', 'разработ', 'программ', 'сервер', 'гаджет', 'интернет', 'кибер', 'робот', 'чип', 'gpt', 'openai'],
  наука: ['наук', 'исследован', 'учён', 'учен', 'физик', 'хими', 'биолог', 'астроном', 'космос', 'археолог', 'климат', 'эксперимент', 'экспед'],
  бизнес: ['бизнес', 'компани', 'рынок', 'банк', 'эконом', 'инвест', 'рубл', 'доллар', 'акци', 'стартап', 'предпринимат', 'налог', 'бюджет'],
  политика: ['политик', 'президент', 'правительств', 'госдум', 'кремл', 'выбор', 'закон', 'министр', 'партия', 'санкц', 'путин'],
  мир: ['в мире', 'сша', 'европ', 'украин', 'китай', 'трамп', 'нато', 'оон', 'израил', 'иран', 'военн', 'конфликт', 'беженц'],
  спорт: ['спорт', 'футбол', 'хокке', 'матч', 'чемпион', 'олимпи', 'тренер', 'клуб', 'теннис', 'бокс', 'баскет'],
  культура: ['культур', 'театр', 'выставк', 'музе', 'книг', 'литератур', 'фестивал', 'искусств'],
  кино: ['кино', 'фильм', 'сериал', 'актер', 'актёр', 'режиссер', 'режиссёр', 'оскар', 'кинопрем', 'съёмк', 'съемк'],
  музыка: ['музык', 'альбом', 'песн', 'концерт', 'певц', 'групп', 'рэп', 'рок'],
  путешествия: ['путешеств', 'туризм', 'турист', 'отел', 'авиакомпан', 'виз', 'курорт', 'рейс'],
  здоровье: ['здоров', 'медицин', 'врач', 'болезн', 'лекарств', 'вакцин', 'вирус', 'ожирен', 'питани'],
  авто: ['авто', 'машин', 'автомобил', 'электромоб', 'водител', 'дорог', 'дтп', 'бензин'],
}

export const FETCH_TIMEOUT_MS = 8_000
export const CACHE_TTL_MS = 10 * 60 * 1000
export const MAX_ITEMS_PER_SOURCE = 30
export const MAX_PER_SOURCE_IN_FEED = 4
export const LIKE_WEIGHT = 1
export const DISLIKE_WEIGHT = -0.75
export const MAX_TOPIC_WEIGHT = 8
