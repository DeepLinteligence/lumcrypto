/*
  # Add Demo Holdings for New Users

  1. Changes
    - Create trigger function to add demo holdings when portfolio is created
    - Ensures all new users start with BTC, ETH, and SOL holdings
    - Sets realistic demo portfolio values

  2. Purpose
    - New users immediately see a working dashboard with live data
    - Demonstrates all features without requiring manual setup
*/

-- Function to add demo holdings to new portfolios
CREATE OR REPLACE FUNCTION add_demo_holdings()
RETURNS TRIGGER AS $$
BEGIN
  -- Add BTC holding
  INSERT INTO holdings (portfolio_id, symbol, amount, cost_basis, current_price_usd, safety_score)
  VALUES (NEW.id, 'BTC', 0.5, 45000, 45000, 75);
  
  -- Add ETH holding
  INSERT INTO holdings (portfolio_id, symbol, amount, cost_basis, current_price_usd, safety_score)
  VALUES (NEW.id, 'ETH', 2.5, 2500, 2500, 80);
  
  -- Add SOL holding
  INSERT INTO holdings (portfolio_id, symbol, amount, cost_basis, current_price_usd, safety_score)
  VALUES (NEW.id, 'SOL', 10, 100, 100, 65);
  
  -- Update portfolio total value
  UPDATE portfolios 
  SET total_value_usd = (0.5 * 45000) + (2.5 * 2500) + (10 * 100)
  WHERE id = NEW.id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists
DROP TRIGGER IF EXISTS after_portfolio_insert ON portfolios;

-- Create trigger
CREATE TRIGGER after_portfolio_insert
  AFTER INSERT ON portfolios
  FOR EACH ROW
  EXECUTE FUNCTION add_demo_holdings();
