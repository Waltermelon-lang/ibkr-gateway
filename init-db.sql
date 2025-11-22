-- Create stock_lending_data table
CREATE TABLE IF NOT EXISTS stock_lending_data (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(20) NOT NULL,
    short_interest_rate DECIMAL(10, 4),
    amount_offered DECIMAL(15, 2),
    available_quantity INTEGER,
    fee_rate DECIMAL(10, 4),
    fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(symbol, fetched_at)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_symbol ON stock_lending_data(symbol);
CREATE INDEX IF NOT EXISTS idx_fetched_at ON stock_lending_data(fetched_at);

-- Create a view for latest data per symbol
CREATE OR REPLACE VIEW latest_lending_data AS
SELECT DISTINCT ON (symbol)
    id,
    symbol,
    short_interest_rate,
    amount_offered,
    available_quantity,
    fee_rate,
    fetched_at
FROM stock_lending_data
ORDER BY symbol, fetched_at DESC;

