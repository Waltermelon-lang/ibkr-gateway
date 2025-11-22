import { IBKRClient } from './ibkr/client';
import { LendingDataService } from './services/lendingDataService';
import { closePool } from './db/connection';
import { SYMBOLS } from './config/symbols';

async function main() {
  const ibkrClient = new IBKRClient();
  const lendingService = new LendingDataService(ibkrClient);

  try {
    console.log('Starting stock lending data fetch...');
    console.log(`Symbols to fetch: ${SYMBOLS.join(', ')}`);

    await lendingService.fetchAndStoreLendingData(SYMBOLS);

    // Wait a bit for async data handling
    await new Promise((resolve) => setTimeout(resolve, 5000));

    console.log('Stock lending data fetch completed successfully');
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  } finally {
    ibkrClient.disconnect();
    await closePool();
    process.exit(0);
  }
}

main();

