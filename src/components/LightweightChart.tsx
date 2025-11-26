'use client';

import {
  createChart,
  IChartApi,
  CandlestickData,
  HistogramData,
  UTCTimestamp,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
} from 'lightweight-charts';
import React, { useRef, useLayoutEffect } from 'react';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------
interface OHLCV {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface ChartProps {
  data: OHLCV[];
  width?: number;
  height?: number;
  colors?: {
    backgroundColor?: string;
    textColor?: string;
    upColor?: string;
    downColor?: string;
    volumeUpColor?: string;
    volumeDownColor?: string;
    macdColor?: string;
    signalColor?: string;
    histogramUpColor?: string;
    histogramDownColor?: string;
    rsiColor?: string;
    ema20Color?: string;
    ema50Color?: string;
    bollingerColor?: string;
  };
}

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------
const defaultColors = {
  backgroundColor: 'white',
  textColor: '#000',
  upColor: '#26a69a',
  downColor: '#ef5350',
  volumeUpColor: 'rgba(38, 166, 154, 0.5)',
  volumeDownColor: 'rgba(239, 83, 80, 0.5)',
  macdColor: '#2962FF',
  signalColor: '#FF6D00',
  histogramUpColor: 'rgba(38, 166, 154, 0.6)',
  histogramDownColor: 'rgba(239, 83, 80, 0.6)',
  rsiColor: '#9C27B0',
  ema20Color: '#FF9800',
  ema50Color: '#4CAF50',
  bollingerColor: '#E91E63',
};

// -----------------------------------------------------------------------------
// Indicator Calculations (Pure Functions)
// -----------------------------------------------------------------------------
const calculateEMA = (data: number[], period: number): number[] => {
  const ema: number[] = [];
  const k = 2 / (period + 1);
  let sma = data.slice(0, period).reduce((a, b) => a + b, 0) / period;
  ema[period - 1] = sma;

  for (let i = period; i < data.length; i++) {
    sma = data[i] * k + sma * (1 - k);
    ema[i] = sma;
  }
  return ema;
};

const calculateBollingerBands = (closes: number[], period = 20, stdDev = 2) => {
  const middle: number[] = [];
  const upper: number[] = [];
  const lower: number[] = [];

  for (let i = period - 1; i < closes.length; i++) {
    const slice = closes.slice(i - period + 1, i + 1);
    const sma = slice.reduce((a, b) => a + b, 0) / period;
    const variance = slice.reduce((sum, price) => sum + Math.pow(price - sma, 2), 0) / period;
    const deviation = Math.sqrt(variance);

    middle[i] = sma;
    upper[i] = sma + stdDev * deviation;
    lower[i] = sma - stdDev * deviation;
  }

  return { middle, upper, lower };
};

// -----------------------------------------------------------------------------
// Main Component
// -----------------------------------------------------------------------------
export const LightweightChart = ({
  data,
  width = 800,
  height = 600,
  colors = {},
}: ChartProps) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  const theme = React.useMemo(() => ({ ...defaultColors, ...colors }), [colors]);

  useLayoutEffect(() => {
    if (!chartContainerRef.current || data.length === 0) return;

    const chart = createChart(chartContainerRef.current, {
      width,
      height,
      layout: {
        background: { color: theme.backgroundColor },
        textColor: theme.textColor,
      },
      grid: {
        vertLines: { color: 'rgba(197, 203, 206, 0.5)' },
        horzLines: { color: 'rgba(197, 203, 206, 0.5)' },
      },
      crosshair: {
        mode: 1, // Magnet mode
      },
      rightPriceScale: {
        borderColor: 'rgba(197, 203, 206, 0.8)',
      },
      timeScale: {
        borderColor: 'rgba(197, 203, 206, 0.8)',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    chartRef.current = chart;

    // === Main Price Chart ===
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: theme.upColor,
      downColor: theme.downColor,
      borderVisible: false,
      wickUpColor: theme.upColor,
      wickDownColor: theme.downColor,
    });

    const formattedCandles: CandlestickData[] = data
      .filter(d => d?.date)
      .map((d) => ({
        time: (d.date.getTime() / 1000) as UTCTimestamp,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
      }));
    candleSeries.setData(formattedCandles);

    // === Volume ===
    const volumeSeries = chart.addSeries(HistogramSeries, {
      color: theme.volumeUpColor,
      priceFormat: { type: 'volume' },
      priceScaleId: '',
    });
    const volumeData: HistogramData[] = data
      .filter(d => d?.date)
      .map((d) => ({
        time: (d.date.getTime() / 1000) as UTCTimestamp,
        value: d.volume,
        color: d.close >= d.open ? theme.volumeUpColor : theme.volumeDownColor,
      }));
    volumeSeries.setData(volumeData);

    // === EMA 20 & 50 ===
    const ema20 = calculateEMA(data.map((d) => d.close), 20);
    const ema50 = calculateEMA(data.map((d) => d.close), 50);

    const ema20Series = chart.addSeries(LineSeries, { color: theme.ema20Color, lineWidth: 2 });
    const ema20Data = ema20
      .map((val, i) => {
        const dataPoint = data[i];
        if (!dataPoint?.date) return null;
        return {
          time: (dataPoint.date.getTime() / 1000) as UTCTimestamp,
          value: val ?? 0,
        };
      })
      .filter((d): d is NonNullable<typeof d> => d !== null && d.value > 0);
    ema20Series.setData(ema20Data);

    const ema50Series = chart.addSeries(LineSeries, { color: theme.ema50Color, lineWidth: 2 });
    const ema50Data = ema50
      .map((val, i) => {
        const dataPoint = data[i];
        if (!dataPoint?.date) return null;
        return {
          time: (dataPoint.date.getTime() / 1000) as UTCTimestamp,
          value: val ?? 0,
        };
      })
      .filter((d): d is NonNullable<typeof d> => d !== null && d.value > 0);
    ema50Series.setData(ema50Data);

    // === Bollinger Bands ===
    const { upper, lower } = calculateBollingerBands(data.map((d) => d.close));
    const bollingerUpper = chart.addSeries(LineSeries, { color: theme.bollingerColor, lineWidth: 1 });
    const bollingerLower = chart.addSeries(LineSeries, { color: theme.bollingerColor, lineWidth: 1 });

    const upperData = upper
      .map((val, i) => {
        const dataPoint = data[i];
        if (!dataPoint?.date) return null;
        return {
          time: (dataPoint.date.getTime() / 1000) as UTCTimestamp,
          value: val ?? 0,
        };
      })
      .filter((d): d is NonNullable<typeof d> => d !== null && d.value > 0);
    const lowerData = lower
      .map((val, i) => {
        const dataPoint = data[i];
        if (!dataPoint?.date) return null;
        return {
          time: (dataPoint.date.getTime() / 1000) as UTCTimestamp,
          value: val ?? 0,
        };
      })
      .filter((d): d is NonNullable<typeof d> => d !== null && d.value > 0);

    bollingerUpper.setData(upperData);
    bollingerLower.setData(lowerData);

    // === MACD & RSI (simplified - removing panes for compatibility) ===
    // Note: Multi-pane charts require different setup, keeping basic chart for now

    // === Auto-resize ===
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    resizeObserverRef.current = new ResizeObserver(handleResize);
    resizeObserverRef.current.observe(chartContainerRef.current);

    return () => {
      resizeObserverRef.current?.disconnect();
      chart.remove();
    };
  }, [data, width, height, theme]);

  return (
    <div
      ref={chartContainerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        overflow: 'hidden',
        minHeight: '400px'
      }}
    />
  );
};