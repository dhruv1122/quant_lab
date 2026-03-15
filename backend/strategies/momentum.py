import numpy as np
import pandas as pd
from engine.backtest import run_backtest, buy_and_hold


def run_momentum(
    stocks_data: dict,            # {ticker: df} for multiple stocks
    lookback: int = 252,          # Lookback period for ranking (trading days)
    top_pct: float = 0.2,         # Top X% to go long
    bottom_pct: float = 0.2,      # Bottom X% to go short
    rebalance_freq: int = 21,     # Rebalance every N days (21 = monthly)
    initial_capital: float = 100_000,
) -> dict:
    """
    Cross-Sectional Momentum Strategy (Jegadeesh & Titman, 1993)

    Logic:
    1. Every month, rank all stocks by their past 12-month return
    2. Long the top 20% (winners) — they will keep winning
    3. Short the bottom 20% (losers) — they will keep losing
    4. Rebalance monthly
    5. This is market-neutral — you don't care about market direction

    The academic paper showed this generates 1% per month alpha
    even after controlling for market risk.
    """
    # Align all stocks on common dates
    closes = {}
    for ticker, df in stocks_data.items():
        s = df.set_index("date")["close"].astype(float)
        closes[ticker] = s

    prices_df = pd.DataFrame(closes).dropna(how="all").fillna(method="ffill")
    tickers = list(prices_df.columns)
    n = len(prices_df)
    dates = prices_df.index.tolist()

    # Track portfolio
    portfolio_values = [initial_capital]
    capital = initial_capital
    current_positions = {}  # {ticker: shares}
    monthly_returns = []
    rebalance_dates = []
    long_stocks_history = []
    short_stocks_history = []

    for i in range(lookback, n):
        # Rebalance
        if (i - lookback) % rebalance_freq == 0:
            # Calculate lookback returns for each stock
            period_returns = {}
            for ticker in tickers:
                past = prices_df[ticker].iloc[i - lookback:i]
                if past.iloc[0] > 0:
                    ret = (past.iloc[-1] - past.iloc[0]) / past.iloc[0]
                    period_returns[ticker] = ret

            if not period_returns:
                continue

            sorted_tickers = sorted(period_returns, key=period_returns.get)
            n_tickers = len(sorted_tickers)
            n_long = max(1, int(n_tickers * top_pct))
            n_short = max(1, int(n_tickers * bottom_pct))

            long_tickers = sorted_tickers[-n_long:]
            short_tickers = sorted_tickers[:n_short]

            # Close existing positions
            for ticker, shares in current_positions.items():
                price = prices_df[ticker].iloc[i]
                capital += shares * price

            current_positions = {}

            # Open new positions — equal weight
            capital_per_long = capital / (n_long + n_short)
            capital_per_short = capital / (n_long + n_short)

            for ticker in long_tickers:
                price = prices_df[ticker].iloc[i]
                shares = capital_per_long / price
                current_positions[ticker] = shares
                capital -= shares * price

            for ticker in short_tickers:
                price = prices_df[ticker].iloc[i]
                shares = capital_per_short / price
                current_positions[ticker] = -shares  # negative = short
                capital += shares * price

            rebalance_dates.append(dates[i])
            long_stocks_history.append(long_tickers)
            short_stocks_history.append(short_tickers)

        # Mark to market
        portfolio_value = capital
        for ticker, shares in current_positions.items():
            price = prices_df[ticker].iloc[i]
            portfolio_value += shares * price
        portfolio_values.append(portfolio_value)

    portfolio_series = pd.Series(portfolio_values)

    from engine.backtest import calculate_metrics
    metrics = calculate_metrics(portfolio_series, initial_capital, [])
    metrics["portfolio_values"] = portfolio_values
    metrics["dates"] = dates[lookback - 1:]
    metrics["rebalance_dates"] = rebalance_dates
    metrics["long_stocks"] = long_stocks_history[-1] if long_stocks_history else []
    metrics["short_stocks"] = short_stocks_history[-1] if short_stocks_history else []
    metrics["n_stocks"] = len(tickers)
    metrics["lookback"] = lookback

    # Equal weight benchmark
    first_prices = prices_df.iloc[lookback]
    bm_shares = {t: (initial_capital / len(tickers)) / first_prices[t] for t in tickers}
    bm_values = []
    for i in range(lookback, n):
        val = sum(bm_shares[t] * prices_df[t].iloc[i] for t in tickers)
        bm_values.append(val)
    metrics["benchmark"] = bm_values

    return metrics
