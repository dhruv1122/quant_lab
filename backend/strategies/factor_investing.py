import numpy as np
import pandas as pd
from engine.backtest import buy_and_hold, calculate_metrics


def run_factor_investing(
    stocks_data: dict,
    w_momentum: float = 0.25,     # Momentum factor weight
    w_value: float = 0.25,        # Value factor weight (low P/E proxy)
    w_volatility: float = 0.25,   # Low volatility factor weight
    w_quality: float = 0.25,      # Quality factor weight (consistency)
    rebalance_freq: int = 21,
    initial_capital: float = 100_000,
) -> dict:
    """
    Multi-Factor Investing Strategy (Fama-French inspired)

    Factors used:
    1. Momentum   — past 12M return (high = good)
    2. Value      — inverse of 52-week high ratio (low price vs high = value)
    3. Low Vol    — inverse of realized volatility (low vol stocks outperform)
    4. Quality    — return consistency (Sharpe-like measure)

    Each stock gets a composite score. Portfolio tilts toward
    high-scoring stocks and away from low-scoring ones.
    """
    closes = {}
    for ticker, df in stocks_data.items():
        s = df.set_index("date")["close"].astype(float)
        closes[ticker] = s

    prices_df = pd.DataFrame(closes).dropna(how="all").fillna(method="ffill")
    tickers = list(prices_df.columns)
    n = len(prices_df)
    dates = prices_df.index.tolist()
    lookback = 252

    if n < lookback + 10:
        lookback = max(60, n // 2)

    portfolio_values = [initial_capital]
    capital = initial_capital
    current_positions = {}
    factor_scores_history = []
    weights_history = []

    for i in range(lookback, n):
        if (i - lookback) % rebalance_freq != 0:
            # Mark to market
            pv = capital + sum(
                shares * prices_df[t].iloc[i]
                for t, shares in current_positions.items()
            )
            portfolio_values.append(pv)
            continue

        scores = {}
        for ticker in tickers:
            hist = prices_df[ticker].iloc[i - lookback:i]
            if hist.isna().sum() > lookback * 0.3:
                continue

            # Factor 1: Momentum (12M return)
            mom = (hist.iloc[-1] - hist.iloc[0]) / hist.iloc[0] if hist.iloc[0] > 0 else 0

            # Factor 2: Value (distance from 52-week high — lower = more value)
            high_52w = hist.max()
            value = 1 - (hist.iloc[-1] / high_52w) if high_52w > 0 else 0

            # Factor 3: Low Volatility (inverse of realized vol)
            daily_rets = hist.pct_change().dropna()
            vol = daily_rets.std() * np.sqrt(252)
            low_vol = 1 / (vol + 1e-6)

            # Factor 4: Quality (Sharpe-like consistency)
            quality = (daily_rets.mean() / (daily_rets.std() + 1e-6)) * np.sqrt(252)

            scores[ticker] = {
                "momentum": mom,
                "value": value,
                "low_vol": low_vol,
                "quality": quality,
            }

        if not scores:
            portfolio_values.append(portfolio_values[-1])
            continue

        # Normalize each factor (z-score cross-sectionally)
        factors = ["momentum", "value", "low_vol", "quality"]
        factor_matrix = pd.DataFrame({t: scores[t] for t in scores}).T

        normalized = pd.DataFrame()
        for f in factors:
            col = factor_matrix[f]
            std = col.std()
            normalized[f] = (col - col.mean()) / std if std > 0 else col * 0

        # Composite score
        weights = [w_momentum, w_value, w_volatility, w_quality]
        normalized["composite"] = (
            normalized["momentum"] * w_momentum +
            normalized["value"] * w_value +
            normalized["low_vol"] * w_volatility +
            normalized["quality"] * w_quality
        )

        # Portfolio weights — softmax of composite scores
        composite = normalized["composite"]
        exp_scores = np.exp(composite - composite.max())
        port_weights = exp_scores / exp_scores.sum()

        # Close existing
        for ticker, shares in current_positions.items():
            price = prices_df[ticker].iloc[i]
            capital += shares * price
        current_positions = {}

        # Open new positions
        for ticker, weight in port_weights.items():
            price = prices_df[ticker].iloc[i]
            allocation = capital * float(weight)
            shares = allocation / price
            current_positions[ticker] = shares
            capital -= shares * price

        factor_scores_history.append({"date": dates[i], "scores": normalized["composite"].to_dict()})
        weights_history.append({"date": dates[i], "weights": port_weights.to_dict()})

        pv = capital + sum(
            shares * prices_df[t].iloc[i]
            for t, shares in current_positions.items()
        )
        portfolio_values.append(pv)

    portfolio_series = pd.Series(portfolio_values)
    metrics = calculate_metrics(portfolio_series, initial_capital, [])
    metrics["portfolio_values"] = portfolio_values
    metrics["dates"] = dates[lookback - 1:]
    metrics["factor_scores"] = factor_scores_history[-1] if factor_scores_history else {}
    metrics["weights"] = weights_history[-1]["weights"] if weights_history else {}
    metrics["n_stocks"] = len(tickers)

    # Benchmark: equal weight
    first_prices = prices_df.iloc[lookback]
    bm_shares = {t: (initial_capital / len(tickers)) / first_prices[t] for t in tickers}
    metrics["benchmark"] = [
        sum(bm_shares[t] * prices_df[t].iloc[i] for t in tickers)
        for i in range(lookback, n)
    ]

    return metrics
