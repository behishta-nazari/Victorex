import React, { useEffect, useMemo, useRef, useState } from "react";
import { createChart, CandlestickSeries } from "lightweight-charts";
import Globe3D from "./Globe3D";
import "./styles.css";

const markets = [
  {
    symbol: "YM",
    name: "Dow Jones Futures",
    category: "Indices",
    price: "38,642.00",
    change: "+0.42%",
  },
  {
    symbol: "NQ",
    name: "Nasdaq 100 Futures",
    category: "Indices",
    price: "21,483.50",
    change: "+0.68%",
  },
  {
    symbol: "ES",
    name: "S&P 500 Futures",
    category: "Indices",
    price: "5,954.25",
    change: "+0.31%",
  },
  {
    symbol: "DAX",
    name: "DAX 40",
    category: "Indices",
    price: "19,245.00",
    change: "-0.22%",
  },
  {
    symbol: "EURUSD",
    name: "Euro / US Dollar",
    category: "Forex",
    price: "1.08943",
    change: "+0.15%",
  },
  {
    symbol: "GBPUSD",
    name: "British Pound / US Dollar",
    category: "Forex",
    price: "1.27450",
    change: "-0.12%",
  },
  {
    symbol: "USDJPY",
    name: "US Dollar / Japanese Yen",
    category: "Forex",
    price: "149.820",
    change: "+0.25%",
  },
  {
    symbol: "GC",
    name: "Gold Futures",
    category: "Commodities",
    price: "2,367.85",
    change: "+0.55%",
  },
  {
    symbol: "CL",
    name: "Crude Oil Futures",
    category: "Commodities",
    price: "78.24",
    change: "-0.35%",
  },
  {
    symbol: "SI",
    name: "Silver Futures",
    category: "Commodities",
    price: "29.45",
    change: "+0.18%",
  },
  {
    symbol: "BTCUSD",
    name: "Bitcoin / US Dollar",
    category: "Crypto",
    price: "67,420.00",
    change: "+1.24%",
  },
  {
    symbol: "ETHUSD",
    name: "Ethereum / US Dollar",
    category: "Crypto",
    price: "3,520.00",
    change: "-0.64%",
  },
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    category: "Stocks",
    price: "213.25",
    change: "+0.38%",
  },
  {
    symbol: "TSLA",
    name: "Tesla Inc.",
    category: "Stocks",
    price: "248.50",
    change: "-0.81%",
  },
  {
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    category: "Stocks",
    price: "128.75",
    change: "+1.10%",
  },
];

const categories = [
  "All Markets",
  "Indices",
  "Forex",
  "Commodities",
  "Crypto",
  "Stocks",
];

const timeframes = ["1m", "3m", "5m", "15m", "1h", "4h", "1D"];

function createDemoCandles(symbol, timeframe) {
  const seed = [...symbol].reduce((sum, char) => sum + char.charCodeAt(0), 0);

  const base =
    {
      YM: 38642,
      NQ: 21483,
      ES: 5954,
      DAX: 19245,
      EURUSD: 1.089,
      GBPUSD: 1.274,
      USDJPY: 149.82,
      GC: 2367,
      CL: 78.24,
      SI: 29.45,
      BTCUSD: 67420,
      ETHUSD: 3520,
      AAPL: 213,
      TSLA: 248,
      NVDA: 128,
    }[symbol] || 100;

  const intervalSeconds =
    {
      "1m": 60,
      "3m": 180,
      "5m": 300,
      "15m": 900,
      "1h": 3600,
      "4h": 14400,
      "1D": 86400,
    }[timeframe] || 60;

  let previousClose = base;
  const now = Math.floor(Date.now() / 1000);
  const candles = [];

  for (let i = 100; i >= 0; i--) {
    const time = now - i * intervalSeconds;
    const wave = Math.sin((i + seed) * 0.32) * base * 0.001;
    const noise = Math.sin((i * 7 + seed) * 1.17) * base * 0.0007;

    const open = previousClose;
    const close = Math.max(0.0001, open + wave + noise);
    const high = Math.max(open, close) + Math.abs(noise) * 0.8;
    const low = Math.max(0.0001, Math.min(open, close) - Math.abs(wave) * 0.5);

    candles.push({ time, open, high, low, close });
    previousClose = close;
  }

  return candles;
}

function MarketChart({ symbol, timeframe }) {
  const chartContainer = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);

  const [activeTool, setActiveTool] = useState("cursor");
  const [pendingPoint, setPendingPoint] = useState(null);
  const [drawingsBySymbol, setDrawingsBySymbol] = useState({});
  const [chartVersion, setChartVersion] = useState(0);

  const drawings = drawingsBySymbol[symbol] || [];

  useEffect(() => {
    const container = chartContainer.current;
    if (!container) return;

    const chart = createChart(container, {
      width: container.clientWidth,
      height: 390,
      layout: {
        background: { color: "#101a36" },
        textColor: "#aab8d2",
        fontFamily: "Inter, Arial, sans-serif",
      },
      grid: {
        vertLines: { color: "#202e4b" },
        horzLines: { color: "#202e4b" },
      },
      rightPriceScale: { borderColor: "#293b5d" },
      timeScale: {
        borderColor: "#293b5d",
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        vertLine: {
          color: "#46dfff",
          labelBackgroundColor: "#168bc8",
        },
        horzLine: {
          color: "#46dfff",
          labelBackgroundColor: "#168bc8",
        },
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#18c99a",
      downColor: "#f05278",
      borderUpColor: "#18c99a",
      borderDownColor: "#f05278",
      wickUpColor: "#18c99a",
      wickDownColor: "#f05278",
    });

    candleSeries.setData(createDemoCandles(symbol, timeframe));
    chart.timeScale().fitContent();

    chartRef.current = chart;
    seriesRef.current = candleSeries;

    const refreshOverlay = () => setChartVersion((value) => value + 1);
    chart.timeScale().subscribeVisibleLogicalRangeChange(refreshOverlay);

    const handleResize = () => {
      if (container) {
        chart.applyOptions({ width: container.clientWidth });
        refreshOverlay();
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.timeScale().unsubscribeVisibleLogicalRangeChange(refreshOverlay);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [symbol, timeframe]);

  useEffect(() => {
    setPendingPoint(null);
  }, [symbol, timeframe, activeTool]);

  const chooseTool = (tool) => {
    setActiveTool(tool);
    setPendingPoint(null);
  };

  const handleDrawingClick = (event) => {
    if (activeTool === "cursor") return;

    const chart = chartRef.current;
    const series = seriesRef.current;
    if (!chart || !series) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const plotWidth = chart.timeScale().width();

    if (x < 0 || x > plotWidth || y < 0 || y > bounds.height) return;

    const time = chart.timeScale().coordinateToTime(x);
    const price = series.coordinateToPrice(y);

    if (time === null || price === null) return;

    const point = { time, price };

    if (activeTool === "horizontal") {
      setDrawingsBySymbol((previous) => ({
        ...previous,
        [symbol]: [
          ...(previous[symbol] || []),
          { id: Date.now() + Math.random(), type: "horizontal", point },
        ],
      }));
      return;
    }

    if (!pendingPoint) {
      setPendingPoint(point);
      return;
    }

    setDrawingsBySymbol((previous) => ({
      ...previous,
      [symbol]: [
        ...(previous[symbol] || []),
        {
          id: Date.now() + Math.random(),
          type: activeTool,
          first: pendingPoint,
          second: point,
        },
      ],
    }));
    setPendingPoint(null);
  };

  const getPointCoordinates = (point) => {
    const chart = chartRef.current;
    const series = seriesRef.current;
    if (!chart || !series) return null;

    const x = chart.timeScale().timeToCoordinate(point.time);
    const y = series.priceToCoordinate(point.price);
    if (x === null || y === null) return null;
    return { x, y };
  };

  const plotWidth = chartRef.current?.timeScale().width() || 0;
  const chartHeight = chartContainer.current?.clientHeight || 390;

  return (
    <div className="chart-tools-wrapper">
      <div className="drawing-toolbar">
        <span className="drawing-toolbar-label">DRAWING TOOLS</span>
        <button
          className={
            activeTool === "cursor" ? "drawing-tool active" : "drawing-tool"
          }
          onClick={() => chooseTool("cursor")}
          title="Cursor / Chart Navigation"
        >
          ↖ Cursor
        </button>
        <button
          className={
            activeTool === "trendline" ? "drawing-tool active" : "drawing-tool"
          }
          onClick={() => chooseTool("trendline")}
          title="Click two points on chart to draw a trendline"
        >
          ／ Trendline
        </button>
        <button
          className={
            activeTool === "horizontal" ? "drawing-tool active" : "drawing-tool"
          }
          onClick={() => chooseTool("horizontal")}
          title="Click on chart to add a horizontal level"
        >
          ─ Horizontal
        </button>
        <button
          className={
            activeTool === "rectangle" ? "drawing-tool active" : "drawing-tool"
          }
          onClick={() => chooseTool("rectangle")}
          title="Click two opposite corners to draw a zone"
        >
          ▱ Rectangle
        </button>
        <button
          className="drawing-tool delete-tool"
          onClick={() => {
            setDrawingsBySymbol((previous) => ({
              ...previous,
              [symbol]: (previous[symbol] || []).slice(0, -1),
            }));
            setPendingPoint(null);
          }}
          disabled={drawings.length === 0}
          title="Delete last drawing"
        >
          ✕ Delete
        </button>
        <span className="drawing-hint">
          {activeTool === "cursor"
            ? "Drag to move chart · Scroll to zoom"
            : activeTool === "horizontal"
              ? "Click once on chart to place a level"
              : pendingPoint
                ? "Now click the second point"
                : "Click the first point on chart"}
        </span>
      </div>

      <div className="chart-stage">
        <div ref={chartContainer} className="chart-container" />
        <svg
          className={`drawing-overlay ${activeTool !== "cursor" ? "drawing-mode" : ""}`}
          width={plotWidth}
          height={chartHeight}
          data-version={chartVersion}
          onPointerDown={handleDrawingClick}
          style={{ cursor: activeTool === "cursor" ? "default" : "crosshair" }}
        >
          {drawings.map((drawing) => {
            if (drawing.type === "horizontal") {
              const coords = seriesRef.current?.priceToCoordinate(
                drawing.point.price,
              );
              if (coords === null || coords === undefined) return null;
              return (
                <line
                  key={drawing.id}
                  x1="0"
                  y1={coords}
                  x2={plotWidth}
                  y2={coords}
                  stroke="#f6c85f"
                  strokeWidth="1.8"
                  strokeDasharray="7 5"
                />
              );
            }

            const first = getPointCoordinates(drawing.first);
            const second = getPointCoordinates(drawing.second);
            if (!first || !second) return null;

            if (drawing.type === "trendline") {
              return (
                <line
                  key={drawing.id}
                  x1={first.x}
                  y1={first.y}
                  x2={second.x}
                  y2={second.y}
                  stroke="#45d9ff"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              );
            }

            return (
              <rect
                key={drawing.id}
                x={Math.min(first.x, second.x)}
                y={Math.min(first.y, second.y)}
                width={Math.max(1, Math.abs(second.x - first.x))}
                height={Math.max(1, Math.abs(second.y - first.y))}
                fill="rgba(83, 151, 255, 0.13)"
                stroke="#8c83ff"
                strokeWidth="1.6"
                strokeDasharray="5 4"
              />
            );
          })}

          {pendingPoint &&
            (() => {
              const coords = getPointCoordinates(pendingPoint);
              if (!coords) return null;
              return (
                <circle
                  cx={coords.x}
                  cy={coords.y}
                  r="5"
                  fill="#ffffff"
                  stroke="#45d9ff"
                  strokeWidth="2"
                />
              );
            })()}
        </svg>
      </div>
    </div>
  );
}

function App() {
  const [activeSymbol, setActiveSymbol] = useState("NQ");
  const [timeframe, setTimeframe] = useState("1m");
  const [activeCategory, setActiveCategory] = useState("All Markets");
  const [searchTerm, setSearchTerm] = useState("");

  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem("victoriax-watchlist");
      return saved ? JSON.parse(saved) : ["YM", "NQ"];
    } catch {
      return ["YM", "NQ"];
    }
  });

  const watchlistMarkets = markets.filter((market) =>
    watchlist.includes(market.symbol),
  );

  const watchlistSectionRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("victoriax-watchlist", JSON.stringify(watchlist));
  }, [watchlist]);

  const toggleWatchlist = (symbol) => {
    setWatchlist((previous) =>
      previous.includes(symbol)
        ? previous.filter((item) => item !== symbol)
        : [...previous, symbol],
    );
  };

  const openWatchlist = () => {
    watchlistSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const filteredMarkets = useMemo(() => {
    return markets.filter((market) => {
      const matchesCategory =
        activeCategory === "All Markets" || market.category === activeCategory;

      const query = searchTerm.trim().toLowerCase();

      const matchesSearch =
        market.symbol.toLowerCase().includes(query) ||
        market.name.toLowerCase().includes(query) ||
        market.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm]);

  const selectedMarket =
    markets.find((market) => market.symbol === activeSymbol) || markets[0];

  const changeIsPositive = selectedMarket.change.startsWith("+");

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">V</div>
          <div>
            <h1>VICTORIAX</h1>
            <span>TRADING TERMINAL</span>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>

        <nav className="side-nav">
          <button className="nav-item active">
            ▦ <span>Dashboard</span>
          </button>
          <button className="nav-item">
            ⌕ <span>Market Explorer</span>
          </button>
          <button className="nav-item" onClick={openWatchlist}>
            ◷ <span>Watchlist</span>
          </button>
          <button className="nav-item">
            ▥ <span>Charts</span>
          </button>
          <button className="nav-item">
            ◈ <span>Economic Calendar</span>
          </button>
          <button className="nav-item">
            ▤ <span>Market News</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="side-label">PREFERENCES</div>
          <button className="nav-item">
            ⚙ <span>Settings</span>
          </button>

          <div className="account-card">
            <div className="avatar">V</div>
            <div>
              <strong>VICTORIAX USER</strong>
              <span>Free Workspace</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">WORKSPACE / OVERVIEW</div>
            <h2>Market Dashboard</h2>
          </div>

          <div className="topbar-right">
            <span className="demo-status">
              <i /> DEMO DATA
            </span>
            <button className="icon-button">⌕</button>
            <button className="profile-button">V</button>
          </div>
        </header>

        <section className="welcome-row">
          <div>
            <h2>
              See the Market. <span>Own Your Edge.</span>
            </h2>
            <p>Explore global markets and follow the assets that matter.</p>
          </div>
          <div className="date-label">
            MARKET OVERVIEW <span>●</span>
          </div>
        </section>

        <section className="global-market-hero">
          <div className="global-market-copy">
            <span className="eyebrow">YOUR WINDOW TO THE WORLD</span>
            <h2>
              One World.
              <br />
              <span>Every Market.</span>
            </h2>
            <p>
              Discover global financial markets, explore assets, and follow
              opportunities from one powerful workspace.
            </p>

            <div className="globe-features">
              <div>
                <strong>GLOBAL</strong>
                <span>Market access</span>
              </div>
              <div>
                <strong>15+</strong>
                <span>Demo assets</span>
              </div>
              <div>
                <strong>24/7</strong>
                <span>Explore markets</span>
              </div>
            </div>
          </div>

          <div className="global-market-visual">
            <Globe3D />
            <span className="globe-caption">VICTORIAX GLOBAL MARKET</span>
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-title">MARKETS TRACKED</span>
            <strong>15</strong>
            <small>Across 5 asset classes</small>
          </div>

          <div className="stat-card">
            <span className="stat-title">ACTIVE CATEGORY</span>
            <strong>
              {activeCategory === "All Markets" ? "All" : activeCategory}
            </strong>
            <small>Explorer selection</small>
          </div>

          <div className="stat-card">
            <span className="stat-title">SELECTED SYMBOL</span>
            <strong>{activeSymbol}</strong>
            <small>{selectedMarket.name}</small>
          </div>

          <div className="stat-card">
            <span className="stat-title">MARKET STATUS</span>
            <strong className="status-demo">DEMO</strong>
            <small>Simulated market prices</small>
          </div>
        </section>

        <section className="watchlist-section" ref={watchlistSectionRef}>
          <div className="section-heading">
            <div>
              <span className="eyebrow">YOUR PERSONAL MARKETS</span>
              <h2>My Watchlist</h2>
              <p>Keep your favorite markets close.</p>
            </div>

            <span className="result-count">
              {watchlistMarkets.length} SAVED ASSETS
            </span>
          </div>

          <div className="watchlist-grid">
            {watchlistMarkets.map((market) => (
              <div className="watchlist-card" key={market.symbol}>
                <div className="watchlist-card-top">
                  <div>
                    <span className="watchlist-category">
                      {market.category}
                    </span>
                    <h3>{market.symbol}</h3>
                    <p>{market.name}</p>
                  </div>

                  <button
                    className="watchlist-remove"
                    onClick={() => toggleWatchlist(market.symbol)}
                    title="Remove from Watchlist"
                  >
                    ★
                  </button>
                </div>

                <div className="watchlist-card-bottom">
                  <strong>{market.price}</strong>
                  <span
                    className={
                      market.change.startsWith("+") ? "positive" : "negative"
                    }
                  >
                    {market.change}
                  </span>
                </div>

                <button
                  className="watchlist-chart-button"
                  onClick={() => setActiveSymbol(market.symbol)}
                >
                  View Chart ↗
                </button>
              </div>
            ))}

            {watchlistMarkets.length === 0 && (
              <div className="watchlist-empty">
                <span>☆</span>
                <h3>Your Watchlist is empty</h3>
                <p>
                  Add your favorite markets using the star buttons in Market
                  Explorer.
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="explorer-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">DISCOVER OPPORTUNITIES</span>
              <h2>Market Explorer</h2>
              <p>Search and explore assets across global markets.</p>
            </div>

            <span className="result-count">
              {filteredMarkets.length} ASSETS FOUND
            </span>
          </div>

          <div className="explorer-toolbar">
            <div className="search-box">
              <span>⌕</span>
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search symbol, asset or market..."
              />

              {searchTerm && (
                <button onClick={() => setSearchTerm("")}>×</button>
              )}
            </div>
          </div>

          <div className="category-tabs">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  activeCategory === category
                    ? "category-tab selected"
                    : "category-tab"
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="market-table-wrap">
            <table className="market-table">
              <thead>
                <tr>
                  <th>SYMBOL</th>
                  <th>ASSET NAME</th>
                  <th>CATEGORY</th>
                  <th>DEMO PRICE</th>
                  <th>CHANGE</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredMarkets.map((market) => (
                  <tr
                    key={market.symbol}
                    className={
                      activeSymbol === market.symbol ? "selected-row" : ""
                    }
                  >
                    <td>
                      <strong className="symbol-name">{market.symbol}</strong>
                    </td>

                    <td>{market.name}</td>

                    <td>
                      <span className="category-badge">{market.category}</span>
                    </td>

                    <td className="price-cell">{market.price}</td>

                    <td>
                      <span
                        className={
                          market.change.startsWith("+")
                            ? "positive"
                            : "negative"
                        }
                      >
                        {market.change}
                      </span>
                    </td>

                    <td>
                      <div className="market-actions">
                        <button
                          className={
                            watchlist.includes(market.symbol)
                              ? "watchlist-star saved"
                              : "watchlist-star"
                          }
                          onClick={() => toggleWatchlist(market.symbol)}
                          title={
                            watchlist.includes(market.symbol)
                              ? "Remove from Watchlist"
                              : "Add to Watchlist"
                          }
                        >
                          {watchlist.includes(market.symbol) ? "★" : "☆"}
                        </button>

                        <button
                          className="view-button"
                          onClick={() => setActiveSymbol(market.symbol)}
                        >
                          View Chart ↗
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredMarkets.length === 0 && (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      No markets found. Try another symbol or category.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="chart-section">
          <div className="chart-heading">
            <div>
              <span className="eyebrow">PRICE ACTION</span>
              <h2>
                {selectedMarket.name}{" "}
                <span className="chart-symbol">{activeSymbol}</span>
              </h2>

              <div className="chart-price-line">
                <strong>{selectedMarket.price}</strong>
                <span className={changeIsPositive ? "positive" : "negative"}>
                  {selectedMarket.change}
                </span>
                <span className="demo-tag">DEMO</span>
              </div>
            </div>

            <div className="timeframe-tabs">
              {timeframes.map((item) => (
                <button
                  key={item}
                  className={
                    timeframe === item
                      ? "timeframe active-timeframe"
                      : "timeframe"
                  }
                  onClick={() => setTimeframe(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <MarketChart symbol={activeSymbol} timeframe={timeframe} />

          <div className="chart-footer">
            <span>● Simulated OHLC data</span>
            <span>Chart powered by Lightweight Charts</span>
          </div>
        </section>

        <footer className="footer">
          <span>© 2026 VICTORIAX. All rights reserved.</span>
          <span>SEE THE MARKET. OWN YOUR EDGE.</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
