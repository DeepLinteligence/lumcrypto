'use client';

import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth-context';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Zap, Lock, CheckCircle, Trophy, Flame, TrendingUp, BookOpen, Play } from 'lucide-react';
import Link from 'next/link';

interface Lesson {
  id: string;
  title: string;
  description: string;
  xp_reward: number;
  level: number;
  category: string;
  duration: string;
  is_completed: boolean;
  is_locked: boolean;
}

export default function LearnPage() {
  const { user } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [stats, setStats] = useState({
    totalXP: 0,
    streak: 0,
    completedLessons: 0,
    totalLessons: 0,
    level: 1
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadLearningData();
    }
  }, [user]);

  async function loadLearningData() {
    try {
      const { data: lessonsData, error: lessonsError } = await supabase
        .from('learn_hub_lessons')
        .select('*')
        .order('level', { ascending: true });

      if (lessonsError) throw lessonsError;

      const { data: progressData } = await supabase
        .from('learn_hub_progress')
        .select('lesson_id, completed')
        .eq('user_id', user?.id);

      const completedIds = new Set(
        progressData?.filter(p => p.completed).map(p => p.lesson_id) || []
      );

      const processedLessons = lessonsData?.map((lesson, index) => ({
        ...lesson,
        is_completed: completedIds.has(lesson.id),
        is_locked: index > 0 && !completedIds.has(lessonsData[index - 1].id)
      })) || [];

      setLessons(processedLessons);

      const { data: profileData } = await supabase
        .from('users')
        .select('xp, streak_days, level')
        .eq('id', user?.id)
        .single();

      setStats({
        totalXP: profileData?.xp || 0,
        streak: profileData?.streak_days || 0,
        completedLessons: completedIds.size,
        totalLessons: lessonsData?.length || 0,
        level: profileData?.level || 1
      });

    } catch (error) {
      console.error('Error loading learning data:', error);
    } finally {
      setLoading(false);
    }
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Fundamentals': 'bg-blue-500/20 text-blue-500 border-blue-500/30',
      'Technical': 'bg-green-500/20 text-green-500 border-green-500/30',
      'Security': 'bg-red-500/20 text-red-500 border-red-500/30',
      'Trading': 'bg-purple-500/20 text-purple-500 border-purple-500/30',
      'Advanced': 'bg-orange-500/20 text-orange-500 border-orange-500/30'
    };
    return colors[category] || 'bg-gray-500/20 text-gray-500 border-gray-500/30';
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Learn Hub
          </h1>
          <p className="text-muted-foreground">Master crypto trading through interactive lessons</p>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-primary/20">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalXP}</p>
                  <p className="text-xs text-muted-foreground">Total XP</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-orange-500/20">
                  <Flame className="h-6 w-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.streak}</p>
                  <p className="text-xs text-muted-foreground">Day Streak</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-green-500/20">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.completedLessons}/{stats.totalLessons}</p>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-blue-500/20">
                  <Trophy className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">Level {stats.level}</p>
                  <p className="text-xs text-muted-foreground">Current Level</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Progress</CardTitle>
            <CardDescription>
              Complete lessons to unlock the next level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${(stats.completedLessons / stats.totalLessons) * 100}%` }}
              />
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {stats.completedLessons} of {stats.totalLessons} lessons completed
            </p>
          </CardContent>
        </Card>

        <div>
          <h2 className="text-2xl font-bold mb-4">Learning Path</h2>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 bg-muted rounded w-1/3 mb-2"></div>
                    <div className="h-4 bg-muted rounded w-2/3"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {lessons.map((lesson, index) => (
                <Card
                  key={lesson.id}
                  className={`transition-all ${
                    lesson.is_locked
                      ? 'opacity-60'
                      : lesson.is_completed
                        ? 'border-green-500/50 bg-green-500/5'
                        : 'hover:border-primary/50'
                  }`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                        lesson.is_completed
                          ? 'bg-green-500/20'
                          : lesson.is_locked
                            ? 'bg-muted'
                            : 'bg-primary/20'
                      }`}>
                        {lesson.is_completed ? (
                          <CheckCircle className="h-6 w-6 text-green-500" />
                        ) : lesson.is_locked ? (
                          <Lock className="h-6 w-6 text-muted-foreground" />
                        ) : (
                          <span className="text-lg font-bold text-primary">{index + 1}</span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div>
                            <h3 className="text-lg font-semibold mb-1">{lesson.title}</h3>
                            <p className="text-sm text-muted-foreground mb-3">
                              {lesson.description}
                            </p>
                          </div>
                          {lesson.is_completed && (
                            <Badge variant="outline" className="bg-green-500/20 text-green-500 border-green-500/30">
                              Completed
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-4 flex-wrap">
                          <Badge variant="outline" className={getCategoryColor(lesson.category)}>
                            {lesson.category}
                          </Badge>

                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <BookOpen className="h-4 w-4" />
                            <span>{lesson.duration}</span>
                          </div>

                          <div className="flex items-center gap-1 text-sm">
                            <Zap className="h-4 w-4 text-primary" />
                            <span className="font-medium">+{lesson.xp_reward} XP</span>
                          </div>

                          <Badge variant="secondary" className="text-xs">
                            Level {lesson.level}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex-shrink-0">
                        {lesson.is_locked ? (
                          <Button disabled variant="outline">
                            <Lock className="h-4 w-4 mr-2" />
                            Locked
                          </Button>
                        ) : lesson.is_completed ? (
                          <Link href={`/learn/${lesson.id}`}>
                            <Button variant="outline">
                              <TrendingUp className="h-4 w-4 mr-2" />
                              Review
                            </Button>
                          </Link>
                        ) : (
                          <Link href={`/learn/${lesson.id}`}>
                            <Button className="glow-teal">
                              <Play className="h-4 w-4 mr-2" />
                              Start
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
