import { IBKRClient } from '../ibkr/client';
import { StockLendingData, insertLendingData, getLatestLendingData } from '../db/models';
import { withTransaction, getPool } from '../db/connection';

export class LendingDataService {
  constructor(private ibkrClient: IBKRClient) {
    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.ibkrClient.on('lendingData', (data: StockLendingData[]) => {
      this.handleLendingData(data).catch((error) => {
        console.error('Error handling lending data:', error);
      });
    });

    this.ibkrClient.on('error', (error: Error) => {
      console.error('IBKR Client error:', error);
    });
  }

  async fetchAndStoreLendingData(symbols: string[]): Promise<void> {
    try {
      if (!this.ibkrClient.isConnected()) {
        console.log('Connecting to IBKR Gateway...');
        await this.ibkrClient.connect();
      }

      console.log(`Fetching lending data for ${symbols.length} symbols...`);
      await this.ibkrClient.requestStockLendingData(symbols);
    } catch (error) {
      console.error('Error fetching lending data:', error);
      throw error;
    }
  }

  private async handleLendingData(data: StockLendingData[]): Promise<void> {
    try {
      console.log(`Received lending data for ${data.length} symbols`);

      await withTransaction(async (client) => {
        await insertLendingData(client, data);
      });

      console.log(`Successfully stored ${data.length} records`);
    } catch (error) {
      console.error('Error storing lending data:', error);
      throw error;
    }
  }

  async getLatestData(symbol?: string): Promise<StockLendingData[]> {
    const pool = getPool();
    const client = await pool.connect();
    try {
      return await getLatestLendingData(client, symbol);
    } finally {
      client.release();
    }
  }
}

