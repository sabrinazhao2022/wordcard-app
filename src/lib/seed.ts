import {
  LOCAL_USER_ID,
  type CardStatus,
  type DatabaseSnapshot,
  type Deck,
  type ReviewArchive,
  type ReviewRecord,
  type UserCard,
  type Word,
} from '../types'
import { daysAgoKey, toDateKey, uid } from './utils'

interface SeedWord {
  word: string
  phonetic: string
  pos: string
  zh: string
  en: string
  col: string[]
  ex: [string, string][]
  status: CardStatus
  decks: string[]
  /** 该词进入 Review 的天数（可多个，模拟多次归档周期） */
  reviewDays?: number[]
  masteredDaysAgo?: number
}

const SEED_WORDS: SeedWord[] = [
  {
    word: 'ephemeral',
    phonetic: '/ɪˈfemərəl/',
    pos: 'adj.',
    zh: '短暂的；转瞬即逝的',
    en: 'Lasting for a very short time.',
    col: ['ephemeral nature', 'ephemeral trend', 'ephemeral pleasure'],
    ex: [['Fame in the digital age is often ephemeral.', '数字时代的名声往往转瞬即逝。']],
    status: 'active',
    decks: ['Academic English', 'GRE Vocabulary'],
  },
  {
    word: 'ubiquitous',
    phonetic: '/juːˈbɪkwɪtəs/',
    pos: 'adj.',
    zh: '无处不在的；普遍存在的',
    en: 'Present, appearing, or found everywhere.',
    col: ['ubiquitous presence', 'ubiquitous technology', 'ubiquitous computing'],
    ex: [['Smartphones have become ubiquitous in modern life.', '智能手机在现代生活中已无处不在。']],
    status: 'active',
    decks: ['Academic English', 'IELTS Vocabulary'],
  },
  {
    word: 'meticulous',
    phonetic: '/məˈtɪkjələs/',
    pos: 'adj.',
    zh: '一丝不苟的；极度细致的',
    en: 'Showing great attention to detail; very careful and precise.',
    col: ['meticulous attention', 'meticulous research', 'meticulous planning'],
    ex: [['She kept meticulous records of every experiment.', '她为每一次实验都做了详尽记录。']],
    status: 'active',
    decks: ['General English', 'GRE Vocabulary'],
  },
  {
    word: 'paradigm',
    phonetic: '/ˈpærədaɪm/',
    pos: 'n.',
    zh: '范式；典范；模式',
    en: 'A typical example or pattern of something; a model.',
    col: ['paradigm shift', 'dominant paradigm', 'new paradigm'],
    ex: [['The discovery triggered a paradigm shift in physics.', '这一发现引发了物理学的范式转变。']],
    status: 'active',
    decks: ['Academic English', 'GRE Vocabulary'],
  },
  {
    word: 'nuanced',
    phonetic: '/ˈnuːɑːnst/',
    pos: 'adj.',
    zh: '细腻的；有细微差别的',
    en: 'Characterized by subtle distinctions or delicate differences.',
    col: ['nuanced understanding', 'nuanced view', 'nuanced argument'],
    ex: [['His analysis offered a nuanced reading of the text.', '他的分析对该文本给出了细致入微的解读。']],
    status: 'active',
    decks: ['Academic English'],
  },
  {
    word: 'rigorous',
    phonetic: '/ˈrɪɡərəs/',
    pos: 'adj.',
    zh: '严谨的；严格的',
    en: 'Extremely thorough, accurate, and strict.',
    col: ['rigorous testing', 'rigorous standards', 'rigorous training'],
    ex: [['The hypothesis survived rigorous empirical testing.', '该假设经受住了严格的实证检验。']],
    status: 'active',
    decks: ['Academic English', 'IELTS Vocabulary'],
  },
  {
    word: 'coherent',
    phonetic: '/koʊˈhɪrənt/',
    pos: 'adj.',
    zh: '连贯的；条理清晰的',
    en: 'Logical and consistent; forming a unified whole.',
    col: ['coherent argument', 'coherent narrative', 'coherent theory'],
    ex: [['The paper presents a coherent framework for analysis.', '这篇论文提出了一个连贯的分析框架。']],
    status: 'active',
    decks: ['Academic English', 'IELTS Vocabulary'],
  },
  {
    word: 'empirical',
    phonetic: '/emˈpɪrɪkl/',
    pos: 'adj.',
    zh: '实证的；经验主义的',
    en: 'Based on observation or experiment rather than theory alone.',
    col: ['empirical evidence', 'empirical study', 'empirical data'],
    ex: [['The claim lacks empirical support.', '这一说法缺乏实证支持。']],
    status: 'active',
    decks: ['Academic English', 'GRE Vocabulary'],
  },
  {
    word: 'disparate',
    phonetic: '/ˈdɪspərət/',
    pos: 'adj.',
    zh: '截然不同的；无法相比的',
    en: 'Essentially different in kind; not allowing comparison.',
    col: ['disparate groups', 'disparate fields', 'disparate views'],
    ex: [['The study bridges disparate fields of research.', '这项研究连接了截然不同的研究领域。']],
    status: 'active',
    decks: ['GRE Vocabulary'],
  },
  {
    word: 'salient',
    phonetic: '/ˈseɪliənt/',
    pos: 'adj.',
    zh: '显著的；突出的',
    en: 'Most noticeable or important; prominent.',
    col: ['salient feature', 'salient point', 'salient issue'],
    ex: [['One salient feature of the data is its uneven distribution.', '数据的一个显著特征是分布不均。']],
    status: 'active',
    decks: ['Academic English', 'GRE Vocabulary'],
  },
  {
    word: 'plausible',
    phonetic: '/ˈplɔːzəbl/',
    pos: 'adj.',
    zh: '看似合理的；可信的',
    en: 'Seeming reasonable or probable; believable.',
    col: ['plausible explanation', 'plausible scenario', 'plausible cause'],
    ex: [['That is a plausible explanation, but it remains untested.', '那是个看似合理的解释，但仍未经检验。']],
    status: 'active',
    decks: ['General English', 'IELTS Vocabulary'],
  },
  {
    word: 'mitigate',
    phonetic: '/ˈmɪtɪɡeɪt/',
    pos: 'v.',
    zh: '减轻；缓解',
    en: 'To make something less severe, harmful, or painful.',
    col: ['mitigate risk', 'mitigate impact', 'mitigate effects'],
    ex: [['Planting trees can mitigate the effects of heat.', '植树可以缓解高温的影响。']],
    status: 'review',
    decks: ['Academic English', 'IELTS Vocabulary'],
    reviewDays: [5, 0],
  },
  {
    word: 'scrutiny',
    phonetic: '/ˈskruːtəni/',
    pos: 'n.',
    zh: '仔细审查；细致观察',
    en: 'Critical observation or examination.',
    col: ['under scrutiny', 'close scrutiny', 'public scrutiny'],
    ex: [['The policy came under intense public scrutiny.', '该政策受到公众的严格审视。']],
    status: 'review',
    decks: ['Academic English', 'GRE Vocabulary'],
    reviewDays: [1],
  },
  {
    word: 'pragmatic',
    phonetic: '/præɡˈmætɪk/',
    pos: 'adj.',
    zh: '务实的；实用主义的',
    en: 'Dealing with things sensibly and realistically.',
    col: ['pragmatic approach', 'pragmatic solution', 'pragmatic decision'],
    ex: [['We need a pragmatic approach to this problem.', '我们需要用务实的方法处理这个问题。']],
    status: 'review',
    decks: ['General English'],
    reviewDays: [2],
  },
  {
    word: 'ambiguous',
    phonetic: '/æmˈbɪɡjuəs/',
    pos: 'adj.',
    zh: '模棱两可的；含糊不清的',
    en: 'Open to more than one interpretation; unclear.',
    col: ['ambiguous meaning', 'ambiguous wording', 'ambiguous result'],
    ex: [['The wording of the question was ambiguous.', '这个问题的措辞模棱两可。']],
    status: 'review',
    decks: ['Academic English', 'IELTS Vocabulary'],
    reviewDays: [0],
  },
  {
    word: 'threshold',
    phonetic: '/ˈθreʃhoʊld/',
    pos: 'n.',
    zh: '门槛；临界点',
    en: 'The level or point at which something starts to happen or have an effect.',
    col: ['threshold value', 'cross the threshold', 'pain threshold'],
    ex: [['Sales crossed the threshold of one million.', '销售额突破了100万的门槛。']],
    status: 'mastered',
    decks: ['General English', 'Academic English'],
    masteredDaysAgo: 3,
  },
  {
    word: 'lexicon',
    phonetic: '/ˈleksɪkɒn/',
    pos: 'n.',
    zh: '词汇；词汇表；词典',
    en: 'The vocabulary of a person or a particular subject.',
    col: ['mental lexicon', 'technical lexicon', 'lexicon size'],
    ex: [['Children expand their mental lexicon rapidly.', '儿童的心理词汇量迅速扩大。']],
    status: 'mastered',
    decks: ['Linguistics'],
    masteredDaysAgo: 6,
  },
  {
    word: 'alleviate',
    phonetic: '/əˈliːvieɪt/',
    pos: 'v.',
    zh: '缓解；减轻（痛苦或问题）',
    en: 'To make suffering or a problem less severe.',
    col: ['alleviate pain', 'alleviate poverty', 'alleviate pressure'],
    ex: [['The measures helped alleviate traffic congestion.', '这些措施有助于缓解交通拥堵。']],
    status: 'mastered',
    decks: ['Academic English', 'IELTS Vocabulary'],
    masteredDaysAgo: 1,
  },
]

const DECK_NAMES = [
  'General English',
  'Academic English',
  'GRE Vocabulary',
  'IELTS Vocabulary',
  'Linguistics',
]

function at(dayKey: string, hour: number): string {
  return `${dayKey}T${String(hour).padStart(2, '0')}:00:00`
}

/** 首次启动时生成演示数据；日期基于当天动态计算 */
export function createSeedSnapshot(): DatabaseSnapshot {
  const now = new Date().toISOString()
  const words: Word[] = []
  const userCards: UserCard[] = []
  const reviewArchives: ReviewArchive[] = []
  const reviewRecords: ReviewRecord[] = []
  const nameToDeck = new Map<string, Deck>()

  DECK_NAMES.forEach((name, i) => {
    const deck: Deck = {
      id: uid('deck'),
      user_id: LOCAL_USER_ID,
      name,
      description: '',
      created_at: at(daysAgoKey(20 - i), 8),
    }
    nameToDeck.set(name, deck)
  })
  const decks = Array.from(nameToDeck.values())
  const deckWords: DatabaseSnapshot['deck_words'] = []

  SEED_WORDS.forEach((seed, index) => {
    const created = at(daysAgoKey(12 - (index % 10)), 9 + (index % 6))
    const word: Word = {
      id: uid('word'),
      word: seed.word,
      phonetic: seed.phonetic,
      part_of_speech: seed.pos,
      definition_zh: seed.zh,
      definition_en: seed.en,
      collocations: seed.col,
      examples: seed.ex.map(([en, zh]) => ({ en, zh })),
      created_at: created,
      updated_at: created,
    }
    words.push(word)

    const card: UserCard = {
      id: uid('card'),
      user_id: LOCAL_USER_ID,
      word_id: word.id,
      status: seed.status,
      created_at: created,
      updated_at: now,
      mastered_at: seed.masteredDaysAgo !== undefined ? at(daysAgoKey(seed.masteredDaysAgo), 15) : null,
      last_reviewed_at: null,
      srs_stage: 0,
      next_review_at: seed.status === 'review' ? toDateKey(now) : null,
    }
    userCards.push(card)

    seed.decks.forEach((deckName) => {
      const deck = nameToDeck.get(deckName)
      if (deck) {
        deckWords.push({
          id: uid('dw'),
          deck_id: deck.id,
          word_id: word.id,
          created_at: created,
        })
      }
    })

    seed.reviewDays?.forEach((daysAgo) => {
      const dayKey = daysAgoKey(daysAgo)
      const archive: ReviewArchive = {
        id: uid('arch'),
        user_id: LOCAL_USER_ID,
        user_card_id: card.id,
        archived_at: at(dayKey, 10),
        archive_date: dayKey,
        completed_at: daysAgo > 0 ? at(dayKey, 18) : null,
        status: daysAgo > 0 ? 'completed' : 'open',
      }
      reviewArchives.push(archive)
      if (daysAgo === 0) {
        reviewRecords.push({
          id: uid('rec'),
          user_id: LOCAL_USER_ID,
          user_card_id: card.id,
          review_archive_id: archive.id,
          reviewed_at: at(dayKey, 11),
          result: 'remembered',
          notes: '',
        })
      }
    })
  })

  return {
    version: 1,
    words,
    user_cards: userCards,
    decks,
    deck_words: deckWords,
    review_archives: reviewArchives,
    review_records: reviewRecords,
    settings: { showPhonetic: true, speechEnabled: true },
    study_sessions: [],
  }
}
