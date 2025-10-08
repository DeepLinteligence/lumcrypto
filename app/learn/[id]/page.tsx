'use client';

import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth-context';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import { Zap, CheckCircle, ArrowLeft, Trophy } from 'lucide-react';
import { toast } from 'sonner';

interface Question {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
}

interface Lesson {
  id: string;
  title: string;
  description: string;
  content: string;
  xp_reward: number;
  category: string;
  questions: Question[];
}

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (user && params.id) {
      loadLesson();
    }
  }, [user, params.id]);

  async function loadLesson() {
    try {
      const { data: lessonData, error } = await supabase
        .from('learn_hub_lessons')
        .select('*, learn_hub_questions(*)')
        .eq('id', params.id)
        .single();

      if (error) throw error;

      const questions = (lessonData.learn_hub_questions || []).map((q: any) => ({
        ...q,
        options: Array.isArray(q.options) ? q.options : JSON.parse(q.options)
      }));

      setLesson({
        ...lessonData,
        questions
      });

    } catch (error) {
      console.error('Error loading lesson:', error);
      toast.error('Failed to load lesson');
    } finally {
      setLoading(false);
    }
  }

  function handleAnswerSelect(answerIndex: number) {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestion] = answerIndex;
    setSelectedAnswers(newAnswers);
  }

  function handleNextQuestion() {
    if (lesson && currentQuestion < lesson.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateScore();
    }
  }

  function calculateScore() {
    if (!lesson) return;

    let correct = 0;
    lesson.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correct_answer) {
        correct++;
      }
    });

    const percentage = (correct / lesson.questions.length) * 100;
    setScore(percentage);
    setShowResults(true);

    if (percentage >= 70) {
      completeLesson();
    }
  }

  async function completeLesson() {
    if (!user || !lesson) return;

    try {
      const { error: progressError } = await supabase
        .from('learn_hub_progress')
        .upsert({
          user_id: user.id,
          lesson_id: lesson.id,
          completed: true,
          score: score,
          completed_at: new Date().toISOString()
        });

      if (progressError) throw progressError;

      const { data: profileData } = await supabase
        .from('users')
        .select('xp')
        .eq('id', user.id)
        .single();

      const newXP = (profileData?.xp || 0) + lesson.xp_reward;

      const { error: updateError } = await supabase
        .from('users')
        .update({ xp: newXP })
        .eq('id', user.id);

      if (updateError) throw updateError;

      toast.success(`Lesson completed! +${lesson.xp_reward} XP`);

    } catch (error) {
      console.error('Error completing lesson:', error);
      toast.error('Failed to save progress');
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!lesson) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Lesson not found</p>
          <Button onClick={() => router.push('/learn')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Learn Hub
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  if (showResults) {
    const passed = score >= 70;

    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto">
          <Card className={`border-2 ${passed ? 'border-green-500' : 'border-orange-500'}`}>
            <CardContent className="pt-12 pb-12 text-center">
              <div className={`w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center ${
                passed ? 'bg-green-500/20' : 'bg-orange-500/20'
              }`}>
                {passed ? (
                  <Trophy className="h-12 w-12 text-green-500" />
                ) : (
                  <Zap className="h-12 w-12 text-orange-500" />
                )}
              </div>

              <h2 className="text-3xl font-bold mb-2">
                {passed ? 'Congratulations!' : 'Keep Learning!'}
              </h2>

              <p className="text-lg text-muted-foreground mb-6">
                You scored {score.toFixed(0)}%
              </p>

              {passed ? (
                <>
                  <div className="flex items-center justify-center gap-2 mb-8">
                    <Zap className="h-6 w-6 text-primary" />
                    <span className="text-2xl font-bold text-primary">
                      +{lesson.xp_reward} XP
                    </span>
                  </div>
                  <p className="text-muted-foreground mb-8">
                    You've successfully completed this lesson!
                  </p>
                </>
              ) : (
                <p className="text-muted-foreground mb-8">
                  You need 70% or higher to pass. Review the lesson and try again!
                </p>
              )}

              <div className="space-y-3">
                {!passed && (
                  <Button
                    onClick={() => {
                      setShowQuiz(false);
                      setShowResults(false);
                      setCurrentQuestion(0);
                      setSelectedAnswers([]);
                    }}
                    className="w-full max-w-xs glow-teal"
                  >
                    Review Lesson
                  </Button>
                )}
                <Button
                  onClick={() => router.push('/learn')}
                  variant="outline"
                  className="w-full max-w-xs"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Learn Hub
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (showQuiz) {
    const question = lesson.questions[currentQuestion];
    const isLastQuestion = currentQuestion === lesson.questions.length - 1;

    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <Button
              variant="ghost"
              onClick={() => setShowQuiz(false)}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Lesson
            </Button>

            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold">Quiz Time!</h2>
              <Badge variant="outline">
                Question {currentQuestion + 1} of {lesson.questions.length}
              </Badge>
            </div>

            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all"
                style={{
                  width: `${((currentQuestion + 1) / lesson.questions.length) * 100}%`
                }}
              />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">{question.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {question.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswerSelect(idx)}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    selectedAnswers[currentQuestion] === idx
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedAnswers[currentQuestion] === idx
                        ? 'border-primary bg-primary'
                        : 'border-muted-foreground'
                    }`}>
                      {selectedAnswers[currentQuestion] === idx && (
                        <CheckCircle className="h-4 w-4 text-primary-foreground" />
                      )}
                    </div>
                    <span>{option}</span>
                  </div>
                </button>
              ))}

              <Button
                onClick={handleNextQuestion}
                disabled={selectedAnswers[currentQuestion] === undefined}
                className="w-full mt-6 glow-teal"
              >
                {isLastQuestion ? 'Submit Quiz' : 'Next Question'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => router.push('/learn')}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Learn Hub
        </Button>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between gap-4 mb-2">
              <div>
                <CardTitle className="text-3xl mb-2">{lesson.title}</CardTitle>
                <p className="text-muted-foreground">{lesson.description}</p>
              </div>
              <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30">
                {lesson.category}
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Zap className="h-4 w-4 text-primary" />
              <span className="font-medium">+{lesson.xp_reward} XP on completion</span>
            </div>
          </CardHeader>
          <CardContent>
            <div
              className="prose prose-sm max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: lesson.content }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold mb-1">Ready to test your knowledge?</h3>
                <p className="text-sm text-muted-foreground">
                  Complete the quiz to earn {lesson.xp_reward} XP
                </p>
              </div>
              <Button
                onClick={() => setShowQuiz(true)}
                className="glow-teal"
              >
                Start Quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
