from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import traceback
import os
from dotenv import load_dotenv

load_dotenv()

from data.market_data import fetch_stock_data, fetch_multiple_stocks, get_stock_list, df_to_dict
from strategies.pairs_trading import run_pairs_trading
from strategies.trend_following import run_trend_following
from strategies.mean_reversion import run_mean_reversion
from strategies.momentum import run_momentum
from strategies.factor_investing import run_factor_investing

app = FastAPI(title="QuantLab API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Request Models ────────────────────────────────────────────────────────────

class PairsRequest(BaseModel):
    ticker1: str = "RELIANCE"
    ticker2: str = "ONGC"
    period_days: int = 365
    z_entry: float = 2.0
    z_exit: float = 0.5
    lookback: int = 60
    initial_capital: float = 100000

class TrendRequest(BaseModel):
    ticker: str = "TCS"
    period_days: int = 365
    short_window: int = 20
    long_window: int = 200
    initial_capital: float = 100000

class MeanRevRequest(BaseModel):
    ticker: str = "HDFCBANK"
    period_days: int = 365
    rsi_period: int = 14
    oversold: float = 30.0
    overbought: float = 70.0
    bb_window: int = 20
    use_bollinger: bool = True
    initial_capital: float = 100000

class MomentumRequest(BaseModel):
    tickers: list[str] = ["RELIANCE","TCS","HDFCBANK","INFY","ICICIBANK","SBIN","AXISBANK","WIPRO","ONGC","ITC"]
    period_days: int = 730
    lookback: int = 252
    top_pct: float = 0.2
    bottom_pct: float = 0.2
    rebalance_freq: int = 21
    initial_capital: float = 100000

class FactorRequest(BaseModel):
    tickers: list[str] = ["RELIANCE","TCS","HDFCBANK","INFY","ICICIBANK","SBIN","WIPRO","ONGC","ITC","MARUTI"]
    period_days: int = 730
    w_momentum: float = 0.25
    w_value: float = 0.25
    w_volatility: float = 0.25
    w_quality: float = 0.25
    rebalance_freq: int = 21
    initial_capital: float = 100000

class AIStrategyRequest(BaseModel):
    description: str
    ticker: str = "RELIANCE"
    period_days: int = 365
    initial_capital: float = 100000
    strategy_name: Optional[str] = None

# ── Stock Routes ──────────────────────────────────────────────────────────────

@app.get("/api/stocks")
def get_stocks():
    return {"stocks": get_stock_list()}

@app.get("/api/data/{ticker}")
def get_stock_data(ticker: str, period_days: int = 365):
    try:
        df, source = fetch_stock_data(ticker.upper(), period_days)
        return {"ticker": ticker.upper(), "source": source, "data": df_to_dict(df), "count": len(df)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ── Strategy Routes ───────────────────────────────────────────────────────────

@app.post("/api/backtest/pairs")
def backtest_pairs(req: PairsRequest):
    try:
        df1, src1 = fetch_stock_data(req.ticker1, req.period_days)
        df2, src2 = fetch_stock_data(req.ticker2, req.period_days)
        source = "live" if src1 == "live" or src2 == "live" else "synthetic"
        result = run_pairs_trading(df1, df2, req.ticker1, req.ticker2, req.z_entry, req.z_exit, req.lookback, req.initial_capital)
        result["data_source"] = source
        return result
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/backtest/trend")
def backtest_trend(req: TrendRequest):
    try:
        df, source = fetch_stock_data(req.ticker, req.period_days)
        result = run_trend_following(df, req.ticker, req.short_window, req.long_window, req.initial_capital)
        result["data_source"] = source
        return result
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/backtest/meanrev")
def backtest_meanrev(req: MeanRevRequest):
    try:
        df, source = fetch_stock_data(req.ticker, req.period_days)
        result = run_mean_reversion(df, req.ticker, req.rsi_period, req.oversold, req.overbought, req.bb_window, 2.0, req.use_bollinger, req.initial_capital)
        result["data_source"] = source
        return result
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/backtest/momentum")
def backtest_momentum(req: MomentumRequest):
    try:
        stocks_data, source = fetch_multiple_stocks(req.tickers, req.period_days)
        result = run_momentum(stocks_data, req.lookback, req.top_pct, req.bottom_pct, req.rebalance_freq, req.initial_capital)
        result["data_source"] = source
        return result
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/backtest/factor")
def backtest_factor(req: FactorRequest):
    try:
        stocks_data, source = fetch_multiple_stocks(req.tickers, req.period_days)
        result = run_factor_investing(stocks_data, req.w_momentum, req.w_value, req.w_volatility, req.w_quality, req.rebalance_freq, req.initial_capital)
        result["data_source"] = source
        return result
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# ── AI Strategy Lab ───────────────────────────────────────────────────────────

@app.post("/api/ai/strategy")
async def ai_strategy(req: AIStrategyRequest):
    try:
        api_key = os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            raise HTTPException(status_code=400, detail="ANTHROPIC_API_KEY not set in backend .env file")

        import anthropic
        client = anthropic.Anthropic(api_key=api_key)

        df, source = fetch_stock_data(req.ticker, req.period_days)
        prices = df["close"].tolist()
        volumes = df["volume"].tolist()
        dates = df["date"].tolist()

        prompt = f"""You are a quantitative analyst. Convert this trading strategy into Python code.

Strategy: "{req.description}"

Write ONLY a Python function called `generate_signals` that:
- Takes `prices` (list of floats, daily closing prices) as first argument
- Optionally takes `volumes` (list of ints, daily volume) as second argument ONLY if the strategy needs volume
- Returns `signals` (list of same length: 1=long, -1=short, 0=flat)
- Uses only numpy (imported as np) and standard Python
- No external dependencies

If the strategy does not mention volume, use only `prices`.
Return ONLY the function code. No explanation, no markdown, no imports.
Start directly with: def generate_signals(prices):"""

        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1000,
            messages=[{"role": "user", "content": prompt}]
        )

        code = message.content[0].text.strip()
        if "```" in code:
            code = code.split("```")[1]
            if code.startswith("python"):
                code = code[6:]

        import numpy as np
        import pandas as pd
        local_ns = {"np": np}
        exec(code, local_ns)
        generate_signals = local_ns["generate_signals"]
        import inspect
        sig = inspect.signature(generate_signals)
        params = list(sig.parameters.keys())
        if len(params) >= 2:
            raw_signals = generate_signals(prices, volumes)
        else:
            raw_signals = generate_signals(prices)

        signals = pd.Series(raw_signals)
        price_series = pd.Series(prices)

        from engine.backtest import run_backtest
        result = run_backtest(price_series, signals, req.initial_capital)
        result["dates"] = dates
        result["prices"] = prices
        result["signals"] = raw_signals
        result["data_source"] = source
        result["generated_code"] = code
        result["strategy_name"] = req.strategy_name or f"AI: {req.description[:50]}..."

        return result

    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
def root():
    return {"message": "QuantLab API running", "docs": "/docs"}


# ── Custom Code Execution ─────────────────────────────────────────────────────

class CustomCodeRequest(BaseModel):
    code: str
    ticker: str = "RELIANCE"
    period_days: int = 365
    initial_capital: float = 100000
    strategy_name: Optional[str] = None

class ExplainCodeRequest(BaseModel):
    code: str

@app.post("/api/backtest/custom")
async def backtest_custom(req: CustomCodeRequest):
    """Execute user-provided Python signal generation code safely."""
    try:
        df, source = fetch_stock_data(req.ticker, req.period_days)
        prices_list = df["close"].tolist()
        volumes_list = df["volume"].tolist()
        dates = df["date"].tolist()

        import numpy as np
        import pandas as pd

        # Safe execution namespace — numpy + prices + volumes
        safe_ns = {"np": np, "prices": prices_list, "volumes": volumes_list}
        exec(req.code, safe_ns)

        if "generate_signals" not in safe_ns:
            raise HTTPException(status_code=400, detail="Code must define a function called 'generate_signals(prices)'")

        import inspect
        sig = inspect.signature(safe_ns["generate_signals"])
        params = list(sig.parameters.keys())
        if len(params) >= 2:
            raw_signals = safe_ns["generate_signals"](prices_list, volumes_list)
        else:
            raw_signals = safe_ns["generate_signals"](prices_list)

        if len(raw_signals) != len(prices_list):
            raise HTTPException(status_code=400, detail=f"Signal length {len(raw_signals)} must match prices length {len(prices_list)}")

        signals = pd.Series(raw_signals)
        price_series = pd.Series(prices_list)

        from engine.backtest import run_backtest
        result = run_backtest(price_series, signals, req.initial_capital)
        result["dates"] = dates
        result["prices"] = prices_list
        result["signals"] = raw_signals
        result["data_source"] = source
        result["generated_code"] = req.code
        result["strategy_name"] = req.strategy_name or "Custom Strategy"

        return result

    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/explain/code")
async def explain_code(req: ExplainCodeRequest):
    """Use Claude to explain strategy code in plain English."""
    try:
        api_key = os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            raise HTTPException(status_code=400, detail="ANTHROPIC_API_KEY not set in backend .env file")

        import anthropic
        client = anthropic.Anthropic(api_key=api_key)

        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=600,
            messages=[{
                "role": "user",
                "content": f"""Explain this trading strategy code in plain English for someone who understands finance but not programming.

Code:
{req.code}

Give a clear, concise explanation (3-5 sentences max) covering:
1. What conditions trigger a BUY signal
2. What conditions trigger a SELL/SHORT signal  
3. The core logic/intuition behind it

Be direct. No technical jargon. No code references."""
            }]
        )

        return {"explanation": message.content[0].text.strip()}

    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
