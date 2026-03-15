import type { StrategyId } from '../types'

export const STRATEGY_CODES: Record<StrategyId, string> = {
  pairs: `def generate_signals(prices):
    """
    Pairs Trading — Z-Score Mean Reversion
    
    This strategy assumes two correlated stocks
    will revert to their historical spread.
    Enter when spread deviates > 2 std deviations.
    Exit when spread reverts to mean.
    """
    import numpy as np
    
    n = len(prices)
    signals = [0] * n
    lookback = 60
    z_entry = 2.0
    z_exit = 0.5
    position = 0
    
    for i in range(lookback, n):
        window = prices[i - lookback:i]
        mean = np.mean(window)
        std = np.std(window)
        
        if std == 0:
            continue
            
        zscore = (prices[i] - mean) / std
        
        if position == 0:
            if zscore > z_entry:
                signals[i] = -1   # spread too high → short
                position = -1
            elif zscore < -z_entry:
                signals[i] = 1    # spread too low → long
                position = 1
        elif position == 1:
            if abs(zscore) < z_exit:
                signals[i] = 0
                position = 0
            else:
                signals[i] = 1
        elif position == -1:
            if abs(zscore) < z_exit:
                signals[i] = 0
                position = 0
            else:
                signals[i] = -1
    
    return signals`,

  trend: `def generate_signals(prices):
    """
    Trend Following — Moving Average Crossover
    
    Uses a fast MA (20-day) and slow MA (200-day).
    Golden Cross: fast crosses above slow → BUY
    Death Cross:  fast crosses below slow → SELL
    Hold position until the next crossover.
    """
    import numpy as np
    
    n = len(prices)
    signals = [0] * n
    short_window = 20
    long_window = 200
    position = 0
    
    for i in range(long_window, n):
        short_ma = np.mean(prices[i - short_window:i])
        long_ma  = np.mean(prices[i - long_window:i])
        prev_short = np.mean(prices[i - short_window - 1:i - 1])
        prev_long  = np.mean(prices[i - long_window - 1:i - 1])
        
        # Golden Cross — uptrend confirmed
        if prev_short <= prev_long and short_ma > long_ma:
            signals[i] = 1
            position = 1
        # Death Cross — downtrend confirmed
        elif prev_short >= prev_long and short_ma < long_ma:
            signals[i] = -1
            position = -1
        else:
            signals[i] = position  # hold
    
    return signals`,

  meanrev: `def generate_signals(prices):
    """
    Mean Reversion — RSI + Bollinger Bands
    
    RSI measures momentum (0-100 scale).
    Bollinger Bands show price extremes.
    Buy when RSI < 30 AND price < lower band (oversold).
    Sell when RSI > 70 AND price > upper band (overbought).
    Exit when RSI crosses back to 50.
    """
    import numpy as np
    
    n = len(prices)
    signals = [0] * n
    rsi_period = 14
    bb_window = 20
    oversold = 30
    overbought = 70
    position = 0
    
    for i in range(max(rsi_period, bb_window) + 1, n):
        # RSI calculation
        changes = [prices[j] - prices[j-1] for j in range(i - rsi_period, i)]
        gains = [c for c in changes if c > 0]
        losses = [-c for c in changes if c < 0]
        avg_gain = np.mean(gains) if gains else 0
        avg_loss = np.mean(losses) if losses else 1e-10
        rs = avg_gain / avg_loss
        rsi = 100 - (100 / (1 + rs))
        
        # Bollinger Bands
        window = prices[i - bb_window:i]
        mean = np.mean(window)
        std = np.std(window)
        upper = mean + 2 * std
        lower = mean - 2 * std
        
        buy_signal  = rsi < oversold  and prices[i] < lower
        sell_signal = rsi > overbought and prices[i] > upper
        
        if position == 0:
            if buy_signal:
                signals[i] = 1
                position = 1
            elif sell_signal:
                signals[i] = -1
                position = -1
        elif position == 1:
            if rsi > 50 or sell_signal:
                signals[i] = 0
                position = 0
            else:
                signals[i] = 1
        elif position == -1:
            if rsi < 50 or buy_signal:
                signals[i] = 0
                position = 0
            else:
                signals[i] = -1
    
    return signals`,

  momentum: `def generate_signals(prices):
    """
    Momentum — 12-Month Return Ranking
    
    Ranks the stock by its past 12-month return.
    If the stock is in the top performing bucket → Long.
    If it has been falling for 12 months → Flat/Short.
    Recheck every 21 trading days (monthly).
    
    Note: This is a simplified single-stock version.
    Full momentum ranks across a universe of stocks.
    """
    import numpy as np
    
    n = len(prices)
    signals = [0] * n
    lookback = 252       # 12 months of trading days
    rebalance = 21       # monthly
    threshold = 0.05     # need at least 5% gain to go long
    position = 0
    
    for i in range(lookback, n):
        if (i - lookback) % rebalance != 0:
            signals[i] = position  # hold between rebalances
            continue
        
        # 12-month return (skip last month to avoid reversal)
        past_return = (prices[i - 21] - prices[i - lookback]) / prices[i - lookback]
        
        if past_return > threshold:
            signals[i] = 1    # winner → long
            position = 1
        elif past_return < -threshold:
            signals[i] = -1   # loser → short
            position = -1
        else:
            signals[i] = 0    # neutral
            position = 0
    
    return signals`,

  factor: `def generate_signals(prices):
    """
    Factor Investing — Multi-Factor Score
    
    Combines 3 factors into a composite score:
    1. Momentum: 12-month past return
    2. Low Volatility: inverse of realized vol
    3. Trend: price vs 200-day MA
    
    Long when composite score is positive.
    Flat when score is negative.
    Rebalance monthly.
    """
    import numpy as np
    
    n = len(prices)
    signals = [0] * n
    lookback = 252
    rebalance = 21
    position = 0
    
    for i in range(lookback, n):
        if (i - lookback) % rebalance != 0:
            signals[i] = position
            continue
        
        # Factor 1: Momentum (12M return)
        momentum = (prices[i] - prices[i - lookback]) / prices[i - lookback]
        
        # Factor 2: Low Volatility (inverse of 60-day vol)
        recent = prices[i - 60:i]
        rets = [recent[j] / recent[j-1] - 1 for j in range(1, len(recent))]
        vol = np.std(rets) * np.sqrt(252)
        low_vol_score = 1 / (vol + 0.01)
        
        # Factor 3: Trend (price vs 200-day MA)
        ma200 = np.mean(prices[i - lookback:i])
        trend = (prices[i] - ma200) / ma200
        
        # Normalize and combine (equal weight)
        composite = (
            np.sign(momentum) * 0.4 +
            np.sign(low_vol_score - 5) * 0.2 +
            np.sign(trend) * 0.4
        )
        
        if composite > 0:
            signals[i] = 1
            position = 1
        else:
            signals[i] = 0
            position = 0
    
    return signals`,
}
