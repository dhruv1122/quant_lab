import type { LearnContent, StrategyMeta, StrategyId } from '../types'

export const STRATEGY_META: Record<StrategyId, StrategyMeta> = {
  pairs: {
    id: 'pairs',
    name: 'Pairs Trading',
    icon: '⇌',
    accent: '#00ff88',
    complexity: 3,
    desc: 'Trade the spread between two correlated NSE stocks using cointegration and z-scores.',
    firms: ['Citadel', 'DE Shaw', 'Two Sigma'],
  },
  trend: {
    id: 'trend',
    name: 'Trend Following',
    icon: '↗',
    accent: '#3b82f6',
    complexity: 2,
    desc: 'Ride uptrends and avoid downtrends using moving average crossovers on NSE stocks.',
    firms: ['Man AHL', 'Winton', 'Millburn'],
  },
  meanrev: {
    id: 'meanrev',
    name: 'Mean Reversion',
    icon: '⟲',
    accent: '#f59e0b',
    complexity: 2,
    desc: 'Buy oversold and sell overbought stocks using RSI and Bollinger Bands.',
    firms: ['Renaissance', 'Two Sigma', 'Citadel'],
  },
  momentum: {
    id: 'momentum',
    name: 'Momentum',
    icon: '⚡',
    accent: '#8b5cf6',
    complexity: 3,
    desc: 'Buy past winners and short past losers across the Nifty 50 universe monthly.',
    firms: ['AQR', 'Cliff Asness', 'DFA'],
  },
  factor: {
    id: 'factor',
    name: 'Factor Investing',
    icon: '⊞',
    accent: '#ec4899',
    complexity: 4,
    desc: 'Tilt portfolio toward momentum, value, low volatility, and quality factors.',
    firms: ['BlackRock', 'AQR', 'Vanguard'],
  },
}

export const LEARN_CONTENT: Record<StrategyId, LearnContent> = {
  pairs: {
    overview: 'Pairs trading is a market-neutral strategy that exploits the historical relationship between two correlated stocks. When the price spread between them diverges beyond a statistical threshold, you bet on reversion — long the underperformer, short the outperformer.',
    intuition: 'Think of two dogs on leashes held by the same owner. They can wander apart temporarily, but they always come back together. You profit from that wandering and reverting.',
    math: [
      { label: 'Hedge Ratio (OLS)', formula: 'β = Cov(A,B) / Var(B)', desc: 'How much of Stock B to hold against Stock A to make the spread stationary' },
      { label: 'Spread', formula: 'Spread = Price(A) - β × Price(B)', desc: 'The difference between the two prices, adjusted by hedge ratio' },
      { label: 'Z-Score', formula: 'Z = (Spread - μ) / σ', desc: 'How many standard deviations the spread is from its rolling mean' },
      { label: 'Entry Signal', formula: '|Z| > 2.0 → Enter trade', desc: 'Enter when spread is 2+ std devs away from mean' },
      { label: 'Exit Signal', formula: '|Z| < 0.5 → Exit trade', desc: 'Exit when spread reverts close to its mean' },
    ],
    signals: [
      { condition: 'Z > +2', action: 'Short A, Long B', reason: 'A is overpriced relative to B' },
      { condition: 'Z < -2', action: 'Long A, Short B', reason: 'A is underpriced relative to B' },
      { condition: '|Z| < 0.5', action: 'Close position', reason: 'Spread has reverted, take profit' },
    ],
    risks: [
      { title: 'Cointegration breakdown', desc: 'The statistical relationship between two stocks can break permanently due to structural changes — acquisition, business model change, regulation.' },
      { title: 'Slow reversion', desc: 'The spread can take longer to revert than expected, tying up capital and generating losses during the wait.' },
      { title: 'Crowded trade', desc: 'Many quant funds run the same pairs. If everyone exits simultaneously, losses are amplified — this happened in the 2007 Quant Quake.' },
    ],
    examples: [
      { title: 'LTCM 1998', desc: 'Long-Term Capital Management ran massive convergence trades. When Russia defaulted, global correlations broke and LTCM lost $4.6B in weeks.' },
      { title: 'Quant Quake 2007', desc: 'In August 2007, multiple quant funds deleveraged simultaneously causing $30B+ in losses across the industry in days.' },
    ],
    firms: ['Citadel', 'DE Shaw', 'Two Sigma', 'Renaissance Technologies'],
    papers: ['Gatev, Goetzmann & Rouwenhorst (2006) — Pairs Trading: Performance of a Relative Value Arbitrage Rule'],
  },

  trend: {
    overview: 'Trend following exploits the tendency of markets to trend. Assets that have been rising tend to keep rising. You follow the trend using moving average crossovers and hold until the trend reverses.',
    intuition: 'Think of a train. Once moving at full speed, it does not stop immediately. You jump on when it starts moving and ride it until it slows down. The golden cross tells you when to board, the death cross when to exit.',
    math: [
      { label: 'Short MA', formula: 'SMA₂₀ = (P₁ + ... + P₂₀) / 20', desc: 'Fast moving average — reacts quickly to price changes' },
      { label: 'Long MA', formula: 'SMA₂₀₀ = (P₁ + ... + P₂₀₀) / 200', desc: 'Slow moving average — filters out short-term noise' },
      { label: 'Golden Cross', formula: 'SMA₂₀ crosses above SMA₂₀₀ → BUY', desc: 'Short-term momentum stronger than long-term — uptrend confirmed' },
      { label: 'Death Cross', formula: 'SMA₂₀ crosses below SMA₂₀₀ → SELL', desc: 'Short-term weakness — downtrend confirmed' },
    ],
    signals: [
      { condition: 'Golden Cross', action: 'Buy / Go Long', reason: 'Uptrend confirmed by MA crossover' },
      { condition: 'Death Cross', action: 'Sell / Go Short', reason: 'Downtrend confirmed by MA crossover' },
    ],
    risks: [
      { title: 'Whipsawing', desc: 'In sideways markets, MAs generate frequent false signals causing repeated small losses.' },
      { title: 'Lag', desc: 'MAs are lagging — by the time crossover occurs you have already missed part of the move.' },
      { title: 'Only works in trending regimes', desc: 'Fails completely in range-bound, mean-reverting markets.' },
    ],
    examples: [
      { title: 'Turtle Traders 1983', desc: 'Richard Dennis taught random people to trade using a trend-following system. They made $100M+ proving the strategy works for anyone.' },
      { title: 'Man AHL', desc: 'One of the world\'s largest trend-following funds ($160B AUM) built almost entirely on moving average crossovers across hundreds of markets.' },
    ],
    firms: ['Man AHL', 'Winton Group', 'Millburn Ridgefield', 'Campbell & Company'],
    papers: ['Moskowitz, Ooi & Pedersen (2012) — Time Series Momentum'],
  },

  meanrev: {
    overview: 'Mean reversion exploits the tendency of prices to snap back to their average after extreme moves. Markets overreact to news. You buy the overreaction on the downside and sell the excessive optimism on the upside.',
    intuition: 'Imagine a rubber band stretched too far in one direction. The further it stretches, the more violently it snaps back. RSI measures how stretched the rubber band is. Below 30 it is extremely stretched down — time to buy.',
    math: [
      { label: 'RSI', formula: 'RSI = 100 - 100/(1 + AvgGain/AvgLoss)', desc: 'Momentum oscillator from 0 to 100' },
      { label: 'Oversold', formula: 'RSI < 30 → Buy signal', desc: 'Asset has fallen too fast — likely to bounce' },
      { label: 'Overbought', formula: 'RSI > 70 → Sell signal', desc: 'Asset has risen too fast — likely to pull back' },
      { label: 'Bollinger Band', formula: 'Upper/Lower = MA(20) ± 2σ', desc: '95% of prices stay within the bands under normal conditions' },
      { label: 'Combined Signal', formula: 'RSI < 30 AND Price < Lower BB → Strong Buy', desc: 'Both indicators confirm oversold — higher conviction entry' },
    ],
    signals: [
      { condition: 'RSI < 30', action: 'Buy', reason: 'Asset oversold — likely to bounce' },
      { condition: 'RSI > 70', action: 'Sell / Short', reason: 'Asset overbought — likely to pull back' },
      { condition: 'RSI crosses 50', action: 'Exit position', reason: 'Momentum normalized — take profit' },
    ],
    risks: [
      { title: 'Value traps', desc: 'A stock with RSI at 20 might be cheap because it is going bankrupt. Mean reversion fails when fundamentals are broken.' },
      { title: 'Trending markets', desc: 'RSI can stay above 70 for months in a strong uptrend. Shorting into a strong trend is dangerous.' },
      { title: 'Gap risk', desc: 'Overnight news can gap a stock far beyond your stop loss causing much larger losses than expected.' },
    ],
    examples: [
      { title: 'Flash Crash 2010', desc: 'Dow dropped 1000 points in minutes then recovered almost fully. Mean reversion traders who bought the dip made enormous profits.' },
      { title: 'COVID March 2020', desc: 'Markets dropped 35% in 33 days. RSI hit extreme levels. Mean reversion traders who bought made 100%+ returns within a year.' },
    ],
    firms: ['Renaissance Technologies', 'Two Sigma', 'Citadel'],
    papers: ['Jegadeesh (1990) — Evidence of Predictable Behavior of Security Returns'],
  },

  momentum: {
    overview: 'Cross-sectional momentum ranks stocks by their past returns and bets that winners keep winning while losers keep losing. Every month you buy the top 20% and short the bottom 20%. It is one of the most academically documented anomalies in finance.',
    intuition: 'In every school class, top students tend to stay at the top and bottom students tend to stay at the bottom. Stocks work the same way. Winners attract more capital, analyst coverage, and positive sentiment — creating self-reinforcing momentum.',
    math: [
      { label: '12-Month Return', formula: 'R(i) = (P_now - P_12M) / P_12M', desc: 'Past return for each stock, excluding last month to avoid short-term reversal' },
      { label: 'Ranking', formula: 'Sort all stocks by R(i)', desc: 'Rank from lowest to highest return across the universe' },
      { label: 'Long Portfolio', formula: 'Buy top 20%', desc: 'Equal weight among winners' },
      { label: 'Short Portfolio', formula: 'Short bottom 20%', desc: 'Equal weight among losers' },
      { label: 'Rebalance', formula: 'Every 21 trading days (monthly)', desc: 'Re-rank and rebalance the entire portfolio' },
    ],
    signals: [
      { condition: 'Top 20% by 12M return', action: 'Long', reason: 'Past winners tend to keep winning' },
      { condition: 'Bottom 20% by 12M return', action: 'Short', reason: 'Past losers tend to keep losing' },
      { condition: 'Monthly rebalance', action: 'Re-rank and rebalance', reason: 'Update rankings with fresh data' },
    ],
    risks: [
      { title: 'Momentum crashes', desc: 'After market bottoms, losers recover fastest (your shorts rally) and winners lag (your longs stall). You lose on both sides simultaneously.' },
      { title: 'High turnover', desc: 'Monthly rebalancing creates high transaction costs that significantly reduce net returns.' },
      { title: 'Factor crowding', desc: 'Many quant funds run momentum. Simultaneous exits during crises amplify losses dramatically.' },
    ],
    examples: [
      { title: 'Jegadeesh & Titman 1993', desc: 'Original paper showed momentum generates 1% per month alpha over 3-12 month holding periods. Most cited paper in factor investing.' },
      { title: 'AQR Capital', desc: 'Cliff Asness built a $200B+ firm primarily on factor investing including momentum. Proved it works across all asset classes globally.' },
    ],
    firms: ['AQR Capital', 'Cliff Asness', 'DFA', 'BlackRock'],
    papers: ['Jegadeesh & Titman (1993) — Returns to Buying Winners and Selling Losers'],
  },

  factor: {
    overview: 'Factor investing systematically tilts a portfolio toward proven return drivers. Instead of picking stocks, you tilt toward characteristics that predict outperformance: momentum, value, low volatility, and quality.',
    intuition: 'Think of factors as gravity wells in the stock universe. Stocks with certain characteristics — cheap, high momentum, low volatility, profitable — are pulled toward higher returns over time. You build a portfolio that permanently sits in these gravity wells.',
    math: [
      { label: 'Momentum Score', formula: 'mom(i) = 12-month return', desc: 'Higher past return = higher score' },
      { label: 'Value Score', formula: 'val(i) = 1 - Price/52W-High', desc: 'Further from 52-week high = more value' },
      { label: 'Low Vol Score', formula: 'lvol(i) = 1 / σ_annual', desc: 'Lower volatility = higher score' },
      { label: 'Quality Score', formula: 'qual(i) = mean(r) / std(r) × √252', desc: 'More consistent daily returns = higher quality' },
      { label: 'Composite', formula: 'Score = w₁×mom + w₂×val + w₃×lvol + w₄×qual', desc: 'Weighted combination normalized cross-sectionally via z-score' },
      { label: 'Weights', formula: 'w(i) = softmax(Score(i))', desc: 'Higher composite score = larger portfolio allocation' },
    ],
    signals: [
      { condition: 'High composite score', action: 'Overweight', reason: 'Stock scores well across multiple factors' },
      { condition: 'Low composite score', action: 'Underweight', reason: 'Stock scores poorly across multiple factors' },
      { condition: 'Monthly rebalance', action: 'Re-score and reweight', reason: 'Factor exposures change over time' },
    ],
    risks: [
      { title: 'Factor decay', desc: 'Factors that worked historically may stop working as more capital chases them, arbitraging away the premium.' },
      { title: 'Decade-long drawdowns', desc: 'Value factor underperformed the entire decade 2010-2020. You need extreme patience and conviction to hold through this.' },
      { title: 'Factor timing is hard', desc: 'Knowing which factors work in which market regime is nearly impossible. Most hold diversified factor exposure.' },
    ],
    examples: [
      { title: 'Fama-French 1992', desc: 'Eugene Fama and Kenneth French showed market, size (SMB), and value (HML) explain most stock returns. Fama won the Nobel Prize in 2013.' },
      { title: 'Value comeback 2022', desc: 'After a decade of underperformance, value factor had its best year in 2022 as rates rose and growth stocks collapsed.' },
    ],
    firms: ['BlackRock', 'AQR Capital', 'Vanguard', 'DFA'],
    papers: ['Fama & French (1993) — Common Risk Factors in the Returns on Stocks and Bonds'],
  },
}
