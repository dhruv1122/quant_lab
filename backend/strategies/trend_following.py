import numpy as np
import pandas as pd
from engine.backtest import run_backtest, buy_and_hold


def run_trend_following(
    df: pd.DataFrame,
    ticker: str,
    short_window: int = 20,      # Short MA (fast)
    long_window: int = 200,      # Long MA (slow)
    initial_capital: float = 100_000,
) -> dict:
    """
    Trend Following Strategy using Moving Average Crossover.

    Logic:
    1. Calculate short MA (e.g. 20-day) and long MA (e.g. 200-day)
    2. Short MA crosses ABOVE long MA → Golden Cross → BUY
    3. Short MA crosses BELOW long MA → Death Cross → SELL/SHORT
    4. Hold position until next crossover

    Golden Cross: Bullish signal — uptrend starting
    Death Cross:  Bearish signal — downtrend starting
    """
    prices = df["close"].astype(float).reset_index(drop=True)
    dates = df["date"].tolist()

    # Moving averages
    short_ma = prices.rolling(window=short_window).mean()
    long_ma = prices.rolling(window=long_window).mean()

    # Generate signals
    signals = pd.Series(0.0, index=prices.index)
    position = 0

    for i in range(long_window, len(prices)):
        if np.isnan(short_ma.iloc[i]) or np.isnan(long_ma.iloc[i]):
            continue

        prev_short = short_ma.iloc[i - 1]
        prev_long = long_ma.iloc[i - 1]
        curr_short = short_ma.iloc[i]
        curr_long = long_ma.iloc[i]

        # Golden Cross — short crosses above long
        if prev_short <= prev_long and curr_short > curr_long:
            signals.iloc[i] = 1
            position = 1
        # Death Cross — short crosses below long
        elif prev_short >= prev_long and curr_short < curr_long:
            signals.iloc[i] = -1
            position = -1
        else:
            signals.iloc[i] = position  # hold current

    # Run backtest
    result = run_backtest(prices, signals, initial_capital)

    # Add chart data
    result["dates"] = dates
    result["prices"] = prices.tolist()
    result["short_ma"] = short_ma.fillna(0).tolist()
    result["long_ma"] = long_ma.fillna(0).tolist()
    result["signals"] = signals.tolist()
    result["ticker"] = ticker
    result["benchmark"] = buy_and_hold(prices, initial_capital)
    result["short_window"] = short_window
    result["long_window"] = long_window

    # Identify golden/death cross points for chart markers
    crossovers = []
    for i in range(1, len(signals)):
        if signals.iloc[i] == 1 and signals.iloc[i-1] != 1:
            crossovers.append({"index": i, "type": "golden", "price": prices.iloc[i]})
        elif signals.iloc[i] == -1 and signals.iloc[i-1] != -1:
            crossovers.append({"index": i, "type": "death", "price": prices.iloc[i]})
    result["crossovers"] = crossovers

    return result
