'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Key, CreditCard, User, Crown, Trash2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import Link from 'next/link';
import { ExchangeApiKey } from '@/lib/types';

export default function SettingsPage() {
  const { user } = useAuth();
  const [apiKeyLabel, setApiKeyLabel] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [apiKeys, setApiKeys] = useState<ExchangeApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (user) {
      loadApiKeys();
    }
  }, [user]);

  async function loadApiKeys() {
    try {
      console.log('Loading API keys for user:', user!.id);

      const { data, error } = await supabase
        .from('api_keys')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });

      console.log('Loaded API keys:', { count: data?.length, error });

      if (error) {
        console.error('Error loading API keys:', error);
      }

      setApiKeys(data || []);
    } catch (error) {
      console.error('Error loading API keys:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddApiKey() {
    if (!apiKeyLabel || !apiKey || !apiSecret) {
      toast.error('Please fill in all fields. API Secret is required for portfolio sync.');
      return;
    }

    setAdding(true);

    try {
      console.log('Adding API key for user:', user!.id);

      const { data, error } = await supabase
        .from('api_keys')
        .insert({
          user_id: user!.id,
          label: apiKeyLabel,
          exchange: 'BINANCE',
          encrypted_key: apiKey,
          encrypted_secret: apiSecret,
          is_active: true,
        })
        .select();

      console.log('Insert result:', { data, error });

      if (error) {
        console.error('Database error:', error);
        throw error;
      }

      toast.success('API key added successfully!');
      setApiKeyLabel('');
      setApiKey('');
      setApiSecret('');
      await loadApiKeys();
    } catch (error: any) {
      console.error('Error adding API key:', error);
      toast.error(error.message || 'Failed to add API key');
    } finally {
      setAdding(false);
    }
  }

  async function handleDeleteApiKey(id: string) {
    try {
      const { error } = await supabase
        .from('api_keys')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('API key removed');
      await loadApiKeys();
    } catch (error: any) {
      console.error('Error deleting API key:', error);
      toast.error(error.message || 'Failed to delete API key');
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">
            Manage your account and preferences
          </p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="api">API Keys</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            <Card className="p-6 border-glow">
              <h2 className="text-xl font-semibold mb-6">Profile</h2>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="bg-muted/50"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Current Plan</Label>
                  <div className="flex items-center gap-3">
                    <Badge className="bg-primary/20 text-primary border-primary/30 text-base px-3 py-1">
                      {user?.plan}
                    </Badge>
                    {user?.plan === 'FREE' && (
                      <Link href="#billing">
                        <Button size="sm" variant="outline">
                          Upgrade
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Total XP</Label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-muted rounded-full h-3">
                      <div
                        className="bg-primary rounded-full h-3 transition-all"
                        style={{ width: `${Math.min((user?.xp || 0) / 10, 100)}%` }}
                      />
                    </div>
                    <span className="text-sm font-mono">{user?.xp || 0} XP</span>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="api" className="space-y-6">
            <Card className="p-6 border-glow bg-amber-500/10 border-amber-500/20">
              <div className="flex items-start gap-3">
                <Key className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-amber-500 mb-2">
                    Read-Only Keys Only
                  </p>
                  <p className="text-muted-foreground">
                    Only provide read-only API keys. Luma never executes trades and
                    does not require trading permissions.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6 border-glow">
              <h2 className="text-xl font-semibold mb-6">Add Exchange (Binance.US)</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Currently supports Binance.US API keys. Create a read-only API key from your Binance.US account.
              </p>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Exchange Label</Label>
                  <Input
                    placeholder="My Binance Account"
                    value={apiKeyLabel}
                    onChange={(e) => setApiKeyLabel(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input
                    type="password"
                    placeholder="Enter your API key"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>API Secret (Required for sync)</Label>
                  <Input
                    type="password"
                    placeholder="Enter your API secret"
                    value={apiSecret}
                    onChange={(e) => setApiSecret(e.target.value)}
                  />
                </div>

                <Button
                  onClick={handleAddApiKey}
                  className="w-full glow-teal"
                  disabled={adding}
                >
                  {adding ? 'Adding...' : 'Add Exchange'}
                </Button>
              </div>
            </Card>

            <Card className="p-6 border-glow">
              <h2 className="text-xl font-semibold mb-4">Connected Exchanges</h2>

              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                </div>
              ) : apiKeys.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No exchanges connected yet. Add your first exchange above.
                </p>
              ) : (
                <div className="space-y-3">
                  {apiKeys.map((key) => (
                    <div
                      key={key.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                          <Key className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold">{key.label}</p>
                          <p className="text-sm text-muted-foreground">
                            {key.exchange.charAt(0).toUpperCase() + key.exchange.slice(1)} • Added {new Date(key.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="secondary"
                          className={key.is_active ? 'bg-primary/20 text-primary' : 'bg-muted'}
                        >
                          {key.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteApiKey(key.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="billing" className="space-y-6">
            <Card className="p-6 border-glow">
              <h2 className="text-xl font-semibold mb-6">Current Plan</h2>

              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                  <div>
                    <p className="font-semibold text-lg">{user?.plan}</p>
                    <p className="text-sm text-muted-foreground">
                      {user?.plan === 'FREE'
                        ? 'Free forever'
                        : user?.plan === 'PRO'
                        ? '£15/month'
                        : '£35/month'}
                    </p>
                  </div>
                  <Badge className="bg-primary/20 text-primary border-primary/30">
                    Active
                  </Badge>
                </div>

                {user?.plan === 'FREE' && (
                  <div className="grid md:grid-cols-2 gap-4">
                    <Card className="p-6 border-primary glow-teal">
                      <div className="flex items-center gap-2 mb-4">
                        <Crown className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold text-lg">Pro Trader</h3>
                      </div>
                      <p className="text-3xl font-bold mb-1">£15</p>
                      <p className="text-sm text-muted-foreground mb-4">per month</p>
                      <ul className="space-y-2 text-sm mb-6">
                        <li>✓ Unlimited AI analysis</li>
                        <li>✓ Auto portfolio sync</li>
                        <li>✓ Real-time alerts</li>
                        <li>✓ Advanced planner</li>
                      </ul>
                      <Button className="w-full glow-teal">
                        Upgrade to Pro
                      </Button>
                    </Card>

                    <Card className="p-6 border-glow">
                      <div className="flex items-center gap-2 mb-4">
                        <Crown className="h-5 w-5 text-muted-foreground" />
                        <h3 className="font-semibold text-lg">Elite</h3>
                      </div>
                      <p className="text-3xl font-bold mb-1">£35</p>
                      <p className="text-sm text-muted-foreground mb-4">per month</p>
                      <ul className="space-y-2 text-sm mb-6">
                        <li>✓ Everything in Pro</li>
                        <li>✓ Social sentiment</li>
                        <li>✓ Token unlock alerts</li>
                        <li>✓ Whale tracking</li>
                      </ul>
                      <Button variant="outline" className="w-full">
                        Upgrade to Elite
                      </Button>
                    </Card>
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
