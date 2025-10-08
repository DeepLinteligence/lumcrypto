'use client';

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Brain, Send, Sparkles, CircleAlert as AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIAssistantPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Hey there! I'm Luma, and I'm here to keep your trades safe. Think of me as your crypto risk manager who actually cares about your portfolio.\n\nI can help you with safety checks on coins, planning entries and exits that make sense, position sizing so you don't blow up your account, and figuring out if that trade is actually worth the risk.\n\nWhat are you looking at trading today?",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const dailyLimit = user?.plan === 'FREE' ? 5 : Infinity;
  const questionsUsed = Math.floor(Math.random() * 3);
  const questionsRemaining =
    user?.plan === 'FREE' ? dailyLimit - questionsUsed : Infinity;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 1500));

    const assistantResponse = generateMockResponse(userMessage);
    setMessages((prev) => [
      ...prev,
      { role: 'assistant', content: assistantResponse },
    ]);
    setLoading(false);
  }

  function generateMockResponse(question: string): string {
    const lowerQuestion = question.toLowerCase();

    if (
      lowerQuestion.includes('sol') ||
      lowerQuestion.includes('solana')
    ) {
      return `Alright, let's talk Solana. Right now I'm giving it a 58/100 on safety - that's moderate risk territory.\n\nIf you're looking to enter, I'd watch the $102-$108 zone. Set your stop at $95 (about 7-10% below entry, gives the trade room to breathe). For exits, think in stages:\n\nFirst target at $120 (15% up) - take a third off\nSecond at $135 (28% up) - another third\nLet the rest ride to $150 if it gets there\n\nHere's what keeps me up at night with SOL: Network gets congested when things get spicy, it's got some serious competition from other L1s, and honestly, it's been riding the meme coin wave pretty hard.\n\nMy take? Don't put more than 15% of your portfolio here. If you do enter, keep that stop tight and maybe DCA in rather than aping in all at once.\n\nRemember - this is just analysis, not advice. Always do your own research.`;
    }

    if (lowerQuestion.includes('btc') || lowerQuestion.includes('bitcoin')) {
      return `Bitcoin? Now that's what I like to see. Safety score sitting at 78/100 - this is one of the safer plays in crypto.\n\nFor entry, I'd look at the $42.5k-$44k zone. Your stop should be at $40k since that's major support. For taking profits:\n\nFirst chunk at $47k (8% gain) - bank 25%\nSecond at $52k (20% gain) - another 25%\nLet half run to $60k if we get momentum\n\nWhat I like: Institutions are piling in, those ETF flows are real, and we've got the halving coming up. Plus the liquidity is solid so you can actually get in and out.\n\nBTC is good for 30-40% of your crypto allocation. It's the boring play, but boring keeps you in the game.\n\nNot financial advice, just my analysis.`;
    }

    if (
      lowerQuestion.includes('how') ||
      lowerQuestion.includes('position')
    ) {
      return `Position sizing is literally what separates survivors from the rekt. Golden rule: never risk more than 1-2% per trade.\n\nHere's the math:\nPosition Size = (What you're willing to lose) / (Entry - Stop Loss)\n\nReal example: You've got £10k. You're risking 2% (£200). Entry is £100, stop is £90.\n£200 / £10 = 20 coins max.\n\nBefore you enter ANY trade:\n- Am I risking 2% or less? ✓\n- Do I have a stop set? ✓\n- Is this within my concentration limits? ✓\n- Do I actually understand this trade? ✓\n- Do I know where I'm taking profit? ✓\n\nHere's why this matters: With 2% risk, you can lose 10 trades straight and you're only down 18%. With 10% risk? 10 losses and you're done. Game over.\n\nSize properly or get wrecked. There's no middle ground.\n\nThis is education, not advice.`;
    }

    return `Good question. Let me break down the key stuff:\n\nRisk management basics: Always use stops. Never risk more than 2% per trade. Don't put all your eggs in one basket.\n\nFor entries: Wait for clear support/resistance. If it's volatile, DCA in instead of going all-in at once. Patience pays.\n\nTaking profits: Take some off at key levels. Trail your stops as it moves in your favor. Don't be that person who rides it all the way back down.\n\nWhat can go wrong? Pretty much everything. Market can flip on a tweet. Regulations drop out of nowhere. One whale dumps and triggers a cascade of liquidations.\n\nWant me to look at a specific coin or help you plan out an actual trade?\n\nRemember - education only, not advice.`;
  }

  const quickPrompts = [
    'Is SOL safe to enter now?',
    'How do I size my position?',
    'Create a BTC trade plan',
    'What is a good stop loss strategy?',
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">AI Assistant</h1>
            <p className="text-muted-foreground">
              Ask anything about trading and risk management
            </p>
          </div>
          {user?.plan === 'FREE' && (
            <Badge variant="secondary">
              {questionsRemaining} questions left today
            </Badge>
          )}
        </div>

        <Card className="p-6 border-glow bg-primary/5 border-primary/20">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="flex-1 text-sm">
              <p className="font-medium text-primary mb-1">
                Educational Content Only
              </p>
              <p className="text-muted-foreground">
                All suggestions are for educational purposes. Not financial
                advice. Always do your own research and never risk more than you
                can afford to lose.
              </p>
            </div>
          </div>
        </Card>

        {messages.length === 1 && (
          <Card className="p-6 border-glow">
            <p className="text-sm text-muted-foreground mb-4">
              Quick Prompts:
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {quickPrompts.map((prompt, i) => (
                <Button
                  key={i}
                  variant="outline"
                  onClick={() => setInput(prompt)}
                  className="justify-start text-left h-auto py-3 px-4"
                >
                  <Sparkles className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="text-sm">{prompt}</span>
                </Button>
              ))}
            </div>
          </Card>
        )}

        <div className="space-y-4">
          {messages.map((message, i) => (
            <Card
              key={i}
              className={`p-6 ${
                message.role === 'assistant'
                  ? 'border-primary/30 bg-primary/5'
                  : 'border-glow'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.role === 'assistant'
                      ? 'bg-primary/20'
                      : 'bg-muted'
                  }`}
                >
                  {message.role === 'assistant' ? (
                    <Brain className="h-4 w-4 text-primary" />
                  ) : (
                    <span className="text-xs font-bold">You</span>
                  )}
                </div>
                <div className="flex-1 max-w-none">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</div>
                </div>
              </div>
            </Card>
          ))}

          {loading && (
            <Card className="p-6 border-primary/30 bg-primary/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <Brain className="h-4 w-4 text-primary" />
                </div>
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-primary animate-bounce"></div>
                  <div
                    className="w-2 h-2 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: '0.1s' }}
                  ></div>
                  <div
                    className="w-2 h-2 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: '0.2s' }}
                  ></div>
                </div>
              </div>
            </Card>
          )}
        </div>

        <form onSubmit={handleSubmit} className="sticky bottom-0 pt-4">
          <Card className="p-4 border-glow glow-teal">
            <div className="flex gap-3">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about trading, risk management, or specific coins..."
                className="min-h-[60px] resize-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
              />
              <Button
                type="submit"
                disabled={loading || !input.trim()}
                className="glow-teal flex-shrink-0"
                size="lg"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </DashboardLayout>
  );
}
