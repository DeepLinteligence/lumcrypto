'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Shield, TriangleAlert as AlertTriangle, RefreshCw, Plus, ArrowUpRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { Portfolio, Holding, Alert as AlertType } from '@/lib/types';
import {
  getSafetyScoreColor,
  getSafetyScoreBgColor,
  getSafetyScoreLabel,
} from '@/lib/safety-score';
import Link from 'next/link';
import { getCoinGeckoId } from '@/lib/coingecko-mapping';

export default function DashboardPage() {
  const { user } = useAuth();
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [pnl24h, setPnl24h] = useState(0);
  const [pnl24hPercent, setPnl24hPercent] = useState(0);

  useEffect(() => {
    if (user) {
      loadDashboardData();
      const interval = setInterval(() => {
        if (holdings.length > 0) {
          refreshPrices();
        }
      }, 60000);
      return () => clearInterval(interval);
    }
  }, [user, holdings]);

  async function loadDashboardData() {
    try {
      const { data: portfolioData } = await supabase
        .from('portfolios')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (portfolioData) {
        setPortfolio(portfolioData);

        const { data: holdingsData } = await supabase
          .from('holdings')
          .select('*')
          .eq('portfolio_id', portfolioData.id);

        setHoldings(holdingsData || []);

        if (holdingsData && holdingsData.length > 0) {
          await refreshPrices(holdingsData, portfolioData.id);
        }
      }

      const { data: alertsData } = await supabase
        .from('alerts')
        .select('*')
        .eq('user_id', user!.id)
        .eq('is_read', false)
        .order('created_at', { ascending: false })
        .limit(5);

      setAlerts(alertsData || []);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  }

  async function refreshPrices(currentHoldings?: Holding[], portfolioId?: string) {
    const holdingsToUpdate = currentHoldings || holdings;
    const targetPortfolioId = portfolioId || portfolio?.id;

    if (holdingsToUpdate.length === 0 || !targetPortfolioId) return;

    try {
      const coinIds = holdingsToUpdate.map(h => getCoinGeckoId(h.symbol)).join(',');
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=usd&include_24hr_change=true`
      );

      if (!response.ok) return;

      const prices = await response.json();

      let totalCurrentValue = 0;
      let totalPrevValue = 0;
      const updatedHoldings: Holding[] = [];

      for (const holding of holdingsToUpdate) {
        const coinId = getCoinGeckoId(holding.symbol);
        const priceData = prices[coinId];

        if (priceData) {
          const currentPrice = priceData.usd;
          const change24h = priceData.usd_24h_change || 0;
          const prevPrice = currentPrice / (1 + change24h / 100);

          const currentValue = holding.amount * currentPrice;
          const prevValue = holding.amount * prevPrice;

          totalCurrentValue += currentValue;
          totalPrevValue += prevValue;

          updatedHoldings.push({ ...holding, current_price_usd: currentPrice });

          await supabase
            .from('holdings')
            .update({ current_price_usd: currentPrice })
            .eq('id', holding.id);
        } else {
          updatedHoldings.push(holding);
        }
      }

      setHoldings(updatedHoldings);

      const pnl = totalCurrentValue - totalPrevValue;
      const pnlPct = totalPrevValue > 0 ? ((totalCurrentValue - totalPrevValue) / totalPrevValue) * 100 : 0;

      setPnl24h(pnl);
      setPnl24hPercent(pnlPct);

      if (targetPortfolioId) {
        await supabase
          .from('portfolios')
          .update({ total_value_usd: totalCurrentValue })
          .eq('id', targetPortfolioId);

        setPortfolio(prev => prev ? { ...prev, total_value_usd: totalCurrentValue } : null);
      }
    } catch (error) {
      console.error('Error refreshing prices:', error);
    }
  }

  async function handleSync() {
    setSyncing(true);
    await loadDashboardData();
    setSyncing(false);
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  const totalValue = portfolio?.total_value_usd || 0;
  const portfolioSafetyScore = portfolio?.safety_score || 0;

  const topHoldingsWithCalcs = useMemo(() => {
    return holdings.slice(0, 5).map((holding) => {
      const value = holding.amount * (holding.current_price_usd || 0);
      const pnl = value - holding.amount * (holding.cost_basis || 0);
      const pnlPercent = holding.cost_basis
        ? ((holding.current_price_usd || 0) / holding.cost_basis - 1) * 100
        : 0;

      return {
        ...holding,
        value,
        pnl,
        pnlPercent
      };
    });
  }, [holdings]);

  const highRiskHoldings = useMemo(() => {
    return holdings.filter((h) => h.safety_score < 40);
  }, [holdings]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, {user?.email?.split('@')[0]}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSync}
              disabled={syncing}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${syncing ? 'animate-spin' : ''}`}
              />
              {syncing ? 'Syncing...' : 'Sync'}
            </Button>
            <Link href="/settings">
              <Button size="sm" className="glow-teal">
                <Plus className="h-4 w-4 mr-2" />
                Connect Exchange
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="p-6 border-glow">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Total Portfolio</p>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold mb-1">
              £{totalValue.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">
              {holdings.length} assets
            </p>
          </Card>

          <Card className="p-6 border-glow">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">24h P&L</p>
              {pnl24h >= 0 ? (
                <TrendingUp className="h-4 w-4 text-primary" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
            </div>
            <p
              className={`text-2xl font-bold mb-1 ${
                pnl24h >= 0 ? 'text-primary' : 'text-red-500'
              }`}
            >
              {pnl24h >= 0 ? '+' : ''}£{Math.abs(pnl24h).toFixed(2)}
            </p>
            <p
              className={`text-xs ${
                pnl24h >= 0 ? 'text-primary' : 'text-red-500'
              }`}
            >
              {pnl24h >= 0 ? '+' : ''}
              {pnl24hPercent.toFixed(2)}%
            </p>
          </Card>

          <Card
            className={`p-6 border-glow ${getSafetyScoreBgColor(
              portfolioSafetyScore
            )}`}
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Safety Score</p>
              <Shield
                className={`h-4 w-4 ${getSafetyScoreColor(
                  portfolioSafetyScore
                )}`}
              />
            </div>
            <p
              className={`text-2xl font-bold mb-1 ${getSafetyScoreColor(
                portfolioSafetyScore
              )}`}
            >
              {portfolioSafetyScore}/100
            </p>
            <p className="text-xs text-muted-foreground">
              {getSafetyScoreLabel(portfolioSafetyScore)}
            </p>
          </Card>

          <Card className="p-6 border-glow">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Active Alerts</p>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <p className="text-2xl font-bold mb-1">{alerts.length}</p>
            <p className="text-xs text-muted-foreground">
              {alerts.filter((a) => a.severity >= 2).length} high priority
            </p>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6 border-glow">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Top Holdings</h2>
              <Link href="/portfolio">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowUpRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>

            {topHoldingsWithCalcs.length === 0 ? (
              <div className="text-center py-12">
                <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground mb-4">
                  No holdings yet
                </p>
                <Link href="/settings">
                  <Button className="glow-teal">Connect Exchange</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {topHoldingsWithCalcs.map((holding) => {
                  return (
                    <div
                      key={holding.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <span className="text-sm font-bold text-primary">
                              {holding.symbol.substring(0, 2)}
                            </span>
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">
                              {holding.symbol}
                            </p>
                            <Badge
                              variant="secondary"
                              className={`${getSafetyScoreBgColor(
                                holding.safety_score
                              )} ${getSafetyScoreColor(
                                holding.safety_score
                              )} border-0 text-xs`}
                            >
                              {holding.safety_score}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {holding.amount.toFixed(4)} @{' '}
                            £{(holding.current_price_usd || 0).toFixed(2)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-semibold">
                          £{holding.value.toFixed(2)}
                        </p>
                        <p
                          className={`text-sm ${
                            holding.pnl >= 0 ? 'text-primary' : 'text-red-500'
                          }`}
                        >
                          {holding.pnl >= 0 ? '+' : ''}
                          {holding.pnlPercent.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-6 border-glow">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Risk Alerts</h2>
              {alerts.length > 0 && (
                <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 border-amber-500/30">
                  {alerts.length} new
                </Badge>
              )}
            </div>

            {alerts.length === 0 ? (
              <div className="text-center py-12">
                <Shield className="h-12 w-12 text-primary mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground mb-2">
                  No active alerts
                </p>
                <p className="text-sm text-muted-foreground">
                  Your portfolio is looking safe
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20"
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                          alert.severity === 3
                            ? 'text-red-500'
                            : alert.severity === 2
                            ? 'text-amber-500'
                            : 'text-yellow-500'
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge
                            variant="secondary"
                            className="text-xs bg-amber-500/20 text-amber-500 border-0"
                          >
                            {alert.kind.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-sm">{alert.message}</p>
                      </div>
                    </div>
                  </div>
                ))}

                {highRiskHoldings.length > 0 && (
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5 text-red-500" />
                      <div>
                        <p className="text-sm font-medium mb-1">
                          High Risk Holdings
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {highRiskHoldings.length} asset
                          {highRiskHoldings.length > 1 ? 's' : ''} below
                          safety threshold
                        </p>
                        <Link href="/portfolio">
                          <Button
                            variant="link"
                            size="sm"
                            className="text-red-500 px-0 h-auto mt-2"
                          >
                            Review Holdings
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>

        <Card className="p-6 border-glow">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Link href="/ai" className="block">
              <div className="p-4 rounded-lg border border-border hover:border-primary/50 hover:glow-teal transition-all cursor-pointer">
                <Shield className="h-8 w-8 text-primary mb-3" />
                <p className="font-semibold mb-1">Ask AI</p>
                <p className="text-sm text-muted-foreground">
                  Get trade analysis and risk insights
                </p>
              </div>
            </Link>

            <Link href="/planner" className="block">
              <div className="p-4 rounded-lg border border-border hover:border-primary/50 hover:glow-teal transition-all cursor-pointer">
                <Shield className="h-8 w-8 text-primary mb-3" />
                <p className="font-semibold mb-1">Plan Trade</p>
                <p className="text-sm text-muted-foreground">
                  Build OCO orders with risk management
                </p>
              </div>
            </Link>

            <Link href="/narratives" className="block">
              <div className="p-4 rounded-lg border border-border hover:border-primary/50 hover:glow-teal transition-all cursor-pointer">
                <TrendingUp className="h-8 w-8 text-primary mb-3" />
                <p className="font-semibold mb-1">Explore Trends</p>
                <p className="text-sm text-muted-foreground">
                  Discover hot narratives and themes
                </p>
              </div>
            </Link>

            <Link href="/learn" className="block">
              <div className="p-4 rounded-lg border border-border hover:border-primary/50 hover:glow-teal transition-all cursor-pointer">
                <Shield className="h-8 w-8 text-primary mb-3" />
                <p className="font-semibold mb-1">Learn Trading</p>
                <p className="text-sm text-muted-foreground">
                  Master risk management in 2 minutes
                </p>
              </div>
            </Link>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
