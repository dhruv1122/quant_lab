import numpy as np
import pandas as pd
from engine.backtest import run_backtest, buy_and_hold


def calculate_rsi(prices: pd.Series, period: int = 14) -> pd.Series:
    """Calculate Relative Strength Index."""
    delta = prices.diff()
    gain = delta.where(delta > 0, 0.0)
    loss = -delta.where(delta < 0, 0.0)
    avg_gain = gain.rolling(window=period).mean()
    avg_loss = loss.rolling(window=period).mean()
    rs = avg_gain / avg_loss.replace(0, np.nan)
    rsi = 100 - (100 / (1 + rs))
    return rsi


def calculate_bollinger_bands(prices: pd.Series, window: int = 20, num_std: float = 2.0):
    """Calculate Bollinger Bands."""
    mid = prices.rolling(window=window).mean()
    std = prices.rolling(window=window).std()
    upper = mid + num_std * std
    lower = mid - num_std * std
    return upper, mid, lower


def run_mean_reversion(
    df: pd.DataFrame,
    ticker: str,
    rsi_period: int = 14,
    oversold: float = 30.0,       # RSI below this → BUY
    overbought: float = 70.0,     # RSI above this → SELL
    bb_window: int = 20,          # Bollinger Band window
    bb_std: float = 2.0,
    use_bollinger: bool = True,   # Combine RSI + Bollinger for stronger signal
    initial_capital: float = 100_000,
) -> dict:
    """
    Mean Reversion Strategy using RSI + Bollinger Bands.

    Logic:
    1. Calculate RSI (momentum oscillator 0-100)
    2. Calculate Bollinger Bands (price envelope)
    3. RSI < oversold AND price < lower BB → Strong BUY signal
    4. RSI > overbought AND price > upper BB → Strong SELL signal
    5. RSI crosses 50 → Exit position

    Using both RSI + Bollinger gives stronger confirmation
    and reduces false signals.
    """
    prices = df["close"].astype(float).reset_index(drop=True)
    dates = df["date"].tolist()

    rsi = calculate_rsi(prices, rsi_period)
    bb_upper, bb_mid, bb_lower = calculate_bollinger_bands(prices, bb_window, bb_std)

    # Generate signals
    signals = pd.Series(0.0, index=prices.index)
    position = 0

    for i in range(max(rsi_period, bb_window) + 1, len(prices)):
        r = rsi.iloc[i]
        p = prices.iloc[i]
        upper = bb_upper.iloc[i]
        lower = bb_lower.iloc[i]

        if np.isnan(r) or np.isnan(upper):
            continue

        if use_bollinger:
            # Combined signal — both RSI and Bollinger must agree
            buy_signal = (r < oversold) and (p < lower)
            sell_signal = (r > overbought) and (p > upper)
        else:
            # RSI only
            buy_signal = r < oversold
            sell_signal = r > overbought

        if position == 0:
            if buy_signal:
                signals.iloc[i] = 1
                position = 1
            elif sell_signal:
                signals.iloc[i] = -1
                position = -1
        elif position == 1:
            # Exit long when RSI crosses above 50 or overbought
            if r > 50 or sell_signal:
                signals.iloc[i] = 0
                position = 0
            else:
                signals.iloc[i] = 1
        elif position == -1:
            # Exit short when RSI crosses below 50 or oversold
            if r < 50 or buy_signal:
                signals.iloc[i] = 0
                position = 0
            else:
                signals.iloc[i] = -1

    result = run_backtest(prices, signals, initial_capital)

    result["dates"] = dates
    result["prices"] = prices.tolist()
    result["rsi"] = rsi.fillna(50).tolist()
    result["bb_upper"] = bb_upper.fillna(0).tolist()
    result["bb_mid"] = bb_mid.fillna(0).tolist()
    result["bb_lower"] = bb_lower.fillna(0).tolist()
    result["signals"] = signals.tolist()
    result["ticker"] = ticker
    result["benchmark"] = buy_and_hold(prices, initial_capital)
    result["oversold"] = oversold
    result["overbought"] = overbought

    return result
