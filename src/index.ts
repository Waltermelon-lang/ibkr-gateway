import cron from 'node-cron';
import { IBKRClient } from './ibkr/client';
import { LendingDataService } from './services/lendingDataService';
import { config } from './config';
import { closePool } from './db/connection';
import { SYMBOLS } from './config/symbols';

// Import the fetch function
async function fetchLendingData() {
  const ibkrClient = new IBKRClient();
  const lendingService = new LendingDataService(ibkrClient);

  try {
    console.log(`[${new Date().toISOString()}] Starting scheduled stock lending data fetch...`);
    console.log(`Symbols to fetch: ${SYMBOLS.join(', ')}`);

    await lendingService.fetchAndStoreLendingData(SYMBOLS);

    // Wait a bit for async data handling
    await new Promise((resolve) => setTimeout(resolve, 5000));

    console.log(`[${new Date().toISOString()}] Stock lending data fetch completed successfully`);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error in scheduled fetch:`, error);
  } finally {
    ibkrClient.disconnect();
  }
}

// Schedule the job
console.log(`Scheduling job with cron: ${config.schedule.cron}`);
const job = cron.schedule(config.schedule.cron, async () => {
  await fetchLendingData();
}, {
  scheduled: true,
  timezone: 'America/New_York', // Adjust to your timezone
});

// Run immediately on startup if needed (optional)
// Uncomment the line below to run on startup
// fetchLendingData();

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  job.stop();
  await closePool();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down gracefully...');
  job.stop();
  await closePool();
  process.exit(0);
});

console.log('IBKR Gateway data fetcher started. Waiting for scheduled time...');
console.log(`Schedule: ${config.schedule.cron}`);

