# QuantLab - Quantitative Trading Platform

A comprehensive web-based platform for developing, testing, and deploying quantitative trading strategies. QuantLab combines powerful backtesting capabilities with AI-driven strategy generation and an intuitive modern interface.

## 🚀 Features

### Trading Strategies
- **Pairs Trading** - Statistical arbitrage between correlated assets
- **Trend Following** - Moving average crossover strategies
- **Mean Reversion** - RSI and Bollinger Bands based strategies
- **Momentum Investing** - Multi-asset momentum factor strategies
- **Factor Investing** - Multi-factor model combining momentum, value, volatility, and quality

### AI-Powered Strategy Lab
- **Natural Language to Code** - Describe trading strategies in plain English
- **AI Code Generation** - Claude-powered Python code generation
- **Strategy Explanation** - AI explanations of complex trading logic
- **Custom Code Execution** - Safe sandbox for user-provided strategies

### Data & Analytics
- **Real-time Market Data** - Live stock prices via Yahoo Finance
- **Comprehensive Backtesting** - Performance metrics, drawdown analysis, and risk metrics
- **Interactive Charts** - Beautiful visualizations using Recharts
- **Portfolio Analytics** - Risk-adjusted returns and portfolio optimization

### Modern Web Interface
- **React + TypeScript** - Type-safe, responsive frontend
- **Monaco Editor** - VS Code-like code editing experience
- **Real-time Updates** - Live strategy execution and results
- **Strategy Saving** - Save and share your best strategies

## 🏗️ Architecture

### Backend (Python)
- **FastAPI** - Modern, fast web framework for APIs
- **Pandas & NumPy** - Data analysis and numerical computing
- **SciPy** - Scientific computing for statistical analysis
- **Anthropic Claude** - AI-powered strategy generation
- **Yahoo Finance (yfinance)** - Market data provider

### Frontend (TypeScript)
- **React 19** - Modern UI framework
- **Vite** - Fast development and build tool
- **TypeScript** - Type safety and better developer experience
- **Lucide React** - Beautiful icon library
- **Recharts** - Interactive charting library
- **Monaco Editor** - Professional code editor

## 📦 Installation

### Prerequisites
- Python 3.8+
- Node.js 18+
- npm or yarn

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file in the backend directory:
```
ANTHROPIC_API_KEY=your_claude_api_key_here
```

### Frontend Setup
```bash
cd frontend-ts
npm install
```

## 🚀 Running the Application

### Start Backend
```bash
cd backend
uvicorn main:app --reload --port 8000
```

### Start Frontend
```bash
cd frontend-ts
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## 📊 Available Endpoints

### Market Data
- `GET /api/stocks` - List of available stocks
- `GET /api/data/{ticker}` - Historical stock data

### Strategy Backtesting
- `POST /api/backtest/pairs` - Pairs trading strategy
- `POST /api/backtest/trend` - Trend following strategy
- `POST /api/backtest/meanrev` - Mean reversion strategy
- `POST /api/backtest/momentum` - Momentum strategy
- `POST /api/backtest/factor` - Factor investing strategy
- `POST /api/backtest/custom` - Custom user-provided strategies

### AI Features
- `POST /api/ai/strategy` - Generate strategy from natural language
- `POST /api/explain/code` - Explain strategy code in plain English

## 🎯 Usage Examples

### 1. Run a Pairs Trading Strategy
```python
# Request body
{
    "ticker1": "RELIANCE",
    "ticker2": "ONGC",
    "period_days": 365,
    "z_entry": 2.0,
    "z_exit": 0.5,
    "lookback": 60,
    "initial_capital": 100000
}
```

### 2. Generate AI Strategy
```python
# Request body
{
    "description": "Buy when RSI is below 30 and price crosses above 20-day moving average",
    "ticker": "TCS",
    "period_days": 365,
    "initial_capital": 100000
}
```

### 3. Custom Strategy Code
```python
# Strategy code to execute
def generate_signals(prices):
    import numpy as np
    returns = np.diff(prices) / prices[:-1]
    signals = np.zeros(len(prices))
    
    # Simple momentum strategy
    for i in range(20, len(prices)):
        if returns[i-5:i].mean() > 0.01:
            signals[i] = 1  # Buy
        elif returns[i-5:i].mean() < -0.01:
            signals[i] = -1  # Sell
    
    return signals
```

## 🔧 Configuration

### Environment Variables
- `ANTHROPIC_API_KEY` - Required for AI strategy generation
- Default CORS origins: `http://localhost:5173`, `http://localhost:3000`

### Strategy Parameters
Each strategy comes with sensible defaults:
- Default initial capital: ₹100,000
- Default period: 365 days
- Indian stock examples (RELIANCE, TCS, HDFCBANK, etc.)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Yahoo Finance for market data
- Anthropic Claude for AI capabilities
- FastAPI for the robust backend framework
- React and Vite for the modern frontend experience

## 📈 Performance Metrics

The platform provides comprehensive backtesting metrics:
- Total Return
- Sharpe Ratio
- Maximum Drawdown
- Win Rate
- Average Win/Loss
- Number of Trades
- Annualized Returns

Built with ❤️ for quantitative finance enthusiasts and traders.
