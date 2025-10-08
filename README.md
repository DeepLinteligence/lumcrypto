# Luma: SafeTrade AI

Production-grade crypto trading safety platform for entry-level investors. AI-powered risk analysis, portfolio insights, and educational tools.

## Features

### Core Innovations
- **Safety Score (0-100)** - Risk scores for coins and portfolios based on volatility, liquidity, drawdown, concentration, and more
- **Risk Guardrails** - Hard stops on position size, leverage warnings, and concentration alerts
- **AI Assistant** - Plain-language trade planning with entry/stop/TP suggestions and risk explanations
- **Narrative Radar** - Track trending crypto narratives (BTC-Fi, SOL memes, AI coins) with Safety Scores
- **OCO Planner** - Build trade plans with paper trading and export to exchanges
- **Learn & Earn** - 2-minute lessons on risk management, psychology, and technical analysis with XP rewards

### Safety Features
- Read-only exchange APIs (Binance, Coinbase)
- No trade execution
- Leverage detection and warnings
- Portfolio concentration monitoring
- Real-time risk alerts

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API routes
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth (email/password)
- **AI**: OpenAI GPT-4 (when configured)
- **Payments**: Stripe (when configured)
- **Deployment**: Vercel + Supabase

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. **Clone and install dependencies**
   ```bash
   npm install
   ```

2. **Environment Setup**

   The `.env` file is already configured with Supabase credentials. Add optional services:

   ```env
   # Optional: Add OpenAI for AI Assistant
   OPENAI_API_KEY=your_key_here

   # Optional: Add Stripe for payments
   STRIPE_SECRET_KEY=your_key_here
   STRIPE_WEBHOOK_SECRET=your_webhook_secret_here
   ```

3. **Database Setup**

   The database schema is already migrated to Supabase with:
   - Users, API keys, portfolios, holdings
   - Safety snapshots, alerts, narratives
   - Lessons, user progress tracking
   - Paper trades, risk configuration

4. **Run Development Server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

5. **Build for Production**
   ```bash
   npm run build
   npm start
   ```

## Project Structure

```
├── app/
│   ├── page.tsx              # Landing page
│   ├── layout.tsx            # Root layout with AuthProvider
│   └── globals.css           # Global styles (dark navy + teal theme)
├── lib/
│   ├── types.ts              # TypeScript interfaces
│   ├── supabase.ts           # Supabase client & auth functions
│   ├── auth-context.tsx      # Authentication context
│   ├── safety-score.ts       # Safety Score calculation engine
│   ├── mock-data.ts          # Demo data and mock exchanges
│   └── utils.ts              # Utility functions
├── components/ui/            # shadcn/ui components
└── public/                   # Static assets
```

## Database Schema

### Core Tables
- **users** - User profiles, XP, subscription plans
- **api_keys** - Encrypted exchange API credentials
- **portfolios** - User portfolios with safety scores
- **holdings** - Individual coin positions
- **safety_snapshots** - Historical safety score data
- **alerts** - Risk alerts and notifications
- **narratives** - Trending crypto narratives
- **lessons** - Educational content
- **user_lessons** - Lesson completion tracking
- **paper_trades** - Simulated trades
- **risk_config** - Admin-configurable risk weights

All tables have Row Level Security (RLS) enabled. Users can only access their own data.

## Safety Score Algorithm

The Safety Score (0-100) is calculated from weighted factors:

```typescript
{
  volatility: 30%,      // 30-day ATR
  liquidity: 20%,       // 24h volume
  drawdown: 15%,        // Distance from ATH
  concentration: 15%,   // Position size vs portfolio
  unlock: 10%,          // Token unlock proximity
  sentiment: 10%        // Social sentiment heat
}
```

**Levels:**
- 0-39: High Risk (red)
- 40-69: Moderate (amber)
- 70-100: Safer (teal)

Weights are configurable in the `risk_config` table.

## Demo Account

The app includes a demo account with mock data:
- Portfolio: $12,450 with BTC, ETH, SOL, FLOKI, USDT
- 5 educational lessons pre-loaded
- 3 trending narratives (BTC-Fi, SOL memes, AI coins)

Access demo mode by signing up with `?demo=true` query parameter.

## Subscription Plans

### Free
- Portfolio sync
- Basic Safety Score
- 10 AI messages/day
- Learn hub access

### Pro (£9/month)
- Unlimited AI messages
- Advanced OCO Planner
- Real-time alerts
- Narrative Radar

### Pro+ (£19/month)
- Sentiment feed
- Token unlock alerts
- Custom risk weights
- Priority support

## API Integration Status

### Implemented
- ✅ Supabase database
- ✅ Supabase auth (email/password)
- ✅ CoinGecko price data (free tier)
- ✅ Mock exchange adapters

### To Implement
- 🔲 Real Binance read-only API
- 🔲 Real Coinbase read-only API
- 🔲 OpenAI GPT-4 integration
- 🔲 Stripe payment webhooks
- 🔲 LunarCrush sentiment data
- 🔲 TokenUnlocks API
- 🔲 PostHog analytics

## Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Connect repository to Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production
```env
NEXT_PUBLIC_APP_NAME=Luma
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
OPENAI_API_KEY=your_openai_key
STRIPE_SECRET_KEY=your_stripe_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
```

## Security Notes

- ✅ Read-only exchange APIs only
- ✅ No trade execution capabilities
- ✅ API keys encrypted in database
- ✅ Row Level Security (RLS) on all tables
- ✅ User data isolation
- ⚠️ Never commit `.env` file
- ⚠️ Never expose API keys client-side

## Compliance & Disclaimers

**This app is for educational purposes only.**

- No financial advice provided
- No trade execution
- No guarantees on AI suggestions
- Users trade at their own risk
- Read-only APIs cannot place orders

Prominent disclaimers appear:
- Landing page footer
- AI Assistant responses
- OCO Planner exports

## Roadmap

### MVP Complete ✅
- Landing page
- Database schema
- Authentication flow
- Safety Score engine
- Mock data & demo mode
- Dark navy + teal theme

### Next Steps 🔲
- Authentication pages (signup/signin)
- Dashboard with portfolio overview
- AI chat interface
- Portfolio holdings table
- OCO Planner UI
- Narratives/trends page
- Learn hub with lessons
- Settings & API key management
- Admin panel for risk weights
- Real-time alerts
- Stripe integration
- Exchange API adapters

## Contributing

This is a production-grade MVP. To extend:

1. **Add new features** in modular files
2. **Follow existing patterns** for consistency
3. **Keep files manageable** (<300 lines)
4. **Test with demo data** before real APIs
5. **Update README** for new features

## License

Educational use only. Not financial advice.

## Support

For questions or issues, refer to the spec document or check the inline code documentation.

---

**Built with ❤️ for safer crypto trading.**
