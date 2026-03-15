import yfinance as yf
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Optional

# ── Nifty 50 Stocks ──────────────────────────────────────────────────────────
NIFTY50_STOCKS = {
    "RELIANCE":   {"name": "Reliance Industries",          "sector": "Energy"},
    "TCS":        {"name": "Tata Consultancy Services",    "sector": "IT"},
    "HDFCBANK":   {"name": "HDFC Bank",                    "sector": "Banking"},
    "INFY":       {"name": "Infosys",                      "sector": "IT"},
    "ICICIBANK":  {"name": "ICICI Bank",                   "sector": "Banking"},
    "HINDUNILVR": {"name": "Hindustan Unilever",           "sector": "FMCG"},
    "ITC":        {"name": "ITC Limited",                  "sector": "FMCG"},
    "KOTAKBANK":  {"name": "Kotak Mahindra Bank",          "sector": "Banking"},
    "LT":         {"name": "Larsen & Toubro",              "sector": "Infra"},
    "SBIN":       {"name": "State Bank of India",          "sector": "Banking"},
    "AXISBANK":   {"name": "Axis Bank",                    "sector": "Banking"},
    "BAJFINANCE": {"name": "Bajaj Finance",                "sector": "NBFC"},
    "BHARTIARTL": {"name": "Bharti Airtel",                "sector": "Telecom"},
    "ASIANPAINT": {"name": "Asian Paints",                 "sector": "Consumer"},
    "MARUTI":     {"name": "Maruti Suzuki",                "sector": "Auto"},
    "TITAN":      {"name": "Titan Company",                "sector": "Consumer"},
    "SUNPHARMA":  {"name": "Sun Pharmaceutical",           "sector": "Pharma"},
    "WIPRO":      {"name": "Wipro Limited",                "sector": "IT"},
    "ONGC":       {"name": "Oil & Natural Gas Corp",       "sector": "Energy"},
    "POWERGRID":  {"name": "Power Grid Corp",              "sector": "Utilities"},
    "NTPC":       {"name": "NTPC Limited",                 "sector": "Utilities"},
    "TECHM":      {"name": "Tech Mahindra",                "sector": "IT"},
    "HCLTECH":    {"name": "HCL Technologies",             "sector": "IT"},
    "TATAMOTORS": {"name": "Tata Motors",                  "sector": "Auto"},
    "TATASTEEL":  {"name": "Tata Steel",                   "sector": "Metals"},
    "JSWSTEEL":   {"name": "JSW Steel",                    "sector": "Metals"},
    "DRREDDY":    {"name": "Dr Reddys Laboratories",       "sector": "Pharma"},
    "CIPLA":      {"name": "Cipla Limited",                "sector": "Pharma"},
    "NESTLEIND":  {"name": "Nestle India",                 "sector": "FMCG"},
    "ADANIENT":   {"name": "Adani Enterprises",            "sector": "Conglomerate"},
}

# Approximate starting prices for GBM fallback
STOCK_BASE_PRICES = {
    "RELIANCE": 2800, "TCS": 3600, "HDFCBANK": 1580, "INFY": 1450,
    "ICICIBANK": 1100, "HINDUNILVR": 2500, "ITC": 440, "KOTAKBANK": 1750,
    "LT": 3200, "SBIN": 780, "AXISBANK": 1050, "BAJFINANCE": 6800,
    "BHARTIARTL": 1600, "ASIANPAINT": 3200, "MARUTI": 10500, "TITAN": 3400,
    "SUNPHARMA": 1600, "WIPRO": 530, "ONGC": 280, "POWERGRID": 310,
    "NTPC": 360, "TECHM": 1550, "HCLTECH": 1680, "TATAMOTORS": 950,
    "TATASTEEL": 145, "JSWSTEEL": 870, "DRREDDY": 6200, "CIPLA": 1550,
    "NESTLEIND": 2300, "ADANIENT": 2600,
}


# ── Fetch Real Data ───────────────────────────────────────────────────────────
def fetch_stock_data(ticker: str, period_days: int = 365) -> tuple[pd.DataFrame, str]:
    """
    Fetch NSE stock data via yfinance.
    Returns (DataFrame, source) where source is 'live' or 'synthetic'
    DataFrame columns: date, open, high, low, close, volume
    """
    try:
        end = datetime.today()
        start = end - timedelta(days=period_days + 30)  # extra buffer for weekends
        nse_ticker = f"{ticker}.NS"
        df = yf.download(nse_ticker, start=start, end=end, progress=False, auto_adjust=True)

        if df.empty or len(df) < 10:
            raise ValueError("Insufficient data returned")

        # Clean up
        df = df.reset_index()
        df.columns = [c.lower() if isinstance(c, str) else c[0].lower() for c in df.columns]
        df = df.rename(columns={"adj close": "close"})
        df["date"] = pd.to_datetime(df["date"]).dt.strftime("%Y-%m-%d")
        df = df[["date", "open", "high", "low", "close", "volume"]].dropna()
        df = df.tail(period_days)  # trim to requested period

        return df, "live"

    except Exception as e:
        print(f"[market_data] yfinance failed for {ticker}: {e} — falling back to GBM")
        df = generate_gbm(ticker, period_days)
        return df, "synthetic"


# ── GBM Synthetic Fallback ────────────────────────────────────────────────────
def generate_gbm(
    ticker: str,
    days: int = 365,
    annual_drift: float = 0.12,
    annual_vol: float = 0.22,
    seed: Optional[int] = 42,
) -> pd.DataFrame:
    """
    Generate synthetic OHLCV data using Geometric Brownian Motion.
    P(t+1) = P(t) * exp((mu - sigma^2/2)*dt + sigma*sqrt(dt)*Z)
    """
    if seed is not None:
        np.random.seed(seed)

    dt = 1 / 252  # one trading day
    mu = annual_drift
    sigma = annual_vol
    start_price = STOCK_BASE_PRICES.get(ticker, 1000)

    prices = [start_price]
    for _ in range(days):
        z = np.random.standard_normal()
        price = prices[-1] * np.exp((mu - 0.5 * sigma**2) * dt + sigma * np.sqrt(dt) * z)
        prices.append(max(price, 1.0))

    # Generate trading dates (skip weekends)
    dates = []
    d = datetime.today() - timedelta(days=days + 60)
    while len(dates) < days:
        if d.weekday() < 5:
            dates.append(d.strftime("%Y-%m-%d"))
        d += timedelta(days=1)
    dates = dates[:days]

    # Build OHLCV
    rows = []
    for i, date in enumerate(dates):
        close = round(prices[i + 1], 2)
        open_ = round(prices[i], 2)
        noise_h = abs(np.random.normal(0, sigma * 0.3)) + 1
        noise_l = abs(np.random.normal(0, sigma * 0.3)) + 1
        high = round(max(open_, close) * noise_h, 2)
        low = round(min(open_, close) / noise_l, 2)
        volume = int(np.random.randint(500_000, 5_000_000))
        rows.append({"date": date, "open": open_, "high": high, "low": low, "close": close, "volume": volume})

    return pd.DataFrame(rows)


# ── Fetch Multiple Stocks ─────────────────────────────────────────────────────
def fetch_multiple_stocks(tickers: list[str], period_days: int = 365) -> tuple[dict, str]:
    """Fetch data for multiple stocks. Returns dict of {ticker: df} and source."""
    results = {}
    any_live = False

    for ticker in tickers:
        df, source = fetch_stock_data(ticker, period_days)
        results[ticker] = df
        if source == "live":
            any_live = True

    overall_source = "live" if any_live else "synthetic"
    return results, overall_source


# ── Helpers ───────────────────────────────────────────────────────────────────
def get_stock_list() -> list[dict]:
    """Return list of all stocks with metadata."""
    return [
        {"ticker": k, "name": v["name"], "sector": v["sector"]}
        for k, v in NIFTY50_STOCKS.items()
    ]


def df_to_dict(df: pd.DataFrame) -> list[dict]:
    """Convert DataFrame to list of dicts for JSON serialization."""
    return df.to_dict(orient="records")
