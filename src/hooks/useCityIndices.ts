import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CityIndex,
  CityIndexHistoryPoint,
  CityNewsEvent,
  mockCityIndexHistory,
  mockCityIndices,
  mockCityNews,
} from '@/lib/cityIndices';

export type CityIndexSortKey = 'name' | 'price' | 'change' | 'volume' | 'marketCap';
export type CityIndexFilterSentiment = 'all' | 'bullish' | 'neutral' | 'bearish';
export type CityIndexLiveMode = 'mock' | 'websocket' | 'polling';

export interface UseCityIndicesOptions {
  search?: string;
  sentiment?: CityIndexFilterSentiment;
  minProperties?: number;
  sortBy?: CityIndexSortKey;
  sortDirection?: 'asc' | 'desc';
  liveMode?: CityIndexLiveMode;
  websocketUrl?: string;
  pollingFetcher?: () => Promise<CityIndex[]>;
  pollingInterval?: number;
}

const getDirectionFromSentiment = (sentiment: CityIndex['economicIndicators']['sentiment']) => {
  if (sentiment === 'bullish') return 1;
  if (sentiment === 'bearish') return -1;
  return 0;
};

const applyRealtimeDrift = (index: CityIndex): CityIndex => {
  const volatility = 0.0025 + Math.random() * 0.0025;
  const direction = getDirectionFromSentiment(index.economicIndicators.sentiment);
  const shock = (Math.random() - 0.5) * volatility;
  const value = Math.max(index.currentPrice * (1 + shock + direction * 0.0008), index.currentPrice * 0.97);
  const priceChange24h = Number((index.priceChange24h + shock * 100).toFixed(2));

  return {
    ...index,
    currentPrice: Number(value.toFixed(2)),
    priceChange24h,
    volume24h: Math.round(index.volume24h * (1 + shock)),
    updatedAt: new Date().toISOString(),
  };
};

export const useCityIndices = (options: UseCityIndicesOptions = {}) => {
  const {
    search = '',
    sentiment = 'all',
    minProperties = 0,
    sortBy = 'price',
    sortDirection = 'desc',
    liveMode = 'mock',
    websocketUrl,
    pollingFetcher,
    pollingInterval = 10000,
  } = options;

  const [indices, setIndices] = useState<CityIndex[]>(() => mockCityIndices);
  const [isLive, setIsLive] = useState(false);
  const pollingFetcherRef = useRef(pollingFetcher);

  useEffect(() => {
    pollingFetcherRef.current = pollingFetcher;
  }, [pollingFetcher]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    let socket: WebSocket | null = null;
    let active = true;

    const startMockTicker = () => {
      interval = setInterval(() => {
        setIndices((prev) => prev.map((index) => applyRealtimeDrift(index)));
      }, 5000);
    };

    const startPolling = () => {
      const runFetch = async () => {
        try {
          const fetcher = pollingFetcherRef.current;
          if (!fetcher) return;
          const fresh = await fetcher();
          if (active && Array.isArray(fresh) && fresh.length) {
            setIndices(fresh);
          }
        } catch (error) {
          console.warn('[useCityIndices] polling fetch failed', error);
        }
      };
      runFetch();
      interval = setInterval(runFetch, pollingInterval);
    };

    const startWebsocket = () => {
      if (!websocketUrl || typeof globalThis.window === 'undefined') {
        startMockTicker();
        return;
      }
      socket = new globalThis.window.WebSocket(websocketUrl);
      socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          if (Array.isArray(parsed)) {
            setIndices(parsed);
          } else if (parsed && Array.isArray(parsed.indices)) {
            setIndices(parsed.indices);
          }
        } catch (error) {
          console.warn('[useCityIndices] websocket payload parsing failed', error);
        }
      };
      socket.onerror = (error) => {
        console.warn('[useCityIndices] websocket error', error);
      };
      socket.onclose = () => {
        if (active) {
          startMockTicker();
        }
      };
    };

    if (liveMode === 'websocket') {
      startWebsocket();
    } else if (liveMode === 'polling') {
      startPolling();
    } else {
      startMockTicker();
    }

    setIsLive(true);

    return () => {
      active = false;
      setIsLive(false);
      if (interval) clearInterval(interval);
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [liveMode, pollingInterval, websocketUrl]);

  const filtered = useMemo(() => {
    const searchLower = search.toLowerCase();
    return indices
      .filter((index) =>
        index.city.toLowerCase().includes(searchLower) ||
        index.name.toLowerCase().includes(searchLower)
      )
      .filter((index) => sentiment === 'all' || index.economicIndicators.sentiment === sentiment)
      .filter((index) => index.propertyCount >= minProperties);
  }, [indices, sentiment, minProperties, search]);

  const sorted = useMemo(() => {
    const compare = (a: CityIndex, b: CityIndex) => {
      const directionMultiplier = sortDirection === 'asc' ? 1 : -1;
      switch (sortBy) {
        case 'name':
          return directionMultiplier * a.city.localeCompare(b.city);
        case 'change':
          return directionMultiplier * (a.priceChange24h - b.priceChange24h);
        case 'volume':
          return directionMultiplier * (a.volume24h - b.volume24h);
        case 'marketCap':
          return directionMultiplier * (a.marketCap - b.marketCap);
        case 'price':
        default:
          return directionMultiplier * (a.currentPrice - b.currentPrice);
      }
    };
    return [...filtered].sort(compare);
  }, [filtered, sortBy, sortDirection]);

  const history: Record<string, CityIndexHistoryPoint[]> = useMemo(() => mockCityIndexHistory, []);
  const news: Record<string, CityNewsEvent[]> = useMemo(() => mockCityNews, []);

  return {
    indices: sorted,
    history,
    news,
    originalCount: indices.length,
    filteredCount: sorted.length,
    isLive,
  };
};
