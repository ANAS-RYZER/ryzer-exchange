import { mockProperties, Property } from '@/lib/mockData';

export type CitySentiment = 'bullish' | 'bearish' | 'neutral';

export interface CityEconomicIndicators {
  gdpGrowth: number;
  rentalYield: number;
  occupancyRate: number;
  constructionActivity: number;
  sentiment: CitySentiment;
}

export interface CityIndexHistoryPoint {
  date: string; // ISO date string
  value: number;
  volume: number;
  sentiment: CitySentiment;
}

export interface CityNewsEvent {
  id: string;
  city: string;
  title: string;
  summary: string;
  impact: 'positive' | 'neutral' | 'negative';
  date: string;
  source: string;
  link?: string;
}

export interface CityIndex {
  id: string;
  city: string;
  name: string;
  currentPrice: number;
  priceChange24h: number;
  priceChange7d: number;
  priceChange30d: number;
  volume24h: number;
  marketCap: number;
  propertyCount: number;
  weightedPropertyValue: number;
  weightBreakdown: Record<Property['type'], number>;
  economicIndicators: CityEconomicIndicators;
  properties: string[];
  updatedAt: string;
}

const PROPERTY_TYPE_WEIGHTS: Record<Property['type'], number> = {
  Residential: 1,
  Commercial: 1.15,
  Holiday: 1.05,
  Hotels: 1.1,
};

const DEFAULT_ECONOMIC_INDICATORS: CityEconomicIndicators = {
  gdpGrowth: 6.2,
  rentalYield: 4.5,
  occupancyRate: 82,
  constructionActivity: 58,
  sentiment: 'neutral',
};

const CITY_ECONOMIC_BASELINES: Record<string, Partial<CityEconomicIndicators>> = {
  Mumbai: { gdpGrowth: 7.4, occupancyRate: 88, sentiment: 'bullish' },
  'New Delhi': { gdpGrowth: 7, rentalYield: 5.1, sentiment: 'bullish' },
  Goa: { rentalYield: 6.3, occupancyRate: 79, sentiment: 'bullish' },
  Bengaluru: { gdpGrowth: 8.1, occupancyRate: 86, sentiment: 'bullish' },
  Hyderabad: { gdpGrowth: 8.4, rentalYield: 5.4, sentiment: 'bullish' },
  Pune: { rentalYield: 5.2, sentiment: 'neutral' },
  Jaipur: { occupancyRate: 74, sentiment: 'neutral' },
  Ahmedabad: { gdpGrowth: 6.5, constructionActivity: 62, sentiment: 'neutral' },
  Chennai: { rentalYield: 5.0, sentiment: 'neutral' },
  Kolkata: { rentalYield: 4.2, sentiment: 'bearish' },
};

const getEconomicIndicators = (city: string): CityEconomicIndicators => {
  return {
    ...DEFAULT_ECONOMIC_INDICATORS,
    ...CITY_ECONOMIC_BASELINES[city],
  };
};

const calculateWeightedPropertyValue = (properties: Property[]) => {
  return properties.reduce((sum, property) => {
    const weight = PROPERTY_TYPE_WEIGHTS[property.type] ?? 1;
    return sum + property.currentPrice * weight;
  }, 0);
};

const calculateWeightBreakdown = (properties: Property[]): Record<Property['type'], number> => {
  const totals: Record<Property['type'], number> = {
    Residential: 0,
    Commercial: 0,
    Holiday: 0,
    Hotels: 0,
  };

  properties.forEach((property) => {
    totals[property.type] += PROPERTY_TYPE_WEIGHTS[property.type];
  });

  const totalWeight = Object.values(totals).reduce((sum, value) => sum + value, 0) || 1;

  return Object.fromEntries(
    Object.entries(totals).map(([type, value]) => [type, Number(((value / totalWeight) * 100).toFixed(2))])
  ) as Record<Property['type'], number>;
};

const calculatePriceChange = (properties: Property[], days: number) => {
  const total = properties.reduce((sum, property) => sum + property.totalValue, 0) || 1;
  const weightedChange = properties.reduce((sum, property) => {
    const base = property.priceChange24h;
    const adjusted = base * (PROPERTY_TYPE_WEIGHTS[property.type] ?? 1);
    return sum + adjusted * (property.totalValue / total);
  }, 0);
  const volatilityMultiplier = Math.max(0.4, Math.min(1.2, properties.length / 5));
  return Number((weightedChange * volatilityMultiplier * (days / 7)).toFixed(2));
};

const generateHistory = (cityId: string, baseValue: number, sentiment: CitySentiment, days = 120): CityIndexHistoryPoint[] => {
  const history: CityIndexHistoryPoint[] = [];
  let value = baseValue * (0.92 + Math.random() * 0.16);
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const drift = sentiment === 'bullish' ? 0.001 : sentiment === 'bearish' ? -0.001 : 0;
    const shock = (Math.random() - 0.5) * 0.02;
    value = Math.max(value * (1 + drift + shock), baseValue * 0.65);
    history.push({
      date: date.toISOString(),
      value: Number(value.toFixed(2)),
      volume: Math.round(500000 + Math.random() * 1500000),
      sentiment,
    });
  }
  return history;
};

const CITY_NEWS_TEMPLATES: Omit<CityNewsEvent, 'id' | 'city' | 'date'>[] = [
  {
    title: 'Infrastructure upgrade boosts investor sentiment',
    summary: 'Local authorities announced a major infrastructure plan improving connectivity and utilities, signaling strong support for upcoming developments.',
    impact: 'positive',
    source: 'Economic Times',
  },
  {
    title: 'Luxury rental demand hits new high',
    summary: 'Premium rental yields surpassed quarterly forecasts as corporate housing demand accelerates, tightening inventory and pushing asset values higher.',
    impact: 'positive',
    source: 'Mint Real Estate',
  },
  {
    title: 'Developers caution about rising construction costs',
    summary: 'Construction material inflation adds near-term pressure on margins, prompting phased releases and selective launches across prime corridors.',
    impact: 'neutral',
    source: 'Financial Express',
  },
  {
    title: 'Tourism-linked assets experience seasonal slowdown',
    summary: 'Holiday rentals saw softer bookings this month amid monsoon disruptions, though forward bookings for the festive period remain resilient.',
    impact: 'negative',
    source: 'Hospitality Insights',
  },
];

const generateCityNews = (city: string): CityNewsEvent[] => {
  return CITY_NEWS_TEMPLATES.map((template, idx) => ({
    ...template,
    id: `${city}-news-${idx + 1}`,
    city,
    date: new Date(Date.now() - idx * 86400000).toISOString(),
  }));
};

const groupPropertiesByCity = (properties: Property[]) =>
  properties.reduce<Record<string, Property[]>>((acc, property) => {
    acc[property.city] = acc[property.city] || [];
    acc[property.city].push(property);
    return acc;
  }, {});

const buildCityIndices = (properties: Property[]): CityIndex[] => {
  const grouped = groupPropertiesByCity(properties);
  return Object.entries(grouped).map(([city, cityProperties], index) => {
    const weightedPropertyValue = calculateWeightedPropertyValue(cityProperties);
    const economicIndicators = getEconomicIndicators(city);
    const priceChange24h = calculatePriceChange(cityProperties, 1);
    const priceChange7d = calculatePriceChange(cityProperties, 7);
    const priceChange30d = calculatePriceChange(cityProperties, 30) * 0.8;

    return {
      id: `city-index-${index + 1}`,
      city,
      name: `${city} Real Estate Index`,
      currentPrice: Number((weightedPropertyValue / 1000000).toFixed(2)),
      priceChange24h,
      priceChange7d,
      priceChange30d,
      volume24h: Math.round(weightedPropertyValue * 0.015),
      marketCap: Math.round(weightedPropertyValue * 2.5),
      propertyCount: cityProperties.length,
      weightedPropertyValue,
      weightBreakdown: calculateWeightBreakdown(cityProperties),
      economicIndicators,
      properties: cityProperties.map((property) => property.id),
      updatedAt: new Date().toISOString(),
    };
  });
};

export const mockCityIndices: CityIndex[] = buildCityIndices(mockProperties);

export const mockCityIndexHistory: Record<string, CityIndexHistoryPoint[]> = Object.fromEntries(
  mockCityIndices.map((cityIndex) => [
    cityIndex.id,
    generateHistory(cityIndex.id, cityIndex.currentPrice, cityIndex.economicIndicators.sentiment),
  ])
);

export const mockCityNews: Record<string, CityNewsEvent[]> = Object.fromEntries(
  mockCityIndices.map((cityIndex) => [cityIndex.id, generateCityNews(cityIndex.city)])
);

export const getCityIndexById = (cityIndexId: string): CityIndex | undefined =>
  mockCityIndices.find((index) => index.id === cityIndexId);

export const getCityIndexByCityName = (cityName: string): CityIndex | undefined =>
  mockCityIndices.find((index) => index.city.toLowerCase() === cityName.toLowerCase());

export const getCityProperties = (cityIndex: CityIndex): Property[] =>
  mockProperties.filter((property) => cityIndex.properties.includes(property.id));
