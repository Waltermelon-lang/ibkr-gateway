# IBKR Gateway - Stock Lending Data Exporter

This project connects to Interactive Brokers (IBKR) Gateway to fetch and store stock lending data (short interest rates, amount offered, etc.) in a PostgreSQL database. It runs on a daily schedule and can be containerized with Docker.

## Features

- 🔌 Connects to IBKR Gateway via API
- 📊 Fetches stock lending data (short interest rate, amount offered, available quantity, fee rate)
- 💾 Stores data in PostgreSQL database
- ⏰ Scheduled daily execution (configurable via cron)
- 🐳 Dockerized for easy deployment
- 📦 Exportable Docker image for external deployment

## Prerequisites

- Node.js 24+ (LTS) and npm
- Docker and Docker Compose (for containerized setup)
- IBKR Gateway running and accessible (typically on localhost:4001)
- PostgreSQL database (included in Docker Compose)

**Note**: IBKR Gateway typically runs on your host machine, not in Docker. The Docker container connects to it via `host.docker.internal` (or `localhost` if running locally).

## Project Structure

```
IBKR-Gateway/
├── src/
│   ├── config/           # Configuration files
│   │   ├── symbols.ts    # List of symbols to fetch
│   ├── db/               # Database layer
│   │   ├── connection.ts # Database connection pool
│   │   └── models.ts     # Data models and queries
│   ├── ibkr/             # IBKR API client
│   │   └── client.ts     # IBKR Gateway connection
│   ├── services/         # Business logic
│   │   └── lendingDataService.ts
│   ├── fetchLendingData.ts  # One-time fetch script
│   └── index.ts          # Main scheduler application
├── docker-compose.yml    # Docker Compose configuration
├── Dockerfile            # Docker image definition
├── init-db.sql          # Database schema initialization
└── package.json         # Node.js dependencies
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy the example environment file and update with your settings:

```bash
# Create .env file (see .env.example for reference)
```

Key configuration variables:
- `IBKR_GATEWAY_HOST`: IBKR Gateway host (default: localhost)
- `IBKR_GATEWAY_PORT`: IBKR Gateway port (default: 4001)
- `IBKR_CLIENT_ID`: Client ID for API connection (default: 1)
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`: Database credentials
- `CRON_SCHEDULE`: Cron expression for daily schedule (default: `0 2 * * *` - 2:00 AM daily)

### 3. Configure Symbols

Edit `src/config/symbols.ts` to specify which stock symbols to fetch lending data for.

### 4. IBKR API Implementation

**Important**: The current `src/ibkr/client.ts` contains a placeholder implementation. You need to integrate with the actual IBKR API. Options:

#### Option A: Use ib_insync (Python) via Node.js bridge
- Install Python and ib_insync
- Create a Python script that connects to IBKR Gateway
- Call it from Node.js using child_process

#### Option B: Use IBKR API directly
- Download IBKR API (Java/C++/C#)
- Use a Node.js wrapper or create bindings
- Implement the actual API calls in `src/ibkr/client.ts`

#### Option C: Use a third-party Node.js library
- Research available Node.js libraries for IBKR API
- Update `src/ibkr/client.ts` with the actual implementation

The key methods you need to implement:
- `connect()`: Connect to IBKR Gateway
- `requestStockLendingData(symbols)`: Request stock lending data for symbols
- Handle API responses and emit `lendingData` events

### 5. Database Setup

The database schema is automatically created when using Docker Compose. If running locally:

```bash
# Using Docker Compose (recommended)
docker-compose up -d postgres

# Or manually create the database and run init-db.sql
psql -U postgres -d ibkr_data -f init-db.sql
```

## Running the Application

### Option 1: Docker Compose (Recommended)

```bash
# Start all services (PostgreSQL + Application)
docker-compose up -d

# View logs
docker-compose logs -f ibkr-gateway-app

# Stop services
docker-compose down
```

### Option 2: Local Development

```bash
# Build TypeScript
npm run build

# Run the scheduler (runs daily at configured time)
npm start

# Or run a one-time fetch
npm run fetch-lending
```

### Option 3: Export Docker Image

```bash
# Build the image
docker build -t ibkr-gateway:latest .

# Export the image
docker save ibkr-gateway:latest -o ibkr-gateway.tar

# On another machine, load the image
docker load -i ibkr-gateway.tar

# Run the container
docker run -d \
  --name ibkr-gateway \
  --env-file .env \
  --network host \
  ibkr-gateway:latest
```

## Database Schema

The `stock_lending_data` table stores:
- `symbol`: Stock symbol (e.g., 'AAPL')
- `short_interest_rate`: Short interest rate percentage
- `amount_offered`: Amount offered for lending
- `available_quantity`: Available quantity for lending
- `fee_rate`: Fee rate percentage
- `fetched_at`: Timestamp when data was fetched
- `created_at`: Record creation timestamp

A view `latest_lending_data` provides the most recent data per symbol.

## Querying Data

```sql
-- Get latest lending data for all symbols
SELECT * FROM latest_lending_data;

-- Get latest data for a specific symbol
SELECT * FROM latest_lending_data WHERE symbol = 'AAPL';

-- Get historical data for a symbol
SELECT * FROM stock_lending_data 
WHERE symbol = 'AAPL' 
ORDER BY fetched_at DESC;
```

## Scheduling

The application uses `node-cron` to schedule daily runs. Default schedule is `0 2 * * *` (2:00 AM daily).

To change the schedule, set the `CRON_SCHEDULE` environment variable:
- `0 2 * * *` - Daily at 2:00 AM
- `0 */6 * * *` - Every 6 hours
- `0 0 * * 1` - Every Monday at midnight

## Troubleshooting

### Connection Issues

1. **Cannot connect to IBKR Gateway**
   - Ensure IBKR Gateway is running
   - Check `IBKR_GATEWAY_HOST` and `IBKR_GATEWAY_PORT` settings
   - Verify firewall rules allow connection

2. **Database Connection Errors**
   - Check database credentials in `.env`
   - Ensure PostgreSQL is running
   - Verify network connectivity if using Docker

### API Implementation

The placeholder IBKR client generates mock data. Replace `src/ibkr/client.ts` with actual IBKR API integration before production use.

## Development

```bash
# Development mode with auto-reload
npm run dev

# Run tests (if you add them)
npm test
```

## License

MIT

