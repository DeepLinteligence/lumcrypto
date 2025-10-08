'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrendingUp, Flame, ExternalLink } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Narrative } from '@/lib/types';
import { getSafetyScoreColor, getSafetyScoreBgColor } from '@/lib/safety-score';
import { getCoinGeckoId } from '@/lib/coingecko-mapping';

export default function NarrativesPage() {
  const [narratives, setNarratives] = useState<Narrative[]>([]);
  const [loading, setLoading] = useState(true);
  const [tokenPrices, setTokenPrices] = useState<Record<string, { price: number; change24h: number }>>({});

  useEffect(() => {
    loadNarratives();
  }, []);

  async function loadNarratives() {
    try {
      const { data, error } = await supabase
        .from('narratives')
        .select('*')
        .eq('is_active', true)
        .order('trend_score', { ascending: false });

      if (error) {
        console.error('Error loading narratives:', error);
        setNarratives([]);
      } else {
        setNarratives(data || []);

        if (data && data.length > 0) {
          const allSymbols = new Set<string>();
          data.forEach(n => n.associated_symbols.forEach((s: string) => allSymbols.add(s)));
          await fetchTokenPrices(Array.from(allSymbols));
        }
      }
    } catch (error) {
      console.error('Error loading narratives:', error);
      setNarratives([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchTokenPrices(symbols: string[]) {
    if (symbols.length === 0) return;

    try {
      const coinIds = symbols.map(s => getCoinGeckoId(s)).join(',');
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=usd&include_24hr_change=true`
      );

      if (!response.ok) return;

      const prices = await response.json();
      const priceMap: Record<string, { price: number; change24h: number }> = {};

      symbols.forEach(symbol => {
        const coinId = getCoinGeckoId(symbol);
        const data = prices[coinId];
        if (data) {
          priceMap[symbol] = {
            price: data.usd,
            change24h: data.usd_24h_change || 0
          };
        }
      });

      setTokenPrices(priceMap);
    } catch (error) {
      console.error('Error fetching token prices:', error);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Narrative Radar</h1>
          <p className="text-muted-foreground">
            Track trending crypto narratives and themes
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : narratives.length === 0 ? (
          <Card className="p-12 text-center">
            <Flame className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No Narratives Yet</h3>
            <p className="text-muted-foreground">
              Trending crypto narratives will appear here as they emerge.
            </p>
          </Card>
        ) : (
          <div className="grid gap-6">
            {narratives.map((narrative) => (
              <Card key={narrative.id} className="p-6 border-glow hover:glow-teal transition-all">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                      <Flame className="h-6 w-6 text-primary" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{narrative.name}</h3>
                      <Badge className="bg-primary/20 text-primary border-primary/30">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        {narrative.trend_score}/100
                      </Badge>
                    </div>

                    <p className="text-muted-foreground mb-4">
                      {narrative.description}
                    </p>

                    <div>
                      <p className="text-sm font-medium mb-2">Associated Tokens:</p>
                      <div className="flex flex-wrap gap-2">
                        {narrative.associated_symbols.map((symbol) => {
                          const priceData = tokenPrices[symbol];
                          const change24h = priceData?.change24h || 0;
                          const isPositive = change24h >= 0;

                          return (
                            <Badge
                              key={symbol}
                              variant="outline"
                              className={`${isPositive ? 'bg-primary/10 text-primary border-primary/30' : 'bg-red-500/10 text-red-500 border-red-500/30'}`}
                            >
                              {symbol} {isPositive ? '↑' : '↓'} {Math.abs(change24h).toFixed(1)}%
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <Button variant="ghost" size="sm" className="flex-shrink-0">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
