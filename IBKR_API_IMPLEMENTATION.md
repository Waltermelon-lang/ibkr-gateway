# IBKR API Implementation Guide

## Important Note

The current implementation in `src/ibkr/client.ts` is a **placeholder** that generates mock data. You need to replace it with actual IBKR API integration before using in production.

## IBKR API Options

### Option 1: ib_insync (Python) - Recommended

`ib_insync` is a popular Python library that wraps the IBKR API. You can use it from Node.js:

1. **Install Python and ib_insync**:
```bash
pip install ib_insync
```

2. **Create a Python bridge script** (`scripts/ibkr_bridge.py`):
```python
from ib_insync import IB, Stock, Contract
import json
import sys

ib = IB()

def connect(host, port, client_id):
    ib.connect(host, port, clientId=client_id)
    return {"status": "connected"}

def get_lending_data(symbols):
    results = []
    for symbol in symbols:
        contract = Stock(symbol, 'SMART', 'USD')
        ib.reqMktData(contract, '', False, False)
        ib.sleep(1)  # Wait for data
        
        # Request stock lending data
        # Note: Actual API calls depend on IBKR API version
        # You may need to use reqSecDefOptParams or other methods
        ticker = ib.ticker(contract)
        
        # Extract lending data from ticker or use specific API calls
        # This is example structure - adjust based on actual API
        results.append({
            "symbol": symbol,
            "shortInterestRate": 0.0,  # Get from actual API
            "amountOffered": 0.0,      # Get from actual API
            "availableQuantity": 0,    # Get from actual API
            "feeRate": 0.0             # Get from actual API
        })
    
    return results

if __name__ == "__main__":
    command = sys.argv[1]
    
    if command == "connect":
        host = sys.argv[2]
        port = int(sys.argv[3])
        client_id = int(sys.argv[4])
        result = connect(host, port, client_id)
        print(json.dumps(result))
    
    elif command == "lending":
        symbols = json.loads(sys.argv[2])
        results = get_lending_data(symbols)
        print(json.dumps(results))
    
    ib.disconnect()
```

3. **Update Node.js client** to call Python script:
```typescript
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function getLendingData(symbols: string[]): Promise<any[]> {
  const { stdout } = await execAsync(
    `python scripts/ibkr_bridge.py lending '${JSON.stringify(symbols)}'`
  );
  return JSON.parse(stdout);
}
```

### Option 2: Direct IBKR API (Java/C++)

1. Download IBKR API from Interactive Brokers
2. Use a Node.js bridge (e.g., `java` package for Java, or native bindings for C++)
3. Implement API calls directly

### Option 3: Third-party Node.js Libraries

Research available Node.js libraries:
- Check npm for "ibkr" or "interactive brokers" packages
- Verify they support stock lending data endpoints
- Update `src/ibkr/client.ts` accordingly

## Stock Lending Data API Endpoints

The IBKR API endpoints you'll need to use depend on your API version. Common approaches:

1. **reqSecDefOptParams**: Request security definition option parameters
2. **reqMktData**: Request market data (may include lending info)
3. **reqHistoricalData**: Request historical data
4. **reqContractDetails**: Request contract details

For stock lending specifically, you may need to:
- Use the Stock Loan program API endpoints
- Query the IBKR Stock Loan database
- Use specific contract types for lending

## Implementation Checklist

- [ ] Choose an IBKR API integration method
- [ ] Install required dependencies
- [ ] Update `src/ibkr/client.ts` with actual API calls
- [ ] Test connection to IBKR Gateway
- [ ] Verify data format matches `StockLendingData` interface
- [ ] Test with real symbols
- [ ] Handle API errors and retries
- [ ] Add logging for API interactions

## Resources

- [IBKR API Documentation](https://interactivebrokers.github.io/tws-api/)
- [ib_insync Documentation](https://ib-insync.readthedocs.io/)
- [IBKR Gateway Setup Guide](https://www.interactivebrokers.com/en/index.php?f=16457)

