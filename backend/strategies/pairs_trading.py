import numpy as np
import pandas as pd
from scipy import stats
from engine.backtest import run_backtest, buy_and_hold


def run_pairs_trading(
    df1: pd.DataFrame,  # Stock A (e.g. RELIANCE)
    df2: pd.DataFrame,  # Stock B (e.g. ONGC)
    ticker1: str,
    ticker2: str,
    z_entry: float = 2.0,       # Enter trade when z-score exceeds this
    z_exit: float = 0.5,        # Exit trade when z-score returns to this
    lookback: int = 60,         # Rolling window for mean/std
    initial_capital: float = 100_000,
) -> dict:
    """
    Pairs Trading Strategy using cointegration and z-score.

    Logic:
    1. Calculate hedge ratio via OLS regression
    2. Compute spread = price_A - hedge_ratio * price_B
    3. Normalize spread into z-score using rolling mean/std
    4. z > +entry  → Short A, Long B  (A overpriced vs B)
    5. z < -entry  → Long A, Short B  (A underpriced vs B)
    6. |z| < exit  → Close position
    """
    # Align on common dates
    df1 = df1.set_index("date")
    df2 = df2.set_index("date")
    common_dates = df1.index.intersection(df2.index)
    p1 = df1.loc[common_dates, "close"].astype(float)
    p2 = df2.loc[common_dates, "close"].astype(float)

    # OLS regression to get hedge ratio
    slope, intercept, r_value, p_value, std_err = stats.linregress(p2, p1)
    hedge_ratio = slope

    # Spread
    spread = p1 - hedge_ratio * p2

    # Rolling z-score
    roll_mean = spread.rolling(window=lookback).mean()
    roll_std = spread.rolling(window=lookback).std()
    zscore = (spread - roll_mean) / roll_std

    # Generate signals on spread (treat spread as "price" for backtest)
    signals = pd.Series(0.0, index=zscore.index)
    position = 0

    for i in range(lookback, len(zscore)):
        z = zscore.iloc[i]
        if np.isnan(z):
            continue
        if position == 0:
            if z > z_entry:
                signals.iloc[i] = -1   # short spread (short A, long B)
                position = -1
            elif z < -z_entry:
                signals.iloc[i] = 1    # long spread (long A, short B)
                position = 1
        elif position == 1:
            if abs(z) < z_exit:
                signals.iloc[i] = 0
                position = 0
            else:
                signals.iloc[i] = 1
        elif position == -1:
            if abs(z) < z_exit:
                signals.iloc[i] = 0
                position = 0
            else:
                signals.iloc[i] = -1

    # Run backtest on stock A prices with signals
    result = run_backtest(p1, signals, initial_capital)

    # Add strategy-specific data for charts
    result["dates"] = list(common_dates)
    result["price1"] = p1.tolist()
    result["price2"] = p2.tolist()
    result["spread"] = spread.tolist()
    result["zscore"] = zscore.fillna(0).tolist()
    result["signals"] = signals.tolist()
    result["hedge_ratio"] = round(float(hedge_ratio), 4)
    result["r_squared"] = round(float(r_value**2), 4)
    result["ticker1"] = ticker1
    result["ticker2"] = ticker2
    result["benchmark"] = buy_and_hold(p1, initial_capital)
    result["z_entry"] = z_entry
    result["z_exit"] = z_exit

    return result
