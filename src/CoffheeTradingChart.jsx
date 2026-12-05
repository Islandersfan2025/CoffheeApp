
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  createChart,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
  CrosshairMode,
} from "lightweight-charts";

const INTERVALS = ["15m", "1H", "4H", "1D", "1W"];

// Deterministic SAMPLE candles,
// not oracle or exchange prices.
function demoCandles(interval, pair) {
  const seconds = {
    "15m": 900,
    "1H": 3600,
    "4H": 14400,
    "1D": 86400,
    "1W": 604800,
  }[interval];

  const end =
    Math.floor(Date.now() / seconds) * seconds;

  const base = pair.startsWith("eBTC")
    ? 68420.2
    : pair.startsWith("eFRAP")
      ? 96.20
      : 3842.65;

  let close = base;

  return Array.from({ length: 260 }, (_, i) => {
    const index = 259 - i;
    const open = close;

    const delta =
      Math.sin(i * 0.67) * 14 +
      Math.cos(i * 0.19) * 9 +
      Math.sin(i * 0.08) * 5;

    close = Math.max(100, open + delta);

    return {
      time: end - index * seconds,
      open: +open.toFixed(2),
      high: +(
        Math.max(open, close) +
        5 +
        Math.abs(Math.sin(i * 0.9) * 8)
      ).toFixed(2),
      low: +(
        Math.min(open, close) -
        5 -
        Math.abs(Math.cos(i * 0.7) * 8)
      ).toFixed(2),
      close: +close.toFixed(2),
      volume: Math.round(
        40 +
        Math.abs(Math.sin(i * 0.41) * 130) +
        (i % 13)
      ),
    };
  });
}

export default function CoffheeTradingChart({
  pair = "eETH / eUSD",
}) {
  const hostRef = useRef(null);

  const [interval, setInterval] =
    useState("1H");

  const [showVolume, setShowVolume] =
    useState(true);

  const [crosshairData, setCrosshairData] =
    useState(null);

  const [indicators, setIndicators] =
    useState({
      ema: true,
      bands: true,
      rsi: true,
      macd: true,
    });

  const toggle = (key) =>
    setIndicators((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));

  const candles = useMemo(
    () => demoCandles(interval, pair),
    [interval, pair]
  );

  const latest =
    crosshairData ||
    candles[candles.length - 1];

  const computed = useMemo(() => {
    const closes =
      candles.map((candle) => candle.close);

    const ema = (period) => {
      let previous = closes[0];
      const alpha = 2 / (period + 1);

      return closes.map((value, index) => {
        previous = index
          ? value * alpha +
            previous * (1 - alpha)
          : value;

        return previous;
      });
    };

    const ema9 = ema(9);
    const ema21 = ema(21);
    const ema50 = ema(50);
    const ema12 = ema(12);
    const ema26 = ema(26);

    const macd = ema12.map(
      (value, index) =>
        value - ema26[index]
    );

    let signalPrevious = macd[0];

    const signal = macd.map(
      (value, index) => {
        signalPrevious = index
          ? value * 0.2 +
            signalPrevious * 0.8
          : value;

        return signalPrevious;
      }
    );

    const bands = closes.map(
      (value, index) => {
        const window = closes.slice(
          Math.max(0, index - 19),
          index + 1
        );

        const average =
          window.reduce(
            (a, b) => a + b,
            0
          ) / window.length;

        const deviation = Math.sqrt(
          window.reduce(
            (sum, price) =>
              sum + (price - average) ** 2,
            0
          ) / window.length
        );

        return {
          mid: average,
          upper: average + deviation * 2,
          lower: average - deviation * 2,
        };
      }
    );

    const rsi = closes.map(
      (_, index) => {
        if (index < 14) return 50;

        let up = 0;
        let down = 0;

        for (
          let j = index - 13;
          j <= index;
          j++
        ) {
          const difference =
            closes[j] - closes[j - 1];

          up += Math.max(0, difference);
          down += Math.max(0, -difference);
        }

        return down === 0
          ? 100
          : 100 - 100 / (1 + up / down);
      }
    );

    return {
      ema9,
      ema21,
      ema50,
      bands,
      rsi,
      macd,
      signal,
    };
  }, [candles]);

  useEffect(() => {
    if (!hostRef.current) {
      return undefined;
    }

    const chart = createChart(
      hostRef.current,
      {
        width:
          hostRef.current.clientWidth,
        height:
          hostRef.current.clientHeight,

        layout: {
          background: {
            color: "#080808",
          },
          textColor: "#8d8d8d",
          fontFamily:
            "Inter, Arial, sans-serif",
          fontSize: 11,
        },

        grid: {
          vertLines: {
            color: "#1c1c1c",
          },
          horzLines: {
            color: "#1c1c1c",
          },
        },

        rightPriceScale: {
          borderColor: "#292929",
          scaleMargins: {
            top: 0.08,
            bottom: showVolume
              ? 0.24
              : 0.07,
          },
        },

        timeScale: {
          borderColor: "#292929",
          timeVisible: true,
          secondsVisible: false,
          rightOffset: 8,
          barSpacing: 5,
        },

        crosshair: {
          mode: CrosshairMode.Normal,
          vertLine: {
            color: "#555",
            labelBackgroundColor:
              "#333",
          },
          horzLine: {
            color: "#555",
            labelBackgroundColor:
              "#333",
          },
        },

        localization: {
          priceFormatter: (number) =>
            number.toLocaleString(
              "en-US",
              {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }
            ),
        },
      }
    );

    const price = chart.addSeries(
      CandlestickSeries,
      {
        upColor: "#a3e635",
        downColor: "#ef4444",
        wickUpColor: "#a3e635",
        wickDownColor: "#ef4444",
        borderUpColor: "#a3e635",
        borderDownColor: "#ef4444",
        priceLineVisible: true,
        lastValueVisible: true,
      }
    );

    price.setData(
      candles.map(
        ({
          time,
          open,
          high,
          low,
          close,
        }) => ({
          time,
          open,
          high,
          low,
          close,
        })
      )
    );

    const line = (
      values,
      color,
      width = 1.4,
      scale = "right"
    ) => {
      const series = chart.addSeries(
        LineSeries,
        {
          color,
          lineWidth: width,
          priceLineVisible: false,
          lastValueVisible: false,
          crosshairMarkerVisible: false,
          priceScaleId: scale,
        }
      );

      series.setData(
        values.map((value, index) => ({
          time: candles[index].time,
          value,
        }))
      );

      return series;
    };

    if (indicators.ema) {
      line(
        computed.ema9,
        "#a3e635",
        2
      );

      line(
        computed.ema21,
        "#d6d6d6",
        2
      );

      line(
        computed.ema50,
        "#777777",
        1
      );
    }

    if (indicators.bands) {
      line(
        computed.bands.map(
          (value) => value.upper
        ),
        "rgba(161,161,161,0.60)"
      );

      line(
        computed.bands.map(
          (value) => value.lower
        ),
        "rgba(161,161,161,0.60)"
      );
    }

    if (indicators.rsi) {
      const rsi = line(
        computed.rsi,
        "#b3dc73",
        2,
        "rsi"
      );

      rsi.priceScale().applyOptions({
        scaleMargins: {
          top: 0.79,
          bottom: 0.10,
        },
        visible: false,
      });
    }

    if (indicators.macd) {
      const macd = chart.addSeries(
        HistogramSeries,
        {
          priceScaleId: "macd",
          priceLineVisible: false,
          lastValueVisible: false,
        }
      );

      macd
        .priceScale()
        .applyOptions({
          scaleMargins: {
            top: 0.90,
            bottom: 0,
          },
          visible: false,
        });

      macd.setData(
        computed.macd.map(
          (value, index) => ({
            time: candles[index].time,
            value:
              value -
              computed.signal[index],
            color:
              value >=
              computed.signal[index]
                ? "rgba(163,230,53,.55)"
                : "rgba(239,68,68,.5)",
          })
        )
      );
    }

    if (showVolume) {
      const volume = chart.addSeries(
        HistogramSeries,
        {
          priceFormat: {
            type: "volume",
          },
          priceScaleId: "volume",
          lastValueVisible: false,
          priceLineVisible: false,
        }
      );

      volume
        .priceScale()
        .applyOptions({
          scaleMargins: {
            top: 0.72,
            bottom: 0.22,
          },
        });

      volume.setData(
        candles.map((candle) => ({
          time: candle.time,
          value: candle.volume,
          color:
            candle.close >= candle.open
              ? "rgba(163,230,53,.32)"
              : "rgba(239,68,68,.32)",
        }))
      );
    }

    chart.subscribeCrosshairMove(
      (parameter) => {
        if (!parameter.time) {
          setCrosshairData(null);
          return;
        }

        const match = candles.find(
          (candle) =>
            candle.time === parameter.time
        );

        if (match) {
          setCrosshairData(match);
        }
      }
    );

    chart.timeScale().fitContent();

    const observer =
      new ResizeObserver(() => {
        if (hostRef.current) {
          chart.applyOptions({
            width:
              hostRef.current.clientWidth,
            height:
              hostRef.current.clientHeight,
          });
        }
      });

    observer.observe(hostRef.current);

    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [
    candles,
    showVolume,
    indicators,
    computed,
  ]);

  return (
    <div className="coffhee-tv">
      <div className="coffhee-tv-toolbar">
        <span className="coffhee-tv-symbol">
          {pair}
        </span>

        <div
          className="coffhee-tv-periods"
          aria-label="Chart timeframe"
        >
          {INTERVALS.map((period) => (
            <button
              key={period}
              type="button"
              className={
                period === interval
                  ? "selected"
                  : ""
              }
              onClick={() =>
                setInterval(period)
              }
            >
              {period}
            </button>
          ))}
        </div>

        <span className="coffhee-tv-divider" />

        <span className="coffhee-tv-type">
          ▥ Candles
        </span>

        {[
          ["ema", "EMA 9/21/50"],
          ["bands", "BB 20"],
          ["rsi", "RSI 14"],
          ["macd", "MACD"],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={
              indicators[key]
                ? "coffhee-tv-toggle selected"
                : "coffhee-tv-toggle"
            }
            onClick={() => toggle(key)}
          >
            {label}
          </button>
        ))}

        <button
          type="button"
          className={
            showVolume
              ? "coffhee-tv-toggle selected"
              : "coffhee-tv-toggle"
          }
          onClick={() =>
            setShowVolume(
              (previous) => !previous
            )
          }
        >
          Volume
        </button>

        <span className="coffhee-tv-demo">
          DEMO OHLCV
        </span>
      </div>

      <div className="coffhee-tv-ohlc">
        <strong>{pair}</strong>

        <span>
          O{" "}
          <b>
            {latest.open.toFixed(2)}
          </b>
        </span>

        <span>
          H{" "}
          <b>
            {latest.high.toFixed(2)}
          </b>
        </span>

        <span>
          L{" "}
          <b>
            {latest.low.toFixed(2)}
          </b>
        </span>

        <span>
          C{" "}
          <b
            className={
              latest.close >= latest.open
                ? "positive"
                : "negative"
            }
          >
            {latest.close.toFixed(2)}
          </b>
        </span>

        <span
          style={{
            color: "#a3e635",
          }}
        >
          EMA9{" "}
          {computed.ema9
            .at(-1)
            .toFixed(2)}
        </span>

        <span
          style={{
            color: "#d6d6d6",
          }}
        >
          EMA21{" "}
          {computed.ema21
            .at(-1)
            .toFixed(2)}
        </span>

        <span
          style={{
            color: "#b3dc73",
          }}
        >
          RSI{" "}
          {computed.rsi
            .at(-1)
            .toFixed(1)}
        </span>

        <span className="coffhee-tv-provider">
          COFFHEE · DEMO OHLCV
        </span>
      </div>

      <div className="coffhee-tv-chart-shell">
        <div
          className="coffhee-tv-drawing-rail"
          aria-label="Chart drawing toolbar, visual preview only"
        >
          <span title="Crosshair">
            ⌖
          </span>
          <span title="Trend line">
            ╱
          </span>
          <span title="Horizontal line">
            ━
          </span>
          <span title="Measure">
            ↔
          </span>
          <span title="Text">
            T
          </span>
          <span title="Zoom">
            ⌕
          </span>
        </div>

        <div
          className="coffhee-tv-canvas"
          ref={hostRef}
          aria-label="Interactive TradingView-style candlestick chart using illustrative data"
        />
      </div>

      <div className="coffhee-tv-bottom">
        <span>
          Chart · {interval} ·{" "}
          {candles.length} bars ·
          Volume{" "}
          {showVolume ? "on" : "off"}
        </span>

        <span>
          TradingView Lightweight Charts · Sample data
        </span>
      </div>
    </div>
  );
}
