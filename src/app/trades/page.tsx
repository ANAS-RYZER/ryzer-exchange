'use client';
import { Suspense, useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ArrowUpRight, AlertCircle, ArrowDownRight, TrendingUp, ArrowLeft, BarChart2, LineChart as LineChartIcon, Eye, EyeOff, Star, Smile, Meh, Frown, RefreshCw } from 'lucide-react';
import { LightweightChart } from '@/components/LightweightChart';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { formatINR } from '@/lib/formatCurrency';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';

interface StockDataPoint {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export default function TradesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-purple-50 text-purple-600">
        Loading Indian city index trading...
      </div>
    }>
      <Trading />
    </Suspense>
  );
}

const generateMockData = (days: number, basePrice: number = 285000): StockDataPoint[] => {
  const data: StockDataPoint[] = [];
  const now = new Date();
  if (days < 1) days = 1;
  let currentPrice = basePrice;

  for (let i = days - 1; i >= 0; i--) {
    try {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const open = i === days - 1 ? basePrice : data.at(-1)?.close ?? basePrice;
      const close = open * (1 + (Math.random() * 0.02 - 0.01));
      const high = Math.max(open, close) * (1 + Math.random() * 0.01);
      const low = Math.min(open, close) * (1 - Math.random() * 0.01);
      const volume = 500 + Math.floor(Math.random() * 1500);

      const dataPoint: StockDataPoint = {
        date,
        open: Number.parseFloat(open.toFixed(2)),
        high: Number.parseFloat(high.toFixed(2)),
        low: Number.parseFloat(low.toFixed(2)),
        close: Number.parseFloat(close.toFixed(2)),
        volume: Number.parseFloat(volume.toFixed(2))
      };
      
      // Only add valid data points
      if (dataPoint.date && !Number.isNaN(dataPoint.open) && !Number.isNaN(dataPoint.close)) {
        data.push(dataPoint);
      }
    } catch (error) {
      console.error('Error generating mock data point:', error);
      // Add a fallback data point
      data.push({
        date: new Date(),
        open: basePrice,
        high: basePrice * 1.01,
        low: basePrice * 0.99,
        close: basePrice,
        volume: 1000
      });
    }
  }
  
  return data.length > 0 ? data : [{
    date: new Date(),
    open: basePrice,
    high: basePrice,
    low: basePrice,
    close: basePrice,
    volume: 1000
  }];
};

interface Index {
  id: number;
  symbol: string;
  name: string;
  type: string;
  currentPrice: number;
  priceChange24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  marketCap: number;
}

interface TradesData {
  indices: Index[];
}

const fallbackData: TradesData = {
  indices: [
    {
      id: 1,
      symbol: 'MUM-RES-01',
      name: 'Mumbai Residential Index',
      type: 'Residential',
      currentPrice: 285000,
      priceChange24h: 3.2,
      high24h: 292500,
      low24h: 278000,
      volume24h: 4250000,
      marketCap: 285000000,
    },
    {
      id: 2,
      symbol: 'DEL-COMM-02',
      name: 'Delhi Commercial Index',
      type: 'Commercial',
      currentPrice: 420000,
      priceChange24h: -1.8,
      high24h: 428000,
      low24h: 415000,
      volume24h: 3800000,
      marketCap: 420000000,
    },
    {
      id: 3,
      symbol: 'BLR-RES-05',
      name: 'Bangalore Residential Index',
      type: 'Residential',
      currentPrice: 310000,
      priceChange24h: 2.1,
      high24h: 318000,
      low24h: 305000,
      volume24h: 2900000,
      marketCap: 310000000,
    },
    {
      id: 4,
      symbol: 'HYD-COMM-03',
      name: 'Hyderabad Commercial Index',
      type: 'Commercial',
      currentPrice: 255000,
      priceChange24h: -0.9,
      high24h: 260000,
      low24h: 250000,
      volume24h: 1800000,
      marketCap: 255000000,
    }
  ]
};

const generateOrderBook = (basePrice: number) => {
  const asks = [];
  const bids = [];
  for (let i = 0; i < 10; i++) {
    const askPrice = basePrice + (i + 1) * 5000;
    const bidPrice = basePrice - (i + 1) * 5000;
    const amount = 0.5 + Math.random() * 2.5;
    asks.push({ price: askPrice, amount, total: askPrice * amount });
    bids.push({ price: bidPrice, amount, total: bidPrice * amount });
  }
  return {
    asks: asks.sort((a, b) => a.price - b.price),
    bids: bids.sort((a, b) => b.price - a.price)
  };
};

const generateRecentTrades = (basePrice: number, count: number = 10) => {
  return Array.from({ length: count }, (_, i) => {
    const isBuy = Math.random() > 0.5;
    const price = basePrice + (Math.random() - 0.5) * 10000;
    const amount = 0.5 + Math.random() * 3;
    const time = new Date(Date.now() - i * 5 * 60 * 1000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    return { id: `trade-${i}`, price, amount, time, type: isBuy ? 'buy' as const : 'sell' as const };
  });
};

interface OrderBookEntry {
  price: number;
  amount: number;
  total: number;
}

interface RecentTrade {
  price: number;
  amount: number;
  time: string;
  type: 'buy' | 'sell';
}

interface WatchlistItem {
  id: number;
  symbol: string;
  name: string;
  price: number;
  change: number;
  isWatched: boolean;
}

function Trading() {
  const searchParams = useSearchParams();
  const assetSymbol = searchParams?.get('asset') || '';
  const [tradesData, setTradesData] = useState<TradesData>({ indices: [] });
  const [orderType, setOrderType] = useState<'buy' | 'sell'>('buy');
  const [price, setPrice] = useState('');
  const [amount, setAmount] = useState('');
  const [total, setTotal] = useState('');
  const [currentIndex, setCurrentIndex] = useState<Index | null>(null);
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '1Y'>('1M');
  const [chartData, setChartData] = useState<any[]>([]);
  const [orderBook, setOrderBook] = useState<{ asks: OrderBookEntry[], bids: OrderBookEntry[] }>({ asks: [], bids: [] });
  const [recentTrades, setRecentTrades] = useState<RecentTrade[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [sentiment, setSentiment] = useState({ bullish: 68, bearish: 18, neutral: 14 });
  const [isLoading, setIsLoading] = useState(true);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<{
    type: 'buy' | 'sell';
    amount: number;
    price: number;
    total: number;
  } | null>(null);
  const [balances, setBalances] = useState({
    INR: 500000.00,
    'MUM-RES-01': 0,
    'DEL-COMM-02': 0,
    'BLR-RES-05': 0,
    'HYD-COMM-03': 0,
  });

  const simplifiedChartData = useMemo(() => {
    if (chartData.length === 0) return [];
    
    return chartData
      .filter(item => item?.date)
      .filter((_, index) => index % Math.ceil(chartData.length / 20) === 0 || index === chartData.length - 1)
      .map(item => ({ date: format(item?.date, 'MMM dd'), price: item?.close }));
  }, [chartData]);

  const findIndexBySymbol = useMemo(() => (symbol: string, indices: Index[]): Index | undefined => {
    if (!symbol) return undefined;
    return indices.find(idx => idx.symbol === symbol);
  }, []);

  const getTimeframeDays = (tf: '1D' | '1W' | '1M' | '1Y'): number => {
    const timeframeMap = { '1D': 1, '1W': 7, '1M': 30, '1Y': 365 } as const;
    return timeframeMap[tf] ?? 30;
  };

  const initializeWatchlist = (indices: Index[]) => {
    return indices.map((idx: Index, index: number) => ({
      id: idx.id,
      symbol: idx.symbol,
      name: idx.name,
      price: idx.currentPrice,
      change: idx.priceChange24h,
      isWatched: index < 2
    }));
  };

  const setupIndexData = (selectedIndex: Index, indices: Index[]) => {
    setCurrentIndex(selectedIndex);
    setWatchlist(initializeWatchlist(indices));

    const days = getTimeframeDays(timeframe);
    const priceData = generateMockData(days, selectedIndex.currentPrice / 1000);
    setChartData(priceData.map(item => ({
      date: new Date(item?.date ?? Date.now()),
      open: Number(item?.open ?? 0),
      high: Number(item?.high ?? 0),
      low: Number(item?.low ?? 0),
      close: Number(item?.close ?? 0),
      volume: Number(item?.volume ?? 0)
    })).filter(item => item?.date));

    setOrderBook(generateOrderBook(selectedIndex.currentPrice));
    setRecentTrades(generateRecentTrades(selectedIndex.currentPrice));
    setPrice(selectedIndex.currentPrice.toFixed(0));
  };

  useEffect(() => {
    const fetchTradesData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/data/indices.json');
        if (!response.ok) throw new Error('Failed to fetch indices data');
        
        const text = await response.text();
        if (!text.trim()) throw new Error('Empty response received');
        
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          console.error('JSON parsing error:', parseError);
          throw new Error('Invalid JSON format in indices data');
        }
        
        if (!data || !Array.isArray(data.indices)) {
          throw new Error('Invalid data structure in indices response');
        }
        
        setTradesData(data);

        if (data.indices.length > 0) {
          let selectedIndex = data.indices[0];
          if (assetSymbol) {
            const foundIndex = findIndexBySymbol(assetSymbol, data.indices);
            if (foundIndex) selectedIndex = foundIndex;
          }
          setupIndexData(selectedIndex, data.indices);
        }
      } catch (err) {
        console.error('Error fetching trades data:', err);
        setTradesData(fallbackData);
        if (fallbackData.indices.length > 0) {
          const selectedIndex = fallbackData.indices[0];
          setupIndexData(selectedIndex, fallbackData.indices);
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchTradesData();
  }, [timeframe, assetSymbol, findIndexBySymbol]);

  useEffect(() => {
    if (isLoading || !currentIndex) return;
    const days = getTimeframeDays(timeframe);
    const priceData = generateMockData(days, currentIndex.currentPrice / 1000);
    setChartData(priceData.map(item => ({
      date: new Date(item?.date ?? Date.now()),
      open: Number(item?.open ?? 0),
      high: Number(item?.high ?? 0),
      low: Number(item?.low ?? 0),
      close: Number(item?.close ?? 0),
      volume: Number(item?.volume ?? 0)
    })).filter(item => item?.date));
    setOrderBook(generateOrderBook(currentIndex.currentPrice));
    setRecentTrades(generateRecentTrades(currentIndex.currentPrice));
  }, [timeframe, currentIndex, isLoading]);

  const [candlestickData, setCandlestickData] = useState<StockDataPoint[]>(() => {
    try {
      const initialData = generateMockData(30, 285);
      return initialData.map(item => ({
        date: new Date(item?.date ?? Date.now()),
        open: Number(item?.open ?? 0),
        high: Number(item?.high ?? 0),
        low: Number(item?.low ?? 0),
        close: Number(item?.close ?? 0),
        volume: Number(item?.volume ?? 0)
      })).filter(item => item?.date);
    } catch (error) {
      console.error('Error initializing candlestick data:', error);
      return [{
        date: new Date(),
        open: 285,
        high: 285,
        low: 285,
        close: 285,
        volume: 1000
      }];
    }
  });
  const [currentPrice, setCurrentPrice] = useState<number>(285000);

  useEffect(() => {
    if (!currentIndex) return;
    const days = getTimeframeDays(timeframe);
    const initialData = generateMockData(days, currentIndex.currentPrice / 1000);
    setCandlestickData(initialData.map(item => ({
      date: new Date(item?.date ?? Date.now()),
      open: Number(item?.open ?? 0),
      high: Number(item?.high ?? 0),
      low: Number(item?.low ?? 0),
      close: Number(item?.close ?? 0),
      volume: Number(item?.volume ?? 0)
    })).filter(item => item?.date));
    setCurrentPrice(initialData.at(-1)?.close ?? currentIndex.currentPrice);

    const interval = setInterval(() => {
      setCandlestickData(prevData => {
        if (!prevData || prevData.length === 0) return prevData;
        const lastCandle = prevData.at(-1);
        if (!lastCandle) return prevData;
        
        const priceChange = (Math.random() * 0.02 - 0.01) * (currentIndex.priceChange24h || 1);
        const newClose = lastCandle.close * (1 + priceChange);
        const newHigh = Math.max(lastCandle.close, newClose) * (1 + Math.random() * 0.01);
        const newLow = Math.min(lastCandle.close, newClose) * (1 - Math.random() * 0.01);
        const newCandle: StockDataPoint = {
          date: new Date(),
          open: lastCandle.close,
          high: newHigh,
          low: newLow,
          close: newClose,
          volume: (lastCandle.volume || 0) * (0.9 + Math.random() * 0.2)
        };
        const newData = [...prevData.slice(1), newCandle];
        setCurrentPrice(newCandle.close);
        return newData.filter(item => item?.date);
      });
    }, 10000);
    return () => clearInterval(interval);
  }, [timeframe, currentIndex]);

  useEffect(() => {
    if (!currentIndex || !price || !amount) {
      setTotal('');
      return;
    }
    const calculatedTotal = Number.parseFloat(price) * Number.parseFloat(amount);
    setTotal(calculatedTotal.toFixed(0));
  }, [price, amount, currentIndex]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-white flex items-center justify-center">
        <div className="text-lg text-purple-600">Loading Indian city index data...</div>
      </div>
    );
  }

  const availableBalance = orderType === 'buy'
    ? balances.INR
    : (currentIndex ? balances[currentIndex.symbol as keyof typeof balances] ?? 0 : 0);

  const handleMarketPrice = () => {
    if (!currentIndex) {
      toast.error('No index selected');
      return;
    }
    setPrice(currentIndex.currentPrice.toFixed(0));
  };

  const handleMaxAmount = () => {
    if (!currentIndex) {
      toast.error('No index selected');
      return;
    }
    const maxAmount = Math.floor(availableBalance / currentIndex.currentPrice);
    setAmount(maxAmount.toString());
    setPrice(currentIndex.currentPrice.toFixed(0));
  };

  const handleOrderConfirmation = () => {
    if (!currentIndex) {
      toast.error('No index selected');
      return;
    }
    if (!amount || Number.parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    const orderAmount = Number.parseFloat(amount);
    const orderPrice = Number.parseFloat(price) ?? currentIndex.currentPrice;
    const orderTotal = orderAmount * orderPrice;
    setPendingOrder({ type: orderType, amount: orderAmount, price: orderPrice, total: orderTotal });
    setShowConfirmDialog(true);
  };

  const processOrder = (orderType: 'buy' | 'sell', orderAmount: number, orderPrice: number, orderTotal: number, loadingToast: string | number) => {
    if (!currentIndex) return;
    const indexSymbol = currentIndex.symbol as keyof typeof balances;
    
    if (orderType === 'buy') {
      setBalances(prev => ({
        ...prev,
        INR: Number.parseFloat((prev.INR - orderTotal).toFixed(2)),
        [indexSymbol]: Number.parseFloat(((prev[indexSymbol] ?? 0) + orderAmount).toFixed(4))
      }));
      toast.success(`Bought ${orderAmount.toFixed(4)} ${currentIndex.symbol} for ${formatINR(orderTotal)}`, { id: loadingToast });
    } else {
      setBalances(prev => ({
        ...prev,
        INR: Number.parseFloat((prev.INR + orderTotal).toFixed(2)),
        [indexSymbol]: Number.parseFloat(((prev[indexSymbol] ?? 0) - orderAmount).toFixed(4))
      }));
      toast.success(`Sold ${orderAmount.toFixed(4)} ${currentIndex.symbol} for ${formatINR(orderTotal)}`, { id: loadingToast });
    }
  };

  const executeOrder = () => {
    if (!currentIndex || !pendingOrder) return;
    const { type: orderType, amount: orderAmount, price: orderPrice, total: orderTotal } = pendingOrder;
    const loadingToast = toast.loading(
      orderType === 'buy'
        ? `Processing buy order for ${orderAmount} ${currentIndex.symbol}...`
        : `Processing sell order for ${orderAmount} ${currentIndex.symbol}...`
    );
    
    setTimeout(() => {
      try {
        processOrder(orderType, orderAmount, orderPrice, orderTotal, loadingToast);
        updateMarketData(orderType, orderAmount, orderPrice, orderTotal);
        setAmount('');
        setTotal('');
      } catch (error) {
        toast.error(`Failed to process ${orderType} order.`, { id: loadingToast });
      }
    }, 1000);
    setShowConfirmDialog(false);
  };

  const updateMarketData = (orderType: 'buy' | 'sell', orderAmount: number, orderPrice: number, orderTotal: number) => {
    if (!currentIndex) return;
    const priceImpact = orderType === 'buy' ? 1.001 : 0.999;
    const newPrice = parseFloat((currentIndex.currentPrice * priceImpact).toFixed(0));
    setCurrentIndex(prev => prev ? {
      ...prev,
      currentPrice: newPrice,
      high24h: Math.max(prev.high24h, newPrice),
      low24h: Math.min(prev.low24h, newPrice),
      volume24h: prev.volume24h + orderTotal
    } : null);
    setOrderBook(generateOrderBook(newPrice));
    setRecentTrades(prev => [
      { price: orderPrice, amount: orderAmount, time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), type: orderType },
      ...prev.slice(0, 19)
    ]);
  };

  const handlePlaceOrder = () => {
    if (!currentIndex || !amount || parseFloat(amount) <= 0) {
      toast.error('Invalid order');
      return;
    }
    handleOrderConfirmation();
  };

  const toggleWatchlist = (id: number) => {
    setWatchlist(prev => prev.map(item =>
      item.id === id ? { ...item, isWatched: !item.isWatched } : item
    ));
    const item = watchlist.find(w => w.id === id);
    if (item) {
      toast.success(item.isWatched ? `Removed ${item.symbol} from watchlist` : `Added ${item.symbol} to watchlist`);
    }
  };

  const sentimentData = [
    { name: 'Bullish', value: sentiment.bullish, color: '#10b981' },
    { name: 'Bearish', value: sentiment.bearish, color: '#ef4444' },
    { name: 'Neutral', value: sentiment.neutral, color: '#6b7280' }
  ];

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8" role="main" aria-label="Indian City Index Trading">
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="sm:max-w-[400px] bg-white rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900 text-center mb-2">
              {pendingOrder?.type === 'buy' ? 'Buy ' : 'Sell '} {currentIndex?.symbol}
            </DialogTitle>
            <DialogDescription className="text-center text-gray-500 text-sm">
              {pendingOrder?.type === 'buy' ? `Buy ${currentIndex?.symbol}` : `Sell ${currentIndex?.symbol}`}
            </DialogDescription>
          </DialogHeader>
          {pendingOrder && currentIndex && (
            <div className="space-y-6 py-4">
              <div className="bg-purple-50 rounded-xl p-4 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-500">Order Type</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${pendingOrder.type === 'buy' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {pendingOrder.type === 'buy' ? 'Buy' : 'Sell'}
                  </span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Price</span>
                    <span className="text-sm font-medium text-gray-900">{formatINR(pendingOrder.price)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Amount</span>
                    <span className="text-sm font-medium text-gray-900">{pendingOrder.amount.toFixed(4)} {currentIndex.symbol}</span>
                  </div>
                  <div className="h-px bg-purple-100 my-2"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-900">Total</span>
                    <span className="text-base font-bold text-gray-900">{formatINR(pendingOrder.total)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Available</span>
                    <span>
                      {pendingOrder.type === 'buy'
                        ? formatINR(balances.INR)
                        : `${(balances[currentIndex.symbol as keyof typeof balances] || 0).toFixed(4)} ${currentIndex.symbol}`}
                    </span>
                  </div>
                </div>
              </div>
              {pendingOrder.type === 'buy' && pendingOrder.total > balances.INR ? (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>Insufficient INR balance.</span>
                </div>
              ) : pendingOrder.type === 'sell' && pendingOrder.amount > (balances[currentIndex.symbol as keyof typeof balances] || 0) ? (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>Insufficient {currentIndex.symbol} balance.</span>
                </div>
              ) : null}
              <div className="flex flex-col gap-3">
                <Button
                  onClick={executeOrder}
                  disabled={!pendingOrder || !currentIndex ||
                    (pendingOrder.type === 'buy' && pendingOrder.total > balances.INR) ||
                    (pendingOrder.type === 'sell' && pendingOrder.amount > (balances[currentIndex.symbol as keyof typeof balances] || 0))
                  }
                  size="lg"
                  className={`w-full h-12 text-base font-medium rounded-xl ${pendingOrder?.type === 'buy' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}`}
                >
                  {pendingOrder?.type === 'buy' ? 'Buy ' : 'Sell '} {currentIndex?.symbol}
                </Button>
                <Button variant="outline" onClick={() => setShowConfirmDialog(false)} className="w-full h-12 text-base font-medium rounded-xl border-purple-200 text-purple-700 hover:bg-purple-50">
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <div className="max-w-[1600px] mx-auto">
        <Button variant="outline" className="mb-6 text-purple-700 bg-white hover:bg-purple-50 hover:text-purple-900 border-purple-200 shadow-sm" onClick={() => window.history.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Markets
        </Button>

        <div className="mb-8 p-6 bg-white rounded-xl shadow-sm border border-purple-100">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex-1">
              {currentIndex ? (
                <>
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">{currentIndex.symbol}</h1>
                    <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 border border-purple-200 px-3 py-1">
                      {currentIndex.type}
                    </Badge>
                  </div>
                  <p className="text-gray-600 text-base">{currentIndex.name}</p>
                </>
              ) : (
                <div className="animate-pulse">
                  <div className="h-8 bg-purple-100 rounded w-1/3 mb-2"></div>
                  <div className="h-4 bg-purple-100 rounded w-2/3"></div>
                </div>
              )}
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-white p-5 rounded-xl border border-purple-200 min-w-[280px]" aria-live="polite">
              <p className="text-purple-600 text-xs font-semibold tracking-wide mb-2 uppercase">Current Price</p>
              {currentIndex ? (
                <div className="flex items-baseline gap-4">
                  <div className="flex flex-col">
                    <p className="text-3xl sm:text-4xl font-bold text-gray-900">{formatINR(currentIndex.currentPrice)}</p>
                  </div>
                  <span className={`flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-lg ${currentPrice >= (candlestickData[candlestickData.length - 2]?.close || currentPrice) ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                    {currentPrice >= (candlestickData[candlestickData.length - 2]?.close || currentPrice) ? (
                      <>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        {currentPrice > 0 && candlestickData.length > 1 ? `${((currentPrice / (candlestickData[candlestickData.length - 2]?.close || currentPrice) - 1) * 100).toFixed(2)}%` : '0.00%'}
                      </>
                    ) : (
                      <>
                        <ArrowDownRight className="w-3.5 h-3.5" />
                        {currentPrice > 0 && candlestickData.length > 1 ? `${((1 - currentPrice / (candlestickData[candlestickData.length - 2]?.close || currentPrice)) * 100).toFixed(2)}%` : '0.00%'}
                      </>
                    )}
                  </span>
                </div>
              ) : (
                <div className="animate-pulse">
                  <div className="h-10 bg-purple-100 rounded w-3/4 mb-2"></div>
                </div>
              )}
              <p className="text-purple-500 text-xs mt-2 font-medium">24h Change</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border border-purple-100 bg-white shadow-sm">
              <CardHeader className="pb-3 px-6 pt-5 border-b border-purple-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2.5">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <LineChartIcon className="w-5 h-5 text-purple-600" />
                    </div>
                    Price Chart
                  </h2>
                  <div className="flex items-center gap-2">
                    {['1D', '1W', '1M', '1Y'].map((tf) => (
                      <Button key={`timeframe-${tf}`} variant="outline" size="sm" className={`h-9 px-4 text-xs font-medium bg-white border-purple-200 text-purple-700 hover:bg-purple-50 hover:text-purple-900 ${timeframe === tf ? 'bg-purple-100' : ''}`} onClick={() => setTimeframe(tf as any)}>
                        {tf}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[500px] px-6 py-6">
                  <div className="w-full h-full">
                    <LightweightChart
                      data={candlestickData.filter(d => d && d.date).map(d => ({
                        date: d.date,
                        open: d.open || 0,
                        high: d.high || 0,
                        low: d.low || 0,
                        close: d.close || 0,
                        volume: d.volume || 0
                      }))}
                      colors={{
                        backgroundColor: '#ffffff',
                        textColor: '#6B7280',
                        upColor: '#26a69a',
                        downColor: '#ef5350'
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: '24H High', value: currentIndex?.high24h || (currentIndex?.currentPrice || 0) * 1.02 },
                { label: '24H Low', value: currentIndex?.low24h || (currentIndex?.currentPrice || 0) * 0.98 },
                { label: '24H Volume', value: (currentIndex?.volume24h || 0) / 100000 },
                { label: 'Market Cap', value: (currentIndex?.marketCap || 0) / 10000000 }
              ].map((stat, i) => (
                <Card key={i} className="border border-purple-100 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
                  <p className="text-purple-600 text-xs font-semibold mb-2 uppercase tracking-wide">{stat.label}</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {stat.label.includes('Volume') ? `${stat.value.toFixed(1)}L` : stat.label.includes('Cap') ? `${stat.value.toFixed(1)}Cr` : formatINR(stat.value)}
                  </p>
                </Card>
              ))}
            </div>

            <Card className="border border-purple-100 bg-white shadow-sm">
              <CardHeader className="pb-3 px-6 pt-5 border-b border-purple-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2.5">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <BarChart2 className="w-5 h-5 text-purple-600" />
                    </div>
                    Order Book
                  </h2>
                  <Button variant="ghost" size="sm" className="h-8 px-3 text-xs font-medium text-purple-500 hover:text-purple-700">
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="grid grid-cols-1 md:grid-cols-2 divide-x divide-purple-100">
                  <div>
                    <div className="px-4 py-3 bg-purple-50 border-b border-purple-100">
                      <h3 className="text-sm font-medium text-purple-700">Bids (Buy Orders)</h3>
                    </div>
                    <div className="divide-y divide-purple-100">
                      {orderBook.bids.slice(0, 8).map((bid, index) => {
                        const maxBidTotal = Math.max(...orderBook.bids.slice(0, 8).map(b => b.total));
                        const widthPercent = (bid.total / maxBidTotal) * 100;
                        return (
                          <div key={`bid-${index}`} className="grid grid-cols-3 gap-4 px-4 py-3 hover:bg-emerald-50/50 transition-colors relative overflow-hidden">
                            <div className="absolute inset-y-0 right-0 bg-emerald-100/30" style={{ width: `${widthPercent}%` }} />
                            <div className="relative z-10 text-sm font-medium text-emerald-600">{formatINR(bid.price)}</div>
                            <div className="relative z-10 text-sm text-gray-700 text-right">{bid.amount.toFixed(4)}</div>
                            <div className="relative z-10 text-sm text-gray-700 text-right">{formatINR(bid.total)}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="px-4 py-3 bg-purple-50 border-b border-purple-100">
                      <h3 className="text-sm font-medium text-purple-700">Asks (Sell Orders)</h3>
                    </div>
                    <div className="divide-y divide-purple-100">
                      {orderBook.asks.slice(0, 8).reverse().map((ask, index) => {
                        const maxAskTotal = Math.max(...orderBook.asks.slice(0, 8).map(a => a.total));
                        const widthPercent = (ask.total / maxAskTotal) * 100;
                        return (
                          <div key={`ask-${index}`} className="grid grid-cols-3 gap-4 px-4 py-3 hover:bg-red-50/50 transition-colors relative overflow-hidden">
                            <div className="absolute inset-y-0 right-0 bg-red-100/30" style={{ width: `${widthPercent}%` }} />
                            <div className="relative z-10 text-sm font-medium text-red-600">{formatINR(ask.price)}</div>
                            <div className="relative z-10 text-sm text-gray-700 text-right">{ask.amount.toFixed(4)}</div>
                            <div className="relative z-10 text-sm text-gray-700 text-right">{formatINR(ask.total)}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="px-6 py-3 bg-purple-50 border-t border-b border-purple-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-purple-500">Market Price</span>
                    <div className="text-right">
                      <div className="text-base font-semibold text-gray-900">{currentIndex?.currentPrice ? formatINR(currentIndex.currentPrice) : 'N/A'}</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-purple-100 bg-white shadow-sm">
              <CardHeader className="pb-3 px-6 pt-5 border-b border-purple-100">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2.5">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                  </div>
                  Recent Trades
                </h2>
              </CardHeader>
              <CardContent className="px-6 py-5">
                <div className="grid grid-cols-12 gap-2 text-purple-600 text-xs font-semibold mb-3 pb-2 border-b border-purple-200 uppercase tracking-wide px-2">
                  <div className="col-span-5">Price (INR)</div>
                  <div className="col-span-4 text-right">Amount</div>
                  <div className="col-span-3 text-right">Time</div>
                </div>
                <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
                  {recentTrades.map((trade, index) => (
                    <div key={`trade-${index}`} className="grid grid-cols-12 gap-2 text-sm py-2 hover:bg-purple-50 rounded-lg px-2 transition-colors items-center">
                      <div className={`col-span-5 font-medium ${trade.type === 'buy' ? 'text-emerald-600' : 'text-red-600'}`}>{formatINR(trade.price)}</div>
                      <div className="col-span-4 text-right font-mono text-gray-900">{parseFloat(trade.amount.toFixed(4))}</div>
                      <div className="col-span-3 text-right text-gray-500 text-xs">{trade.time}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border border-purple-100 bg-white shadow-sm">
              <CardHeader className="pb-4 px-6 pt-5 border-b border-purple-100">
                <h2 className="text-xl font-semibold text-gray-900">Place Order</h2>
              </CardHeader>
              <CardContent className="px-6 py-5">
                <Tabs value={orderType} onValueChange={(value) => setOrderType(value as 'buy' | 'sell')} className="w-full">
                  <TabsList className="w-full bg-purple-50 border border-purple-200 p-1 rounded-lg mb-5 h-12">
                    <TabsTrigger value="buy" className="flex-1 h-10 text-sm font-semibold data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-sm rounded-md transition-all">Buy</TabsTrigger>
                    <TabsTrigger value="sell" className="flex-1 h-10 text-sm font-semibold data-[state=active]:bg-white data-[state=active]:text-red-600 data-[state=active]:shadow-sm rounded-md transition-all">Sell</TabsTrigger>
                  </TabsList>
                  <TabsContent value="buy" className="space-y-5 mt-0">
                    <div>
                      <label htmlFor="buy-price" className="block text-sm font-semibold text-gray-700 mb-2">Price (INR)</label>
                      <Input id="buy-price" type="number" placeholder="0" className="w-full h-11 border-purple-300 focus:border-emerald-500 focus:ring-emerald-500" value={price} onChange={(e) => setPrice(e.target.value)} min="0" step="1000" />
                    </div>
                    <div>
                      <label htmlFor="buy-amount" className="block text-sm font-semibold text-gray-700 mb-2">Amount ({currentIndex?.symbol})</label>
                      <Input id="buy-amount" type="number" placeholder="0.0000" className="w-full h-11 border-purple-300 focus:border-emerald-500 focus:ring-emerald-500" value={amount} onChange={(e) => setAmount(e.target.value)} min="0" step="0.0001" />
                    </div>
                  <div>
                      <label htmlFor="buy-total" className="block text-sm font-semibold text-gray-700 mb-2">Total (INR)</label>
                      <Button variant="ghost" size="sm" onClick={handleMarketPrice} className="text-purple-600 hover:text-purple-700 text-xs font-medium mb-2" disabled={!currentIndex}>Market Price</Button>
                      <Input id="buy-total" type="text" placeholder="0" className="w-full h-11 bg-purple-50 border-purple-300" value={total} readOnly />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between py-2 px-4 bg-purple-50 rounded-lg border border-purple-200">
                        <span className="text-sm font-semibold text-purple-700">Available INR</span>
                        <span className="text-sm font-bold text-gray-900">{formatINR(balances.INR)}</span>
                      </div>
                      <div className="flex items-center justify-between py-2 px-4 bg-purple-50 rounded-lg border border-purple-200">
                        <span className="text-sm font-semibold text-purple-700">Order Value</span>
                        <span className="text-sm font-bold text-gray-900">{total ? formatINR(parseFloat(total)) : '₹0'}</span>
                      </div>
                    </div>
                    <Button className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white h-12 text-base font-semibold shadow-md hover:shadow-lg transition-all" onClick={handlePlaceOrder} disabled={!currentIndex || !amount || parseFloat(amount) <= 0}>
                      Buy {currentIndex?.symbol}
                    </Button>
                  </TabsContent>
                  <TabsContent value="sell" className="space-y-5 mt-0">
                    <div>
                      <label htmlFor="sell-price" className="block text-sm font-semibold text-gray-700 mb-2">Price (INR)</label>
                      <Input id="sell-price" type="number" placeholder="0" className="w-full h-11 border-purple-300 focus:border-red-500 focus:ring-red-500" value={price} onChange={(e) => setPrice(e.target.value)} min="0" step="1000" />
                    </div>
                    <div>
                      <label htmlFor="sell-amount" className="block text-sm font-semibold text-gray-700 mb-2">Amount ({currentIndex?.symbol})</label>
                      <Input id="sell-amount" type="number" placeholder="0.0000" className="w-full h-11 border-purple-300 focus:border-red-500 focus:ring-red-500" value={amount} onChange={(e) => setAmount(e.target.value)} min="0" step="0.0001" />
                    </div>
                    <div>
                      <label htmlFor="sell-total" className="block text-sm font-semibold text-gray-700 mb-2">Total (INR)</label>
                      <Input id="sell-total" type="text" placeholder="0" className="w-full h-11 bg-purple-50 border-purple-300" value={total} readOnly />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between py-2 px-4 bg-purple-50 rounded-lg border border-purple-200">
                        <span className="text-sm font-semibold text-purple-700">Available {currentIndex?.symbol}</span>
                        <span className="text-sm font-bold text-gray-900">{(balances[currentIndex?.symbol as keyof typeof balances] || 0).toFixed(4)}</span>
                      </div>
                      <div className="flex items-center justify-between py-2 px-4 bg-purple-50 rounded-lg border border-purple-200">
                        <span className="text-sm font-semibold text-purple-700">Order Value</span>
                        <span className="text-sm font-bold text-gray-900">{total ? formatINR(parseFloat(total)) : '₹0'}</span>
                      </div>
                    </div>
                    <Button className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white h-12 text-base font-semibold shadow-md hover:shadow-lg transition-all" onClick={handlePlaceOrder} disabled={!currentIndex || !amount || parseFloat(amount) <= 0}>
                      Sell {currentIndex?.symbol}
                    </Button>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <Card className="border border-purple-100 bg-white shadow-sm">
              <CardHeader className="pb-4 px-6 pt-5 border-b border-purple-100">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2.5">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Star className="w-5 h-5 text-purple-600" />
                  </div>
                  Watchlist
                </h2>
              </CardHeader>
              <CardContent className="px-0 py-4">
                <div className="space-y-1">
                  {watchlist.filter(item => item.isWatched).length === 0 ? (
                    <div className="text-center py-8 px-6">
                      <p className="text-purple-500 text-sm">No indices in watchlist</p>
                      <p className="text-purple-400 text-xs mt-1">Click the eye icon to add</p>
                    </div>
                  ) : (
                    watchlist.filter(item => item.isWatched).map((item) => (
                      <div key={item.id} className="flex items-center justify-between px-6 py-3 hover:bg-purple-50 transition-colors group">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center">
                            <span className="text-purple-700 font-bold text-sm">{item.symbol.charAt(0)}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 text-sm truncate">{item.symbol}</p>
                            <p className="text-xs text-purple-500 truncate">{item.name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="text-sm font-bold text-gray-900">{formatINR(item.price)}</p>
                            <div className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${item.change >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                              {item.change >= 0 ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
                              {Math.abs(item.change).toFixed(2)}%
                            </div>
                          </div>
                          <button onClick={() => toggleWatchlist(item.id)} className="p-2 hover:bg-purple-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                            <EyeOff className="w-4 h-4 text-purple-600" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="mt-4 pt-4 border-t border-purple-200 px-6">
                  <p className="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-3">All Indices</p>
                  <div className="space-y-1">
                    {watchlist.filter(item => !item.isWatched).map((item) => (
                      <div key={item.id} className="flex items-center justify-between py-2 hover:bg-purple-50 rounded-lg px-2 transition-colors group">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-purple-600 font-semibold text-xs">{item.symbol.charAt(0)}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 text-sm truncate">{item.symbol}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <p className="text-xs font-bold text-gray-900">{formatINR(item.price)}</p>
                          </div>
                          <button onClick={() => toggleWatchlist(item.id)} className="p-1.5 hover:bg-purple-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                            <Eye className="w-4 h-4 text-purple-600" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-purple-100 bg-white shadow-sm">
              <CardHeader className="pb-4 px-6 pt-5 border-b border-purple-100">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2.5">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                  </div>
                  Market Sentiment
                </h2>
              </CardHeader>
              <CardContent className="px-6 py-5">
                <div className="flex justify-center mb-6">
                  <div className="w-48 h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={sentimentData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
                          {sentimentData.map((entry, index) => (
                            <Cell key={`sentiment-${entry.name.toLowerCase()}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '12px', padding: '8px 12px' }} formatter={(value: number) => [`${value.toFixed(1)}%`, '']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="space-y-4">
                  {[
                      { label: 'Bullish', icon: Smile, color: 'emerald', value: sentiment.bullish, bgColor: 'bg-emerald-50', borderColor: 'border-emerald-100', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-700', titleColor: 'text-emerald-900', descColor: 'text-emerald-700', valueColor: 'text-emerald-700' },
                      { label: 'Bearish', icon: Frown, color: 'red', value: sentiment.bearish, bgColor: 'bg-red-50', borderColor: 'border-red-100', iconBg: 'bg-red-100', iconColor: 'text-red-700', titleColor: 'text-red-900', descColor: 'text-red-700', valueColor: 'text-red-700' },
                      { label: 'Neutral', icon: Meh, color: 'gray', value: sentiment.neutral, bgColor: 'bg-gray-50', borderColor: 'border-gray-100', iconBg: 'bg-gray-100', iconColor: 'text-gray-700', titleColor: 'text-gray-900', descColor: 'text-gray-700', valueColor: 'text-gray-700' }
                    ].map((s, i) => (
                      <div key={i} className={`flex items-center justify-between p-3 ${s.bgColor} rounded-lg border ${s.borderColor}`}>
                        <div className="flex items-center gap-3">
                          <div className={`p-2 ${s.iconBg} rounded-lg`}>
                            <s.icon className={`w-5 h-5 ${s.iconColor}`} />
                          </div>
                          <div>
                            <p className={`text-sm font-semibold ${s.titleColor}`}>{s.label}</p>
                            <p className={`text-xs ${s.descColor}`}>{s.label === 'Bullish' ? 'Positive outlook' : s.label === 'Bearish' ? 'Negative outlook' : 'Waiting & watching'}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-2xl font-bold ${s.valueColor}`}>{s.value.toFixed(0)}%</p>
                        </div>
                      </div>
                    ))}
                </div>
                <div className="mt-5 pt-5 border-t border-purple-200">
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-lg border border-purple-100">
                    <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-2">Overall Sentiment</p>
                    <p className="text-lg font-bold text-gray-900">
                      {sentiment.bullish > 50 ? 'Strong Buy Signal' : sentiment.bearish > 40 ? 'Caution Advised' : 'Mixed Signals'}
                    </p>
                    <p className="text-xs text-purple-600 mt-2">Based on community analysis and market indicators</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}