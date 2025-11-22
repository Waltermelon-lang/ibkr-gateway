import { PoolClient } from 'pg';

export interface StockLendingData {
  symbol: string;
  shortInterestRate?: number;
  amountOffered?: number;
  availableQuantity?: number;
  feeRate?: number;
}

export async function insertLendingData(
  client: PoolClient,
  data: StockLendingData[]
): Promise<void> {
  if (data.length === 0) return;

  const values: (string | number | null)[] = [];
  const placeholders: string[] = [];

  data.forEach((item, index) => {
    const base = index * 5;
    placeholders.push(
      `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, NOW())`
    );
    values.push(
      item.symbol,
      item.shortInterestRate ?? null,
      item.amountOffered ?? null,
      item.availableQuantity ?? null,
      item.feeRate ?? null
    );
  });

  const query = `
    INSERT INTO stock_lending_data (symbol, short_interest_rate, amount_offered, available_quantity, fee_rate, fetched_at)
    VALUES ${placeholders.join(', ')}
    ON CONFLICT (symbol, fetched_at) DO UPDATE SET
      short_interest_rate = EXCLUDED.short_interest_rate,
      amount_offered = EXCLUDED.amount_offered,
      available_quantity = EXCLUDED.available_quantity,
      fee_rate = EXCLUDED.fee_rate
  `;

  await client.query(query, values);
}

export async function getLatestLendingData(
  client: PoolClient,
  symbol?: string
): Promise<StockLendingData[]> {
  let query = 'SELECT * FROM latest_lending_data';
  const params: (string | number)[] = [];

  if (symbol) {
    query += ' WHERE symbol = $1';
    params.push(symbol);
  }

  query += ' ORDER BY symbol';

  const result = await client.query(query, params);
  return result.rows.map((row) => ({
    symbol: row.symbol,
    shortInterestRate: row.short_interest_rate
      ? parseFloat(row.short_interest_rate)
      : undefined,
    amountOffered: row.amount_offered
      ? parseFloat(row.amount_offered)
      : undefined,
    availableQuantity: row.available_quantity ?? undefined,
    feeRate: row.fee_rate ? parseFloat(row.fee_rate) : undefined,
  }));
}

