import type { ObjectId } from "mongodb"

export interface FmpCalendarData {
  // Add FMP calendar data fields as needed
  [key: string]: unknown
}

export interface FmpDisclosureData {
  // Add FMP disclosure data fields as needed
  [key: string]: unknown
}

export interface FmpProspectusData {
  // Add FMP prospectus data fields as needed
  [key: string]: unknown
}

export interface Ipo2Fmp {
  calendar?: FmpCalendarData
  disclosure?: FmpDisclosureData
  prospectus?: FmpProspectusData
}

export interface StockSplit {
  date: string // YYYY-MM-DD (ex-date)
  type: "forward" | "reverse"
  ratio: string // e.g., "2:1" for forward split, "1:3" for reverse split
  numerator: number
  denominator: number
  source: "alpaca" | "fmp" | "detected" // Where we got this split info
  detectedDate?: string // When we detected/added this split
}

export interface Ipo2HistoricalPrice {
  date: string // YYYY-MM-DD
  open: number | null
  high: number | null
  low: number | null
  close: number | null
  volume: number | null
  marketCap?: number | null
  // Short interest details
  shortInterest?: number | null // Number of shares sold short
  shortInterestRatio?: number | null // Days to cover (short interest / average daily volume)
  shortPercentOfFloat?: number | null // Percentage of float that is shorted
  shortInterestDate?: string | null // Date when short interest was reported (YYYY-MM-DD)
}

export interface Ipo2Company {
  _id?: string | ObjectId
  symbol?: string
  //Central Index Key (CIK)
  cik?: string
  //Not used at the moment cusip and isin, but are in FMP
  cusip?: number
  isin?: string
  //International Securities Identification Number (ISIN)
  company?: string
  fmp?: Ipo2Fmp
  ipodate?: string
  updated?: string
  // Daily EOD prices (last 5 years) - split and dividend adjusted historical data
  prices?: Ipo2HistoricalPrice[]
  // Stock splits and corporate actions
  splits?: StockSplit[]
  // Last time we checked for corporate actions
  lastCorporateActionCheck?: string
}
