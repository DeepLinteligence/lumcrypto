import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { fetchBinanceBalances, fetchBinancePrice } from '@/lib/binance';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    console.log('Syncing portfolio for user:', userId);

    const { data: apiKeys, error: apiKeysError } = await supabase
      .from('api_keys')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .eq('exchange', 'BINANCE');

    console.log('API Keys query result:', { count: apiKeys?.length, error: apiKeysError });

    if (apiKeysError) {
      console.error('API Keys error:', apiKeysError);
      return NextResponse.json(
        { error: `Database error: ${apiKeysError.message}` },
        { status: 500 }
      );
    }

    if (!apiKeys || apiKeys.length === 0) {
      return NextResponse.json(
        { error: 'No active Binance API keys found. Please add your Binance API key in Settings.' },
        { status: 404 }
      );
    }

    const { data: portfolio, error: portfolioError } = await supabase
      .from('portfolios')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();

    if (portfolioError || !portfolio) {
      return NextResponse.json(
        { error: 'Portfolio not found' },
        { status: 404 }
      );
    }

    const apiKey = apiKeys[0];
    console.log('Using API key:', { label: apiKey.label, hasSecret: !!apiKey.encrypted_secret });

    const balances = await fetchBinanceBalances(
      apiKey.encrypted_key,
      apiKey.encrypted_secret || ''
    );

    console.log('Fetched balances:', balances.length);

    const holdingsToUpsert = [];
    let totalValue = 0;

    for (const balance of balances) {
      const amount = parseFloat(balance.free) + parseFloat(balance.locked);

      if (amount < 0.00001) continue;

      let price = 0;
      if (balance.asset === 'USDT' || balance.asset === 'USDC' || balance.asset === 'BUSD') {
        price = 1;
      } else {
        price = await fetchBinancePrice(balance.asset);
      }

      const value = amount * price;
      totalValue += value;

      const safetyScore = calculateSafetyScore(balance.asset);

      holdingsToUpsert.push({
        portfolio_id: portfolio.id,
        symbol: balance.asset,
        amount: amount,
        current_price_usd: price,
        cost_basis: price,
        safety_score: safetyScore,
      });
    }

    await supabase
      .from('holdings')
      .delete()
      .eq('portfolio_id', portfolio.id);

    if (holdingsToUpsert.length > 0) {
      const { error: insertError } = await supabase
        .from('holdings')
        .insert(holdingsToUpsert);

      if (insertError) {
        console.error('Error inserting holdings:', insertError);
        return NextResponse.json(
          { error: 'Failed to save holdings' },
          { status: 500 }
        );
      }
    }

    await supabase
      .from('portfolios')
      .update({
        total_value_usd: totalValue,
        last_synced_at: new Date().toISOString(),
      })
      .eq('id', portfolio.id);

    return NextResponse.json({
      success: true,
      holdings: holdingsToUpsert.length,
      totalValue: totalValue,
    });
  } catch (error: any) {
    console.error('Sync error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    return NextResponse.json(
      { error: error.message || 'Failed to sync portfolio' },
      { status: 500 }
    );
  }
}

function calculateSafetyScore(symbol: string): number {
  const topTier = ['BTC', 'ETH', 'USDT', 'USDC', 'BUSD', 'BNB'];
  const midTier = ['SOL', 'ADA', 'XRP', 'DOT', 'AVAX', 'MATIC', 'LINK'];

  if (topTier.includes(symbol)) return 90;
  if (midTier.includes(symbol)) return 70;
  return 50;
}
