import { ReadingPlan, Verse, DailyPrompt } from '../types';

export const DAILY_PROMPTS: DailyPrompt[] = [
  { id: 'p1', question: 'What are three blessings you are profoundly grateful for this morning?', category: 'Gratitude' },
  { id: 'p2', question: 'Where did you sense calm or divine guidance in your day yesterday?', category: 'Awareness' },
  { id: 'p3', question: 'What burden or anxiety are you ready to lay down at the feet of Grace today?', category: 'Surrender' },
  { id: 'p4', question: 'Who in your life needs an extra dose of kindness, patience, or love today?', category: 'Service' },
  { id: 'p5', question: 'How is your spirit being called to grow or rest this week?', category: 'Growth' },
];

export const READING_PLANS: ReadingPlan[] = [
  {
    id: 'plan-peace',
    title: '7 Days of Unshakable Peace',
    description: 'Find calm amidst life’s storms with comforting verses on God’s protective presence.',
    durationDays: 7,
    category: 'Peace',
    verses: [
      { book: 'Philippians', chapter: 4, verse: 6, text: 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.', theme: 'Peace' },
      { book: 'John', chapter: 14, verse: 27, text: 'Peace I leave with you; my peace I give you. I do not give to you as the world gives. Do not let your hearts be troubled and do not be afraid.', theme: 'Peace' },
      { book: 'Psalm', chapter: 4, verse: 8, text: 'In peace I will lie down and sleep, for you alone, Lord, make me dwell in safety.', theme: 'Rest' },
      { book: 'Isaiah', chapter: 26, verse: 3, text: 'You will keep in perfect peace those whose minds are steadfast, because they trust in you.', theme: 'Trust' },
      { book: 'Romans', chapter: 15, verse: 13, text: 'May the God of hope fill you with all joy and peace as you trust in him, so that you may overflow with hope by the power of the Holy Spirit.', theme: 'Hope' },
      { book: 'Psalm', chapter: 29, verse: 11, text: 'The Lord gives strength to his people; the Lord blesses his people with peace.', theme: 'Strength' },
      { book: 'Colossians', chapter: 3, verse: 15, text: 'Let the peace of Christ rule in your hearts, since as members of one body you were called to peace. And be thankful.', theme: 'Harmony' },
    ]
  },
  {
    id: 'plan-strength',
    title: 'Renewed Strength & Courage',
    description: 'When weariness sets in, tap into the boundless well of divine endurance and power.',
    durationDays: 5,
    category: 'Strength',
    verses: [
      { book: 'Isaiah', chapter: 40, verse: 31, text: 'Those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint.', theme: 'Endurance' },
      { book: 'Joshua', chapter: 1, verse: 9, text: 'Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.', theme: 'Courage' },
      { book: 'Psalm', chapter: 46, verse: 1, text: 'God is our refuge and strength, an ever-present help in trouble.', theme: 'Refuge' },
      { book: 'Philippians', chapter: 4, verse: 13, text: 'I can do all things through Christ who strengthens me.', theme: 'Power' },
      { book: '2 Corinthians', chapter: 12, verse: 9, text: 'My grace is sufficient for you, for my power is made perfect in weakness.', theme: 'Grace' },
    ]
  },
  {
    id: 'plan-gratitude',
    title: 'The Heart of Gratitude',
    description: 'Shift your perspective and cultivate deep joy through daily thanksgiving.',
    durationDays: 5,
    category: 'Faith',
    verses: [
      { book: '1 Thessalonians', chapter: 5, verse: 16, text: 'Rejoice always, pray continually, give thanks in all circumstances; for this is God’s will for you in Christ Jesus.', theme: 'Joy' },
      { book: 'Psalm', chapter: 118, verse: 24, text: 'This is the day the Lord has made; let us rejoice and be glad in it.', theme: 'Present' },
      { book: 'Psalm', chapter: 107, verse: 1, text: 'Give thanks to the Lord, for he is good; his love endures forever.', theme: 'Love' },
      { book: 'Colossians', chapter: 3, verse: 17, text: 'And whatever you do, whether in word or deed, do it all in the name of the Lord Jesus, giving thanks to God the Father through him.', theme: 'Action' },
      { book: 'James', chapter: 1, verse: 17, text: 'Every good and perfect gift is from above, coming down from the Father of the heavenly lights.', theme: 'Gifts' },
    ]
  }
];

export const CURATED_VERSES: Verse[] = [
  { book: 'Proverbs', chapter: 3, verse: 5, text: 'Trust in the Lord with all your heart and lean not on your own understanding.', theme: 'Trust' },
  { book: 'Psalm', chapter: 23, verse: 1, text: 'The Lord is my shepherd, I lack nothing.', theme: 'Provision' },
  { book: 'Romans', chapter: 8, verse: 28, text: 'And we know that in all things God works for the good of those who love him, who have been called according to his purpose.', theme: 'Hope' },
  { book: 'Matthew', chapter: 11, verse: 28, text: 'Come to me, all you who are weary and burdened, and I will give you rest.', theme: 'Rest' },
  { book: 'Lamentations', chapter: 3, verse: 23, text: 'His mercies are new every morning; great is your faithfulness.', theme: 'Mercy' },
  { book: 'Psalm', chapter: 37, verse: 4, text: 'Take delight in the Lord, and he will give you the desires of your heart.', theme: 'Joy' },
  { book: 'Galatians', chapter: 5, verse: 22, text: 'But the fruit of the Spirit is love, joy, peace, forbearance, kindness, goodness, faithfulness...', theme: 'Spirit' },
  { book: 'Psalm', chapter: 119, verse: 105, text: 'Your word is a lamp for my feet, a light on my path.', theme: 'Guidance' },
];

export const INITIAL_PRAYERS = [
  {
    id: 'pr-1',
    title: 'Peace of mind for upcoming career transition',
    category: 'Personal' as const,
    description: 'Praying for clarity, open doors, and trust in God’s timing regarding the new job offer.',
    isAnswered: false,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
    updates: [
      { id: 'u1', date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0], note: 'Had a wonderful encouraging conversation with a mentor.' }
    ]
  },
  {
    id: 'pr-2',
    title: 'Grandmother’s health and speedy recovery',
    category: 'Health' as const,
    description: 'Lifting up Grandma Sarah for complete healing, strength, and comfort for the family.',
    isAnswered: false,
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString().split('T')[0],
    updates: [
      { id: 'u2', date: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0], note: 'Surgery went smoothly! Praise God.' }
    ]
  },
  {
    id: 'pr-3',
    title: 'Gratitude for safe travels and family reunion',
    category: 'Gratitude' as const,
    description: 'Thanking God for protecting everyone on the road and allowing us to gather in harmony.',
    isAnswered: true,
    createdAt: new Date(Date.now() - 86400000 * 12).toISOString().split('T')[0],
    answeredAt: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0],
    updates: []
  }
];

export const INITIAL_JOURNAL = [
  {
    id: 'j-1',
    date: new Date().toISOString().split('T')[0],
    title: 'Finding stillness in the morning light',
    content: 'Sat on the porch with a warm cup of tea as the sun rose. Read Psalm 46:10 "Be still, and know that I am God." Felt an overwhelming sense of calm wash over my racing thoughts. There is so much grace available if we only pause to receive it.',
    mood: 'Peaceful' as const,
    verseRef: 'Psalm 46:10'
  },
  {
    id: 'j-2',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    title: 'Trusting the unspoken prayers',
    content: 'Sometimes prayer doesn’t sound like words; it’s just sitting in silence knowing the Creator reads our heart. Surrendered the timeline of my project today.',
    mood: 'Reflective' as const,
    verseRef: 'Romans 8:26'
  }
];
