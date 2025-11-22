# Quick Start Guide

## Prerequisites Check

- [ ] Node.js 24+ (LTS) installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Docker and Docker Compose installed (`docker --version`, `docker-compose --version`)
- [ ] IBKR Gateway running and accessible

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```env
# IBKR Gateway Configuration
IBKR_GATEWAY_HOST=localhost
IBKR_GATEWAY_PORT=4001
IBKR_CLIENT_ID=1

# Database Configuration
DB_HOST=postgres
DB_PORT=5432
DB_NAME=ibkr_data
DB_USER=postgres
DB_PASSWORD=your_secure_password

# Schedule (Daily at 2:00 AM)
CRON_SCHEDULE=0 2 * * *
```

**Note**: If running locally (not in Docker), set `DB_HOST=localhost` instead of `postgres`.

### 3. Configure Symbols

Edit `src/config/symbols.ts` and add the stock symbols you want to track:

```typescript
export const SYMBOLS = [
  'AAPL',
  'MSFT',
  // Add your symbols here
];
```

### 4. Implement IBKR API Connection

**⚠️ IMPORTANT**: The current IBKR client is a placeholder. You must implement the actual API connection.

See `IBKR_API_IMPLEMENTATION.md` for detailed instructions.

### 5. Start with Docker Compose

```bash
# Start PostgreSQL and application
docker-compose up -d

# View logs
docker-compose logs -f ibkr-gateway-app

# Check if services are running
docker-compose ps
```

### 6. Test One-Time Fetch (Optional)

```bash
# Build first
npm run build

# Run one-time fetch
npm run fetch-lending
```

### 7. Verify Data

Connect to PostgreSQL and check the data:

```bash
# Using Docker
docker-compose exec postgres psql -U postgres -d ibkr_data

# Then in psql:
SELECT * FROM latest_lending_data;
```

## Running Locally (Without Docker)

### 1. Start PostgreSQL

```bash
# Using Docker for just PostgreSQL
docker-compose up -d postgres

# Or use your local PostgreSQL installation
```

### 2. Create Database

```bash
psql -U postgres -c "CREATE DATABASE ibkr_data;"
psql -U postgres -d ibkr_data -f init-db.sql
```

### 3. Update .env

Set `DB_HOST=localhost` in your `.env` file.

### 4. Run Application

```bash
# Build
npm run build

# Start scheduler
npm start
```

## Exporting Docker Image

### Windows (PowerShell)

```powershell
.\scripts\export-docker-image.ps1
```

### Linux/Mac

```bash
chmod +x scripts/export-docker-image.sh
./scripts/export-docker-image.sh
```

### Manual Export

```bash
docker build -t ibkr-gateway:latest .
docker save ibkr-gateway:latest -o ibkr-gateway.tar
```

## Troubleshooting

### Cannot Connect to IBKR Gateway

1. Ensure IBKR Gateway is running
2. Check the port (default: 4001)
3. Verify firewall settings
4. If using Docker, ensure network configuration allows connection

### Database Connection Issues

1. Check `.env` file has correct credentials
2. Verify PostgreSQL is running: `docker-compose ps`
3. Check logs: `docker-compose logs postgres`

### No Data Being Fetched

1. Verify IBKR API implementation is complete (not using mock data)
2. Check application logs: `docker-compose logs ibkr-gateway-app`
3. Verify symbols are configured in `src/config/symbols.ts`

## Next Steps

1. ✅ Complete IBKR API implementation (see `IBKR_API_IMPLEMENTATION.md`)
2. ✅ Test with real symbols
3. ✅ Verify data is being stored correctly
4. ✅ Adjust cron schedule if needed
5. ✅ Set up monitoring/alerting (optional)
6. ✅ Export Docker image for external deployment

