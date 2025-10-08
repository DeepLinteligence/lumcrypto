const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://0ec90b57d6e95fcbda19832f.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJib2x0IiwicmVmIjoiMGVjOTBiNTdkNmU5NWZjYmRhMTk4MzJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODE1NzQsImV4cCI6MTc1ODg4MTU3NH0.9I8-U0x86Ak8t2DGaIk0HfvTSLsAyzdnz-Nw00mMkKw'
);

const sampleQuizzes = [
  {
    lessonId: 'what-is-a-stop-loss-order',
    question: 'What is the main purpose of a stop-loss order?',
    options: [
      'To maximize profits automatically',
      'To buy more assets during dips',
      'To limit downside risk at a predetermined price',
      'To eliminate all trading risk',
    ],
    correctIndex: 2,
  },
  {
    lessonId: 'what-is-bitcoin',
    question: 'What makes Bitcoin decentralized?',
    options: [
      'It is controlled by a central bank',
      'No single entity controls the network',
      'It requires government approval',
      'Banks process all transactions',
    ],
    correctIndex: 1,
  },
  {
    lessonId: 'what-is-a-blockchain',
    question: 'What is a blockchain?',
    options: [
      'A type of cryptocurrency',
      'A distributed ledger technology',
      'A centralized database',
      'A trading platform',
    ],
    correctIndex: 1,
  },
  {
    lessonId: 'what-is-cryptocurrency',
    question: 'What is the key feature of cryptocurrency?',
    options: [
      'Government control',
      'Physical form',
      'Cryptographic security',
      'Bank intermediaries',
    ],
    correctIndex: 2,
  },
  {
    lessonId: 'how-to-store-bitcoin',
    question: 'What is the safest way to store large amounts of cryptocurrency?',
    options: [
      'On an exchange',
      'In a hardware wallet',
      'Written on paper only',
      'In email',
    ],
    correctIndex: 1,
  },
];

async function seedQuizzes() {
  console.log('Seeding sample quizzes...\n');

  for (const quiz of sampleQuizzes) {
    const { data: lesson } = await supabase
      .from('academy_lessons')
      .select('id')
      .eq('id', quiz.lessonId)
      .maybeSingle();

    if (!lesson) {
      await supabase.from('academy_lessons').insert({
        id: quiz.lessonId,
        title: quiz.lessonId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        summary: 'Educational content from Binance Academy',
        url: `https://academy.binance.com/en/articles/${quiz.lessonId}`,
      });
    }

    const { data: existing } = await supabase
      .from('quizzes')
      .select('id')
      .eq('lesson_id', quiz.lessonId)
      .maybeSingle();

    if (!existing) {
      const { error } = await supabase.from('quizzes').insert({
        lesson_id: quiz.lessonId,
        question: quiz.question,
        options: quiz.options,
        correct_index: quiz.correctIndex,
        xp_reward: 10,
      });

      if (error) {
        console.log(`❌ Error seeding quiz for ${quiz.lessonId}:`, error.message);
      } else {
        console.log(`✅ Seeded quiz for: ${quiz.lessonId}`);
      }
    } else {
      console.log(`⏭️  Quiz already exists for: ${quiz.lessonId}`);
    }
  }

  console.log('\n✨ Seeding complete!');
}

seedQuizzes().catch(console.error);
