'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Shield, Search, TrendingUp, TrendingDown, RefreshCw, Plus, Upload, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth-context';
import { Holding } from '@/lib/types';
import {
  getSafetyScoreColor,
  getSafetyScoreBgColor,
  getSafetyScoreLabel,
} from '@/lib/safety-score';
import { toast } from 'sonner';

export default function PortfolioPage() {
  const { user } = useAuth();
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newAssetSymbol, setNewAssetSymbol] = useState('');
  const [newAssetAmount, setNewAssetAmount] = useState('');
  const [adding, setAdding] = useState(false);
  const [refreshingPrices, setRefreshingPrices] = useState(false);
  const [lastPriceUpdate, setLastPriceUpdate] = useState<Date | null>(null);

  useEffect(() => {
    if (user) {
      loadHoldings();
      refreshPrices();
      const interval = setInterval(refreshPrices, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  async function loadHoldings() {
    try {
      const { data: portfolioData } = await supabase
        .from('portfolios')
        .select('id')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (portfolioData) {
        const { data } = await supabase
          .from('holdings')
          .select('*')
          .eq('portfolio_id', portfolioData.id)
          .order('amount', { ascending: false });

        setHoldings(data || []);
      }
    } catch (error) {
      console.error('Error loading holdings:', error);
    } finally {
      setLoading(false);
    }
  }

  async function refreshPrices(showNotification = false) {
    if (!user) return;

    setRefreshingPrices(true);
    try {
      const { data: portfolioData } = await supabase
        .from('portfolios')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!portfolioData) return;

      const { data: currentHoldings } = await supabase
        .from('holdings')
        .select('*')
        .eq('portfolio_id', portfolioData.id);

      if (!currentHoldings || currentHoldings.length === 0) return;

      const symbols = currentHoldings.map(h => h.symbol.toLowerCase()).join(',');
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${symbols}&vs_currencies=usd`
      );

      if (!response.ok) return;

      const prices = await response.json();

      for (const holding of currentHoldings) {
        const coinId = holding.symbol.toLowerCase();
        const newPrice = prices[coinId]?.usd;

        if (newPrice) {
          await supabase
            .from('holdings')
            .update({ current_price_usd: newPrice })
            .eq('id', holding.id);

          setHoldings(prev =>
            prev.map(h =>
              h.id === holding.id
                ? { ...h, current_price_usd: newPrice }
                : h
            )
          );
        }
      }

      setLastPriceUpdate(new Date());
      if (showNotification) {
        toast.success('Prices updated successfully');
      }
    } catch (error) {
      console.error('Error refreshing prices:', error);
      if (showNotification) {
        toast.error('Failed to refresh prices');
      }
    } finally {
      setRefreshingPrices(false);
    }
  }

  async function handleSyncPortfolio() {
    setSyncing(true);
    try {
      const response = await fetch('/api/sync-portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user!.id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to sync portfolio');
      }

      toast.success(`Synced ${data.holdings} holdings successfully!`);
      await loadHoldings();
    } catch (error: any) {
      console.error('Sync error:', error);
      toast.error(error.message || 'Failed to sync portfolio');
    } finally {
      setSyncing(false);
    }
  }

  async function handleAddAsset() {
    if (!user || !newAssetSymbol || !newAssetAmount) {
      toast.error('Please enter both symbol and amount');
      return;
    }

    setAdding(true);
    try {
      const symbol = newAssetSymbol.toUpperCase().trim();
      const amount = parseFloat(newAssetAmount);

      if (isNaN(amount) || amount <= 0) {
        toast.error('Please enter a valid amount');
        return;
      }

      const symbolToCoinId: Record<string, string> = {
        'BTC': 'bitcoin',
        'ETH': 'ethereum',
        'USDT': 'tether',
        'BNB': 'binancecoin',
        'SOL': 'solana',
        'XRP': 'ripple',
        'USDC': 'usd-coin',
        'ADA': 'cardano',
        'AVAX': 'avalanche-2',
        'DOGE': 'dogecoin',
        'DOT': 'polkadot',
        'MATIC': 'matic-network',
        'LINK': 'chainlink',
        'UNI': 'uniswap',
        'ATOM': 'cosmos',
        'LTC': 'litecoin',
        'ETC': 'ethereum-classic',
        'BCH': 'bitcoin-cash',
      };

      const coinId = symbolToCoinId[symbol] || symbol.toLowerCase();
      const priceResponse = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`);
      let currentPrice = 0;

      if (priceResponse.ok) {
        const priceData = await priceResponse.json();
        currentPrice = priceData[coinId]?.usd || 0;
      }

      const { data: portfolioData } = await supabase
        .from('portfolios')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!portfolioData) {
        throw new Error('Portfolio not found');
      }

      const { data: existingHolding } = await supabase
        .from('holdings')
        .select('*')
        .eq('portfolio_id', portfolioData.id)
        .eq('symbol', symbol)
        .maybeSingle();

      if (existingHolding) {
        const { error } = await supabase
          .from('holdings')
          .update({
            amount: existingHolding.amount + amount,
            current_price_usd: currentPrice,
          })
          .eq('id', existingHolding.id);

        if (error) throw error;
        toast.success(`Updated ${symbol} holding`);
      } else {
        const { error } = await supabase
          .from('holdings')
          .insert({
            portfolio_id: portfolioData.id,
            symbol,
            amount,
            current_price_usd: currentPrice,
            safety_score: 50,
          });

        if (error) throw error;
        toast.success(`Added ${symbol} to portfolio`);
      }

      setNewAssetSymbol('');
      setNewAssetAmount('');
      setAddDialogOpen(false);
      await loadHoldings();
    } catch (error: any) {
      console.error('Error adding asset:', error);
      toast.error(error.message || 'Failed to add asset');
    } finally {
      setAdding(false);
    }
  }

  async function handleDeleteHolding(id: string) {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('holdings')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Holding deleted');
      await loadHoldings();
    } catch (error: any) {
      console.error('Error deleting holding:', error);
      toast.error('Failed to delete holding');
    }
  }

  const filteredHoldings = holdings.filter((h) =>
    h.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalValue = filteredHoldings.reduce(
    (sum, h) => sum + h.amount * (h.current_price_usd || 0),
    0
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Portfolio</h1>
            <p className="text-muted-foreground">
              Manage and analyze your holdings
              {lastPriceUpdate && (
                <span className="ml-2 text-xs">
                  • Updated {lastPriceUpdate.toLocaleTimeString()}
                </span>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => refreshPrices(true)}
              disabled={refreshingPrices}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${refreshingPrices ? 'animate-spin' : ''}`} />
              {refreshingPrices ? 'Updating...' : 'Update Prices'}
            </Button>
            <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Asset
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Asset Manually</DialogTitle>
                  <DialogDescription>
                    Enter any crypto asset from any exchange. Works with Coinbase, Kraken, Binance, and more.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="symbol">Symbol</Label>
                    <Input
                      id="symbol"
                      placeholder="BTC, ETH, SOL..."
                      value={newAssetSymbol}
                      onChange={(e) => setNewAssetSymbol(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="any"
                      placeholder="0.5"
                      value={newAssetAmount}
                      onChange={(e) => setNewAssetAmount(e.target.value)}
                    />
                  </div>
                </div>
                <Button onClick={handleAddAsset} disabled={adding} className="w-full">
                  {adding ? 'Adding...' : 'Add Asset'}
                </Button>
              </DialogContent>
            </Dialog>
            <Button
              onClick={handleSyncPortfolio}
              disabled={syncing}
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync from Exchange'}
            </Button>
          </div>
        </div>

        <Card className="p-6 border-glow">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">
                Total Value
              </p>
              <p className="text-3xl font-bold">
                £{totalValue.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Assets</p>
              <p className="text-2xl font-bold">{filteredHoldings.length}</p>
            </div>
          </div>
        </Card>

        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search assets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <Card className="border-glow overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            </div>
          ) : filteredHoldings.length === 0 ? (
            <div className="p-12 text-center">
              <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-lg font-semibold mb-2">No holdings found</p>
              <p className="text-sm text-muted-foreground mb-6">
                Add your crypto assets manually or sync from any exchange
              </p>
              <div className="max-w-md mx-auto space-y-4">
                <div className="p-4 border border-primary/20 rounded-lg bg-primary/5">
                  <p className="font-semibold mb-2">✨ Manual Entry (Recommended)</p>
                  <p className="text-sm text-muted-foreground mb-3">
                    Works with ALL exchanges: Coinbase, Kraken, Binance, Crypto.com, and more
                  </p>
                  <Button onClick={() => setAddDialogOpen(true)} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Asset Manually
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground">
                  <p>Or connect via Settings → API Keys for auto-sync</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Asset
                    </th>
                    <th className="text-right p-4 text-sm font-medium text-muted-foreground">
                      Amount
                    </th>
                    <th className="text-right p-4 text-sm font-medium text-muted-foreground">
                      Price
                    </th>
                    <th className="text-right p-4 text-sm font-medium text-muted-foreground">
                      Value
                    </th>
                    <th className="text-right p-4 text-sm font-medium text-muted-foreground">
                      P&L
                    </th>
                    <th className="text-center p-4 text-sm font-medium text-muted-foreground">
                      Safety
                    </th>
                    <th className="text-center p-4 text-sm font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHoldings.map((holding) => {
                    const value =
                      holding.amount * (holding.current_price_usd || 0);
                    const pnl =
                      value - holding.amount * (holding.cost_basis || 0);
                    const pnlPercent = holding.cost_basis
                      ? ((holding.current_price_usd || 0) /
                          holding.cost_basis -
                          1) *
                        100
                      : 0;

                    return (
                      <tr
                        key={holding.id}
                        className="border-b border-border hover:bg-muted/30 transition-colors"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                              <span className="text-sm font-bold text-primary">
                                {holding.symbol.substring(0, 2)}
                              </span>
                            </div>
                            <div>
                              <p className="font-semibold">
                                {holding.symbol}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Cost: £{(holding.cost_basis || 0).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-right font-mono">
                          {holding.amount.toFixed(4)}
                        </td>
                        <td className="p-4 text-right font-mono">
                          £{(holding.current_price_usd || 0).toFixed(2)}
                        </td>
                        <td className="p-4 text-right font-mono font-semibold">
                          £{value.toFixed(2)}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {pnl >= 0 ? (
                              <TrendingUp className="h-4 w-4 text-primary" />
                            ) : (
                              <TrendingDown className="h-4 w-4 text-red-500" />
                            )}
                            <span
                              className={`font-mono ${
                                pnl >= 0 ? 'text-primary' : 'text-red-500'
                              }`}
                            >
                              {pnl >= 0 ? '+' : ''}
                              {pnlPercent.toFixed(2)}%
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center">
                            <Badge
                              className={`${getSafetyScoreBgColor(
                                holding.safety_score
                              )} ${getSafetyScoreColor(
                                holding.safety_score
                              )} border-0 font-mono`}
                            >
                              {holding.safety_score}/100
                            </Badge>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteHolding(holding.id)}
                              className="h-8 w-8 p-0 text-muted-foreground hover:text-red-500"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
