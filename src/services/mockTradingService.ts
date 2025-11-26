import { format, subDays } from 'date-fns';

// Dynamic USDT to KES exchange rate with realistic fluctuations
let USDT_TO_KES_RATE = 150; // Starting rate: 1 USDT = 150 KES

// Simulate real-time exchange rate updates every 5 minutes (±1% fluctuation)
setInterval(() => {
  const fluctuation = 1 + (Math.random() * 0.02 - 0.01);
  USDT_TO_KES_RATE = Number(
    Math.max(140, Math.min(160, USDT_TO_KES_RATE * fluctuation)).toFixed(2)
  );
}, 5 * 60 * 1000);

export const getUsdtToKesRate = (): number => USDT_TO_KES_RATE;

export type PricePoint = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export interface Property {
  id: number;
  symbol: string;
  name: string;
  type: string;
  currentPrice: number;
  priceChange24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  volume24hKES: number;
  marketCap: number;
  marketCapKES: number;
  priceHistory: PricePoint[];
  description: string;
  location: string;
  yearBuilt: number;
  totalSupply: number;
  availableSupply: number;
  lastUpdated: Date;
}

type OrderBookEntry = {
  price: number;
  amount: number;
  total: number;
};

type RecentTrade = {
  id: string;
  price: number;
  amount: number;
  time: string;
  type: 'buy' | 'sell';
};

type OrderBook = {
  asks: OrderBookEntry[];
  bids: OrderBookEntry[];
};

const propertyTypes = [
  { type: 'Residential', description: 'Residential properties including apartments and houses' },
  { type: 'Commercial', description: 'Office buildings and business spaces' },
  { type: 'Retail', description: 'Shopping malls and retail spaces' },
  { type: 'Industrial', description: 'Warehouses and manufacturing facilities' },
  { type: 'Hospitality', description: 'Hotels and resorts' }
] as const;

const locations = [
  'Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret',
  'Thika', 'Malindi', 'Kitale', 'Kakamega', 'Kisii'
] as const;

const propertyNames = [
  'Sunset Villas', 'Downtown Plaza', 'Riverside Residences', 'Tech Park', 'Lakeside Estates',
  'Mountain View', 'Ocean Breeze', 'Green Valley', 'Golden Heights', 'Pinecrest'
] as const;

const generatePriceHistory = (days: number, basePrice: number): PricePoint[] => {
  const history: PricePoint[] = [];
  let lastClose = basePrice;
  const now = new Date();

  for (let i = 0; i < days * 24; i++) {
    const timestamp = subDays(now, days - i / 24);

    const change = (Math.random() - 0.5) * 0.01;
    const volatility = 0.01;
    const randomChange = (Math.random() * 2 - 1) * volatility;
    const close = Math.max(0.01, lastClose * (1 + change + randomChange));

    const open = i === 0 ? basePrice : lastClose;
    const high = Math.max(open, close) * (1 + Math.random() * 0.01);
    const low = Math.min(open, close) * (1 - Math.random() * 0.01);

    let volume = 1000 + Math.sin(i / 10) * 500;
    volume = Math.max(100, volume * (0.8 + Math.random() * 0.4));
    if (Math.random() > 0.95) volume *= 3 + Math.random() * 5;

    history.push({
      date: timestamp.toISOString(),
      open: Number(open.toFixed(4)),
      high: Number(high.toFixed(4)),
      low: Number(low.toFixed(4)),
      close: Number(close.toFixed(4)),
      volume: Math.round(volume)
    });

    lastClose = close;
  }

  return history;
};

const generateProperty = (id: number): Property => {
  const propertyType = propertyTypes[Math.floor(Math.random() * propertyTypes.length)];
  const location = locations[Math.floor(Math.random() * locations.length)];

  let basePrice = 100;
  switch (propertyType.type) {
    case 'Residential': basePrice = 80 + Math.random() * 120; break;
    case 'Commercial': basePrice = 150 + Math.random() * 300; break;
    case 'Retail': basePrice = 100 + Math.random() * 200; break;
    case 'Industrial': basePrice = 50 + Math.random() * 150; break;
    case 'Hospitality': basePrice = 120 + Math.random() * 250; break;
  }

  const priceHistory = generatePriceHistory(30, basePrice);
  const last24h = priceHistory.slice(-24);
  const currentPrice = last24h.at(-1)!.close;
  const previousPrice = priceHistory.at(-25)?.close ?? currentPrice;
  const priceChange24h = ((currentPrice - previousPrice) / previousPrice) * 100;

  const high24h = Math.max(...last24h.map(p => p.high));
  const low24h = Math.min(...last24h.map(p => p.low));
  const volume24h = last24h.reduce((sum, p) => sum + p.volume, 0);

  const totalSupply = 1_000_000 + Math.floor(Math.random() * 5_000_000);
  const availableSupply = Math.floor(totalSupply * (0.6 + Math.random() * 0.3));
  const marketCap = currentPrice * totalSupply;

  return {
    id,
    symbol: `PROP${id}`,
    name: `${propertyType.type} ${location} #${id}`,
    type: propertyType.type,
    currentPrice: Number(currentPrice.toFixed(4)),
    priceChange24h: Number(priceChange24h.toFixed(2)),
    high24h: Number(high24h.toFixed(4)),
    low24h: Number(low24h.toFixed(4)),
    volume24h: Math.round(volume24h),
    volume24hKES: Math.round(volume24h * USDT_TO_KES_RATE),
    marketCap: Math.round(marketCap),
    marketCapKES: Math.round(marketCap * USDT_TO_KES_RATE),
    priceHistory,
    description: `A premium ${propertyType.type.toLowerCase()} property in ${location}. ${propertyType.description}`,
    location,
    yearBuilt: 2005 + Math.floor(Math.random() * 18),
    totalSupply,
    availableSupply,
    lastUpdated: new Date()
  };
};

export const generateProperties = (count: number): Property[] => {
  return Array.from({ length: count }, (_, i) => generateProperty(i + 1));
};

export const generateOrderBook = (currentPrice: number): OrderBook => {
  const asks: OrderBookEntry[] = [];
  const bids: OrderBookEntry[] = [];

  for (let i = 1; i <= 10; i++) {
    const askPrice = Number((currentPrice * (1 + 0.005 * i)).toFixed(4));
    const bidPrice = Number((currentPrice * (1 - 0.005 * i)).toFixed(4));
    const amount = Number(((Math.random() * 500 + 50) / i).toFixed(4));

    asks.push({
      price: askPrice,
      amount,
      total: Number((askPrice * amount).toFixed(2))
    });

    bids.push({
      price: bidPrice,
      amount,
      total: Number((bidPrice * amount).toFixed(2))
    });
  }

  return {
    asks: [...asks].sort((a, b) => a.price - b.price),
    bids: [...bids].sort((a, b) => b.price - a.price)
  };
};

export const generateRecentTrades = (currentPrice: number, count = 20): RecentTrade[] => {
  const trades: RecentTrade[] = [];
  const now = Date.now();
  let lastPrice = currentPrice;

  for (let i = 0; i < count; i++) {
    const minutesAgo = Math.pow(Math.random(), 2) * 1440;
    const time = new Date(now - minutesAgo * 60_000);
    const type = Math.random() > 0.5 ? 'buy' : 'sell';

    const change = (Math.random() - 0.5) * 0.01;
    let price = lastPrice * (1 + change);
    if (Math.random() > 0.8) price *= 1 + (Math.random() * 0.01 - 0.005);

    price = Math.max(currentPrice * 0.98, Math.min(currentPrice * 1.02, price));
    const amount = Number(Math.pow(10, Math.random() * 4).toFixed(4));

    trades.push({
      id: `trade-${now}-${i}`,
      price: Number(price.toFixed(4)),
      amount,
      time: format(time, 'HH:mm:ss'),
      type
    });

    lastPrice = price;
  }

  return trades.sort((a, b) => b.time.localeCompare(a.time));
};

export const generateWatchlist = (properties: Property[]) => {
  return properties.slice(0, 5).map(p => ({
    id: p.id,
    symbol: p.symbol,
    name: p.name,
    price: p.currentPrice,
    change: p.priceChange24h,
    isWatched: true
  }));
};

export const simulatePriceUpdate = (currentPrice: number, volatility = 0.01): number => {
  const drift = 0.0001;
  const random = (Math.random() * 2 - 1) * volatility;
  const newPrice = currentPrice * Math.exp(drift + random);
  const noise = (Math.random() * 0.002 - 0.001) * currentPrice;

  return Math.max(0.01, Number((newPrice + noise).toFixed(4)));
};

export const executeTrade = (
  orderBook: OrderBook,
  type: 'buy' | 'sell',
  amount: number,
  price?: number
): {
  filledAmount: number;
  avgPrice: number;
  remainingAmount: number;
  orderBook: OrderBook;
} => {
  const updatedOrderBook = structuredClone(orderBook);
  let remainingAmount = amount;
  let totalValue = 0;

  if (price !== undefined) {
    const newOrder: OrderBookEntry = {
      price,
      amount: remainingAmount,
      total: Number((price * remainingAmount).toFixed(2))
    };

    if (type === 'buy') {
      updatedOrderBook.bids.push(newOrder);
      updatedOrderBook.bids.sort((a, b) => b.price - a.price);
    } else {
      updatedOrderBook.asks.push(newOrder);
      updatedOrderBook.asks.sort((a, b) => a.price - b.price);
    }

    return { filledAmount: 0, avgPrice: 0, remainingAmount, orderBook: updatedOrderBook };
  }

  const orders = type === 'buy' ? updatedOrderBook.asks : updatedOrderBook.bids;

  for (let i = 0; i < orders.length && remainingAmount > 0; i++) {
    const order = orders[i];
    const fillAmount = Math.min(remainingAmount, order.amount);

    totalValue += fillAmount * order.price;
    remainingAmount -= fillAmount;
    order.amount = Number((order.amount - fillAmount).toFixed(4));

    if (order.amount <= 0.0001) {
      orders.splice(i, 1);
      i--;
    }
  }

  const filledAmount = amount - remainingAmount;
  const avgPrice = filledAmount > 0 ? Number((totalValue / filledAmount).toFixed(4)) : 0;

  return { filledAmount, avgPrice, remainingAmount, orderBook: updatedOrderBook };
};

// Currency conversion helpers
export const usdtToKes = (usdt: number): number => Number((usdt * USDT_TO_KES_RATE).toFixed(2));
export const kesToUsdt = (kes: number): number => Number((kes / USDT_TO_KES_RATE).toFixed(6));