import numpy as np
import pandas as pd
from typing import Optional


# ── Core Backtest Engine ──────────────────────────────────────────────────────
def run_backtest(
    prices: pd.Series,
    signals: pd.Series,
    initial_capital: float = 100_000,
    transaction_cost: float = 0.001,  # 0.1% per trade
) -> dict:
    """
    Core backtest engine. Takes price series and signal series, returns metrics.

    signals: 1 = long, -1 = short, 0 = no position
    """
    prices = prices.reset_index(drop=True)
    signals = signals.reset_index(drop=True)

    n = len(prices)
    capital = initial_capital
    position = 0         # current shares held
    cash = capital
    portfolio_values = []
    trades = []

    for i in range(n):
        price = prices.iloc[i]
        signal = signals.iloc[i]

        # Execute trade if signal changed
        if signal != position and not np.isnan(signal):
            # Close existing position
            if position != 0:
                cash += position * price * (1 - transaction_cost)
                trades.append({
                    "index": i,
                    "type": "close",
                    "price": price,
                    "position": position
                })

            # Open new position
            if signal == 1:
                shares = cash / price
                cash -= shares * price * (1 + transaction_cost)
                position = shares
                trades.append({
                    "index": i,
                    "type": "buy",
                    "price": price,
                    "position": position
                })
            elif signal == -1:
                shares = cash / price
                cash += shares * price * (1 - transaction_cost)
                position = -shares
                trades.append({
                    "index": i,
                    "type": "sell",
                    "price": price,
                    "position": position
                })
            else:
                position = 0

        # Mark to market
        portfolio_value = cash + position * price
        portfolio_values.append(portfolio_value)

    portfolio_series = pd.Series(portfolio_values)
    metrics = calculate_metrics(portfolio_series, initial_capital, trades)
    metrics["portfolio_values"] = portfolio_values
    metrics["trades"] = trades

    return metrics


# ── Metrics Calculator ────────────────────────────────────────────────────────
def calculate_metrics(
    portfolio: pd.Series,
    initial_capital: float,
    trades: list,
    risk_free_rate: float = 0.065,  # Indian 10yr bond ~6.5%
) -> dict:
    """Calculate all performance metrics."""

    returns = portfolio.pct_change().dropna()

    # Total Return
    total_return = (portfolio.iloc[-1] - initial_capital) / initial_capital * 100

    # Annualized Return
    n_days = len(portfolio)
    annual_return = ((portfolio.iloc[-1] / initial_capital) ** (252 / n_days) - 1) * 100

    # Sharpe Ratio
    daily_rf = risk_free_rate / 252
    excess_returns = returns - daily_rf
    sharpe = (excess_returns.mean() / excess_returns.std() * np.sqrt(252)) if excess_returns.std() > 0 else 0

    # Max Drawdown
    rolling_max = portfolio.cummax()
    drawdowns = (portfolio - rolling_max) / rolling_max * 100
    max_drawdown = drawdowns.min()

    # Calmar Ratio
    calmar = (annual_return / abs(max_drawdown)) if max_drawdown != 0 else 0

    # Volatility (annualized)
    volatility = returns.std() * np.sqrt(252) * 100

    # Win Rate
    buy_trades = [t for t in trades if t["type"] == "buy"]
    sell_trades = [t for t in trades if t["type"] == "sell"]
    n_trades = len(buy_trades) + len(sell_trades)

    wins = 0
    if len(buy_trades) >= 1 and len(sell_trades) >= 1:
        # Simple win rate: count profitable round trips
        close_trades = [t for t in trades if t["type"] == "close"]
        open_trades = [t for t in trades if t["type"] in ["buy", "sell"]]
        for i in range(min(len(open_trades), len(close_trades))):
            entry = open_trades[i]["price"]
            exit_ = close_trades[i]["price"]
            direction = 1 if open_trades[i]["type"] == "buy" else -1
            if direction * (exit_ - entry) > 0:
                wins += 1
        win_rate = (wins / len(close_trades) * 100) if close_trades else 50.0
    else:
        win_rate = 50.0

    # Sortino Ratio
    downside_returns = returns[returns < daily_rf]
    sortino = (
        excess_returns.mean() / downside_returns.std() * np.sqrt(252)
        if len(downside_returns) > 0 and downside_returns.std() > 0
        else 0
    )

    # Value at Risk (95%)
    var_95 = float(np.percentile(returns, 5) * 100)

    return {
        "total_return": round(float(total_return), 2),
        "annual_return": round(float(annual_return), 2),
        "sharpe_ratio": round(float(sharpe), 3),
        "max_drawdown": round(float(max_drawdown), 2),
        "calmar_ratio": round(float(calmar), 3),
        "volatility": round(float(volatility), 2),
        "win_rate": round(float(win_rate), 1),
        "n_trades": n_trades,
        "sortino_ratio": round(float(sortino), 3),
        "var_95": round(float(var_95), 2),
        "final_value": round(float(portfolio.iloc[-1]), 2),
        "initial_capital": initial_capital,
    }


# ── Buy & Hold Benchmark ──────────────────────────────────────────────────────
def buy_and_hold(prices: pd.Series, initial_capital: float = 100_000) -> list:
    """Calculate buy and hold portfolio values for benchmark comparison."""
    shares = initial_capital / prices.iloc[0]
    return (prices * shares).tolist()
