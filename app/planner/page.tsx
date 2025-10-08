'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Target, TrendingUp, Shield, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { getSingleCoinPrice } from '@/lib/coingecko';

export default function PlannerPage() {
  const [symbol, setSymbol] = useState('SOL');
  const [strategy, setStrategy] = useState('BREAKOUT');
  const [accountSize, setAccountSize] = useState('10000');
  const [riskPercent, setRiskPercent] = useState('2');
  const [plan, setPlan] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const [loadingPrice, setLoadingPrice] = useState(false);

  useEffect(() => {
    loadPrice();
  }, [symbol]);

  async function loadPrice() {
    setLoadingPrice(true);
    try {
      const priceData = await getSingleCoinPrice(symbol);
      if (priceData) {
        setCurrentPrice(priceData.current_price);
      } else {
        const fallbackPrices: Record<string, number> = {
          SOL: 105,
          BTC: 43500,
          ETH: 2280,
        };
        setCurrentPrice(fallbackPrices[symbol] || 100);
      }
    } catch (error) {
      console.error('Error loading price:', error);
      const fallbackPrices: Record<string, number> = {
        SOL: 105,
        BTC: 43500,
        ETH: 2280,
      };
      setCurrentPrice(fallbackPrices[symbol] || 100);
    } finally {
      setLoadingPrice(false);
    }
  }

  function generatePlan() {
    if (!currentPrice) {
      toast.error('Loading price data...');
      return;
    }

    const risk = (parseFloat(accountSize) * parseFloat(riskPercent)) / 100;
    const stopDistance = strategy === 'BREAKOUT' ? 0.08 : 0.05;
    const entry = currentPrice;
    const stop = entry * (1 - stopDistance);
    const positionSize = risk / (entry - stop);

    setPlan({
      symbol,
      strategy,
      entry: entry.toFixed(2),
      stop: stop.toFixed(2),
      takeProfits: [
        { level: 1, price: (entry * 1.15).toFixed(2), percent: 33 },
        { level: 2, price: (entry * 1.30).toFixed(2), percent: 33 },
        { level: 3, price: (entry * 1.50).toFixed(2), percent: 34 },
      ],
      positionSize: positionSize.toFixed(4),
      maxRisk: risk.toFixed(2),
      riskReward: (((entry * 1.30 - entry) / (entry - stop))).toFixed(2),
    });

    toast.success('Trade plan generated!');
  }

  function copyPlan() {
    if (!plan) return;

    const text = `LUMA TRADE PLAN - ${plan.symbol}
Strategy: ${strategy}

ENTRY: £${plan.entry}
STOP LOSS: £${plan.stop}

TAKE PROFITS:
TP1: £${plan.takeProfits[0].price} (${plan.takeProfits[0].percent}%)
TP2: £${plan.takeProfits[1].price} (${plan.takeProfits[1].percent}%)
TP3: £${plan.takeProfits[2].price} (${plan.takeProfits[2].percent}%)

Position Size: ${plan.positionSize} ${plan.symbol}
Max Risk: £${plan.maxRisk}
Risk:Reward: 1:${plan.riskReward}

Educational content only. Not financial advice.`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold">OCO Planner</h1>
          <p className="text-muted-foreground">
            Build risk-aware trade plans with entries, stops, and take profits
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="p-6 border-glow">
            <h2 className="text-xl font-semibold mb-6">Trade Setup</h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Symbol</Label>
                <Select value={symbol} onValueChange={setSymbol}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SOL">SOL - Solana</SelectItem>
                    <SelectItem value="BTC">BTC - Bitcoin</SelectItem>
                    <SelectItem value="ETH">ETH - Ethereum</SelectItem>
                  </SelectContent>
                </Select>
                {currentPrice && (
                  <p className="text-sm text-muted-foreground">
                    Current Price: ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    {loadingPrice && ' (updating...)'}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Strategy</Label>
                <Select value={strategy} onValueChange={setStrategy}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BREAKOUT">Breakout</SelectItem>
                    <SelectItem value="PULLBACK">Pullback</SelectItem>
                    <SelectItem value="DCA">DCA (Dollar Cost Average)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Account Size (£)</Label>
                <Input
                  type="number"
                  value={accountSize}
                  onChange={(e) => setAccountSize(e.target.value)}
                  placeholder="10000"
                />
              </div>

              <div className="space-y-2">
                <Label>Risk Per Trade (%)</Label>
                <Input
                  type="number"
                  value={riskPercent}
                  onChange={(e) => setRiskPercent(e.target.value)}
                  placeholder="2"
                  max="10"
                />
                <p className="text-xs text-muted-foreground">
                  Recommended: 1-2% max
                </p>
              </div>

              <Button onClick={generatePlan} className="w-full glow-teal" size="lg">
                <Target className="mr-2 h-5 w-5" />
                Generate Plan
              </Button>
            </div>
          </Card>

          <div className="space-y-6">
            {plan ? (
              <>
                <Card className="p-6 border-glow">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">Trade Plan</h2>
                    <Badge className="bg-primary/20 text-primary border-primary/30">
                      {plan.symbol}
                    </Badge>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 rounded-lg bg-muted/30">
                      <p className="text-sm text-muted-foreground mb-1">Entry Zone</p>
                      <p className="text-2xl font-bold">£{plan.entry}</p>
                    </div>

                    <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                      <p className="text-sm text-red-500 mb-1">Stop Loss</p>
                      <p className="text-2xl font-bold text-red-500">£{plan.stop}</p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Take Profit Ladder</p>
                      {plan.takeProfits.map((tp: any) => (
                        <div
                          key={tp.level}
                          className="p-3 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-between"
                        >
                          <div>
                            <p className="text-sm text-primary font-medium">
                              TP{tp.level}
                            </p>
                            <p className="text-lg font-bold">£{tp.price}</p>
                          </div>
                          <Badge variant="secondary" className="bg-primary/20 text-primary">
                            {tp.percent}%
                          </Badge>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                      <div>
                        <p className="text-sm text-muted-foreground">Position Size</p>
                        <p className="font-mono font-semibold">
                          {plan.positionSize} {plan.symbol}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Max Risk</p>
                        <p className="font-mono font-semibold text-red-500">
                          £{plan.maxRisk}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">R:R Ratio</p>
                        <p className="font-mono font-semibold text-primary">
                          1:{plan.riskReward}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Strategy</p>
                        <p className="font-semibold">{strategy}</p>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={copyPlan}
                    variant="outline"
                    className="w-full mt-6"
                  >
                    {copied ? (
                      <>
                        <Check className="mr-2 h-4 w-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy Plan
                      </>
                    )}
                  </Button>
                </Card>

                <Card className="p-6 border-glow bg-amber-500/10 border-amber-500/20">
                  <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-amber-500 mb-2">
                        Risk Checklist
                      </p>
                      <ul className="space-y-1 text-muted-foreground">
                        <li>• Risking {riskPercent}% of account</li>
                        <li>• Stop loss is set below entry</li>
                        <li>• Position size calculated</li>
                        <li>• Take profit ladder defined</li>
                        <li>• Review before executing</li>
                      </ul>
                    </div>
                  </div>
                </Card>
              </>
            ) : (
              <Card className="p-12 border-glow text-center">
                <Target className="h-16 w-16 text-muted-foreground opacity-50 mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Configure your trade setup and generate a plan
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
