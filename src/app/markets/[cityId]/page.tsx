'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ArrowLeft, 
  ArrowRight,
  ArrowUpRight, 
  ArrowDownRight, 
  Building2, 
  Home, 
  MapPin, 
  DollarSign, 
  TrendingUp,
  TrendingDown,
  Share2,
  Heart,
  Download,
  FileText
} from 'lucide-react';
import { mockTransactions } from '@/lib/mockData';
import { cityProperties } from '@/data/cityProperties';

// City index interface matching the markets page
interface CityIndex {
  id: string;
  name: string;
  symbol: string;
  location: string;
  city: string;
  type: string;
  currentPrice: number;
  availableShares: number;
  priceChange24h: number;
  propertyCount: number;
  expectedYield: number;
  estimatedIRR: number;
  aum: number;
  high24h?: number;
  low24h?: number;
  volume24h?: number;
  description?: string;
}

// Mock cities data matching the markets page
const mockCities: CityIndex[] = [
  {
    id: 'mumbai',
    name: 'Mumbai Real Estate Index',
    symbol: 'MREI',
    location: 'Mumbai, Maharashtra',
    city: 'Mumbai',
    type: 'Index',
    currentPrice: 850000,
    availableShares: 5000,
    priceChange24h: 2.4,
    propertyCount: 3,
    expectedYield: 8.2,
    estimatedIRR: 12.5,
    aum: 2500000000
  },
  {
    id: 'hyderabad',
    name: 'Hyderabad Real Estate Index',
    symbol: 'HREI',
    location: 'Hyderabad, Telangana',
    city: 'Hyderabad',
    type: 'Index',
    currentPrice: 670000,
    availableShares: 7500,
    priceChange24h: 1.97,
    propertyCount: 3,
    expectedYield: 7.8,
    estimatedIRR: 12.1,
    aum: 1800000000
  },
  {
    id: 'bangalore',
    name: 'Bangalore Real Estate Index',
    symbol: 'BREI',
    location: 'Bangalore, Karnataka',
    city: 'Bangalore',
    type: 'Index',
    currentPrice: 773333,
    availableShares: 6000,
    priceChange24h: 1.8,
    propertyCount: 3,
    expectedYield: 8.5,
    estimatedIRR: 13.2,
    aum: 2200000000
  },
  {
    id: 'delhi',
    name: 'Delhi Real Estate Index',
    symbol: 'DREI',
    location: 'Delhi NCR',
    city: 'Delhi',
    type: 'Index',
    currentPrice: 920000,
    availableShares: 4500,
    priceChange24h: 2.1,
    propertyCount: 3,
    expectedYield: 9.1,
    estimatedIRR: 14.3,
    aum: 3000000000
  },
  {
    id: 'pune',
    name: 'Pune Real Estate Index',
    symbol: 'PREI',
    location: 'Pune, Maharashtra',
    city: 'Pune',
    type: 'Index',
    currentPrice: 540000,
    availableShares: 8700,
    priceChange24h: 2,
    propertyCount: 3,
    expectedYield: 8.5,
    estimatedIRR: 12.9,
    aum: 1500000000
  }
];
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useState, useEffect } from 'react';

interface CityDetailsProps {
  params: Promise<{ cityId: string }>;
}

// Client component that handles the state and effects
function CityDetailsClient({ cityId }: { cityId: string }) {
  const router = useRouter();
  const [city, setCity] = useState<CityIndex | null>(null);
  const [cityPropertiesList, setCityPropertiesList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Debug: Log the cityId
  console.log('CITY ID IN CLIENT:', cityId);
  const [activeTab, setActiveTab] = useState('overview');
  const [favorite, setFavorite] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // City images object
  const cityImages: Record<string, string[]> = {
    'mumbai': [
      'https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1600607687644-c8f38a9f3ed5?auto=format&fit=crop&w=1080&q=80'
    ],
    'hyderabad': [
      'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1080&q=80'
    ],
    'bangalore': [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1080&q=80'
    ],
    'delhi': [
      'https://images.unsplash.com/photo-1577970890880-7895f4b6f85f?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1080&q=80'
    ],
    'pune': [
      'https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1080&q=80',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1080&q=80'
    ]
  };

  // Simulate API fetch
  useEffect(() => {
    const timer = setTimeout(() => {
      console.log('=== DEBUG INFO ===');
      console.log('cityId:', cityId);
      console.log('mockCities available:', mockCities.length);
      console.log('mockCities IDs:', mockCities.map(c => c.id));
      console.log('cityProperties keys:', Object.keys(cityProperties));
      
      const foundCity = mockCities.find((c: CityIndex) => c.id === cityId);
      console.log('Found city:', foundCity);
      
      if (!foundCity) {
        console.error('City not found! Available IDs:', mockCities.map(c => c.id));
      }
      
      const propertiesInCity = cityProperties[cityId as keyof typeof cityProperties] || [];
      console.log('Properties found:', propertiesInCity.length);
      
      setCity(foundCity || null);
      setCityPropertiesList(propertiesInCity);
      setLoading(false);
    }, 800); // Simulate network delay

    return () => clearTimeout(timer);
  }, [cityId]);

  if (loading) {
    return <CityDetailsSkeleton />;
  }

  if (!city) {
    return (
      <div className="min-h-screen bg-white p-8 flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4 text-foreground">City Not Found</h1>
        <p className="text-muted-foreground mb-6">The city you're looking for doesn't exist or has been removed.</p>
        <Button 
          onClick={() => router.push('/markets')} 
          className="bg-purple-600 hover:bg-purple-700 text-white"
        >
          Back to Markets
        </Button>
      </div>
    );
  }

  // Get images for the current city
  const images = cityImages[city.id] || cityImages['mumbai'];
  
  const nextImage = () => {
    setCurrentImageIndex((prevIndex) => 
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    );
  };
  
  const prevImage = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    );
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };
  
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: city.name,
        text: `Check out ${city.name} Real Estate Index on Ryzer - ${city.location}`,
        url: globalThis.location.href,
      }).catch(console.error);
    } else {
      // Fallback for browsers that don't support Web Share API
      (globalThis as any).clipboard.writeText(globalThis.location.href);
      alert('Link copied to clipboard!');
    }
  };
  
  const handleAddToWatchlist = () => {
    setFavorite(!favorite);
    // Here you would typically make an API call to update the user's watchlist
  };
  
  const cityTransactions = mockTransactions.filter(tx => 
    cityPropertiesList.some(prop => prop.symbol === tx.symbol)
  );

  return (
    <div className="min-h-screen bg-white p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header with Back Button */}
        <Button 
          variant="ghost" 
          className="text-muted-foreground hover:text-foreground hover:bg-accent mb-6"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Cities
        </Button>

        {/* City Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{city.name}</h1>
            <div className="flex items-center text-gray-500 mt-1">
              <MapPin className="w-4 h-4 mr-1.5" />
              <span>{city.location}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center gap-2"
              onClick={handleShare}
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </Button>
            <Button 
              variant={favorite ? "default" : "outline"} 
              size="sm" 
              className="flex items-center gap-2"
              onClick={handleAddToWatchlist}
            >
              <Heart className={`w-4 h-4 ${favorite ? 'fill-white' : ''}`} />
              <span>{favorite ? 'Saved' : 'Save'}</span>
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - City Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* City Image */}
            <div className="relative rounded-xl overflow-hidden bg-gray-100 aspect-[4/3]">
              {images.length > 0 && (
                <Image
                  src={images[currentImageIndex]}
                  alt={`${city.name} - ${currentImageIndex + 1} of ${images.length}`}
                  fill
                  className="object-cover"
                  priority
                />
              )}
              
              {/* Navigation Arrows */}
              {images.length > 1 && (
                <>
                  <button 
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-900 p-2 rounded-full shadow-md transition-all"
                    aria-label="Previous image"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-900 p-2 rounded-full shadow-md transition-all"
                    aria-label="Next image"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Image Counter */}
              {images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs px-3 py-1 rounded-full">
                  {currentImageIndex + 1} / {images.length}
                </div>
              )}
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="market">Market Data</TabsTrigger>
                <TabsTrigger value="transactions">Transactions</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                {/* City Information */}
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-2xl">City Overview</CardTitle>
                    <CardDescription>Details about the real estate market in {city.name}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-muted rounded-lg">
                          <MapPin className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground mb-1">Location</p>
                          <p className="text-foreground">{city.location}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-muted rounded-lg">
                          <Building2 className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground mb-1">Description</p>
                          <p className="text-foreground">
                            {city.description || 
                              `The ${city.name} Real Estate Index tracks the performance of premium properties in ${city.city}. ` + 
                              'This index provides diversified exposure to the city\'s vibrant real estate market, ' +
                              'including residential, commercial, and hospitality assets.'}
                          </p>
                        </div>
                      </div>

                      {/* Listed Assets Grid */}
                      <div>
                        <h4 className="text-lg font-semibold mb-4">Listed Assets ({cityPropertiesList.length})</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {cityPropertiesList.map((prop) => (
                            <Card key={prop.id} className="p-4 hover:shadow-md transition-shadow">
                              <Image
                                src={prop.images?.[0] || '/placeholder-property.jpg'}
                                alt={prop.name}
                                width={300}
                                height={200}
                                className="w-full h-40 object-cover rounded-lg mb-3"
                              />
                              <h5 className="font-medium text-foreground">{prop.name}</h5>
                              <p className="text-sm text-muted-foreground mb-2">{prop.type}</p>
                              <p className="text-lg font-semibold">{formatCurrency(prop.currentPrice)}</p>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="mt-2 w-full"
                                onClick={() => router.push(`/property/${prop.id}`)}
                              >
                                View Details
                              </Button>
                            </Card>
                          ))}
                        </div>
                        {cityPropertiesList.length === 0 && (
                          <div className="text-center py-12">
                            <p className="text-muted-foreground">No assets listed in this city yet.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Market Stats */}
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-2xl">Market Statistics</CardTitle>
                    <CardDescription>Key metrics for {city.name} Real Estate Index</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { 
                          label: 'Index Value', 
                          value: formatCurrency(city.currentPrice), 
                          icon: <DollarSign className="w-4 h-4 text-muted-foreground" />,
                          change: city.priceChange24h
                        },
                        { 
                          label: '24h High', 
                          value: formatCurrency(city.high24h || city.currentPrice * 1.02),
                          icon: <TrendingUp className="w-4 h-4 text-muted-foreground" />
                        },
                        { 
                          label: '24h Low', 
                          value: formatCurrency(city.low24h || city.currentPrice * 0.98),
                          icon: <TrendingDown className="w-4 h-4 text-muted-foreground" />
                        },
                        { 
                          label: '24h Volume', 
                          value: city.volume24h ? `₹${(city.volume24h / 10000000).toFixed(1)}Cr` : '₹0',
                          icon: <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
                        },
                        { 
                          label: 'AUM', 
                          value: city.aum ? `₹${(city.aum / 10000000).toFixed(1)}Cr` : 'N/A',
                          icon: <Building2 className="w-4 h-4 text-muted-foreground" />
                        },
                        { 
                          label: 'Total Assets', 
                          value: city.propertyCount?.toLocaleString() || '0',
                          icon: <Home className="w-4 h-4 text-muted-foreground" />
                        }
                      ].map((stat, index) => (
                        <div key={`stat-${stat.label.replaceAll(/\s+/g, '-').toLowerCase()}`} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-background rounded-lg">
                              {stat.icon}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                              <p className="text-lg font-semibold text-foreground">{stat.value}</p>
                            </div>
                          </div>
                          {stat.change !== undefined && (
                            <span className={`text-sm font-medium ${
                              stat.change >= 0 ? 'text-purple-500' : 'text-red-500'
                            }`}>
                              {stat.change >= 0 ? '+' : ''}{stat.change.toFixed(2)}%
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Market Data Tab */}
              <TabsContent value="market" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Index Performance</CardTitle>
                    <CardDescription>30-day index performance for {city.name}</CardDescription>
                  </CardHeader>
                  <CardContent className="h-80">
                    <div className="h-full flex items-center justify-center bg-muted/30 rounded-lg">
                      <p className="text-muted-foreground">Index chart will be displayed here</p>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Key Metrics</CardTitle>
                    <CardDescription>Financial and performance indicators for the city index</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        { label: 'Expected Yield', value: `${city.expectedYield}%` },
                        { label: 'Estimated IRR', value: `${city.estimatedIRR}%` },
                        { label: 'ROI (1Y)', value: '12.4%' },
                        { label: 'Market Growth', value: '8.2%' },
                        { label: 'Total AUM', value: formatCurrency(city.aum) },
                        { label: 'Asset Diversity', value: `${city.propertyCount} properties` }
                      ].map((metric, index) => (
                        <div key={`metric-${metric.label.replaceAll(/\s+/g, '-').toLowerCase()}`} className="p-4 bg-muted/30 rounded-lg">
                          <p className="text-sm text-muted-foreground">{metric.label}</p>
                          <p className="text-lg font-semibold">{metric.value}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Transactions Tab */}
              <TabsContent value="transactions" className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle>Recent Transactions</CardTitle>
                        <CardDescription>Latest trades in {city.name} assets</CardDescription>
                      </div>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Download className="w-4 h-4" />
                        <span>Export</span>
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {cityTransactions.length > 0 ? (
                      <div className="border rounded-lg overflow-hidden">
                        <div className="grid grid-cols-12 bg-muted/50 p-3 text-sm font-medium text-muted-foreground">
                          <div className="col-span-3">Date</div>
                          <div className="col-span-3">Type</div>
                          <div className="col-span-2 text-right">Price</div>
                          <div className="col-span-2 text-right">Amount</div>
                          <div className="col-span-2 text-right">Total</div>
                        </div>
                        {cityTransactions.map((tx) => (
                          <div key={tx.id} className="grid grid-cols-12 p-3 text-sm border-t">
                            <div className="col-span-3">
                              {new Date(tx.date).toLocaleDateString()}
                            </div>
                            <div className="col-span-3">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                tx.type === 'Buy' ? 'bg-purple-100 text-purple-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {tx.type}
                              </span>
                            </div>
                            <div className="col-span-2 text-right">
                              ₹{tx.price?.toLocaleString() || 'N/A'}
                            </div>
                            <div className="col-span-2 text-right">
                              {tx.amount.toLocaleString()}
                            </div>
                            <div className="col-span-2 text-right font-medium">
                              ₹{tx.total.toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <p className="text-muted-foreground">No transactions found for this city</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Documents Tab */}
              <TabsContent value="documents" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>City Documents</CardTitle>
                    <CardDescription>Market reports and legal documents for {city.name}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {[
                        { name: 'City Market Report Q3 2025', type: 'PDF', size: '2.4 MB', date: '2025-10-15' },
                        { name: 'Index Methodology', type: 'PDF', size: '1.8 MB', date: '2025-10-10' },
                        { name: 'Financial Statements Q3 2025', type: 'XLSX', size: '3.1 MB', date: '2025-10-01' },
                        { name: 'Regulatory Compliance', type: 'PDF', size: '4.2 MB', date: '2025-09-20' },
                        { name: 'Asset Valuation Report', type: 'DOCX', size: '1.5 MB', date: '2025-09-15' },
                      ].map((doc, index) => (
                        <div key={`doc-${doc.name.replaceAll(/\s+/g, '-').toLowerCase()}`} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-muted rounded-lg">
                              <FileText className="w-5 h-5 text-muted-foreground" />
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{doc.name}</p>
                              <p className="text-sm text-muted-foreground">{doc.type} • {doc.size} • {doc.date}</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
          
          {/* Right Column - Trading Card */}
          <div className="lg:col-span-1 lg:sticky lg:top-6 h-fit">
            <Card className="border border-gray-200 overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-purple-600 to-purple-700 p-6 text-white">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold mb-1">{city.name} Index</h2>
                    <p className="text-purple-100">{city.symbol}</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-white/80 hover:bg-white/10 hover:text-white"
                    onClick={handleAddToWatchlist}
                  >
                    <Heart className={`w-5 h-5 ${favorite ? 'fill-current' : ''}`} />
                  </Button>
                </div>

                <div className="mt-6">
                  <p className="text-sm text-purple-100 mb-1">Current Index Value</p>
                  <div className="flex items-end justify-between">
                    <p className="text-3xl font-bold">
                      {formatCurrency(city.currentPrice)}
                    </p>
                    {city.priceChange24h !== undefined && (
                      <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-sm font-medium ${
                        city.priceChange24h >= 0 ? 'bg-white/10' : 'bg-white/5'
                      }`}>
                        {city.priceChange24h >= 0 ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4" />
                        )}
                        {city.priceChange24h >= 0 ? '+' : ''}{city.priceChange24h.toFixed(2)}%
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">AUM</span>
                    <span className="font-medium text-foreground">
                      {city.aum ? `₹${(city.aum / 10000000).toFixed(1)}Cr` : 'N/A'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Total Assets</span>
                    <span className="font-medium text-foreground">
                      {city.propertyCount?.toLocaleString() || '0'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Expected Yield</span>
                    <span className="font-medium text-foreground">
                      {city.expectedYield}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Est. IRR</span>
                    <span className="font-medium text-foreground">{city.estimatedIRR}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Index Type</span>
                    <span className="font-medium text-foreground">Real Estate</span>
                  </div>
                </div>
              </div>

              <Button 
                className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white h-12 text-base font-semibold mb-3 shadow-md hover:shadow-lg transition-all"
                onClick={() => router.push(`/trade?cityId=${city.id}`)}
              >
                <Building2 className="w-5 h-5 mr-2" />
                Invest Now
              </Button>

              <Button 
                variant="outline" 
                className="w-full border-border hover:bg-accent h-12 text-foreground"
                onClick={() => router.push('/markets')}
              >
                View All Cities
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// Skeleton Loader Component
function CityDetailsSkeleton() {
  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Back Button Skeleton */}
        <Skeleton className="h-9 w-32 mb-6" />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column Skeleton */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Skeleton */}
            <Skeleton className="h-96 w-full rounded-lg" />
            
            {/* City Info Skeleton */}
            <div className="space-y-6">
              <Skeleton className="h-8 w-48 mb-4" />
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/5" />
              </div>
              
              <div className="grid grid-cols-3 gap-4 pt-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={`skeleton-asset-${i}`} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-6 w-20" />
                  </div>
                ))}
              </div>
            </div>
            {/* Market Stats Skeleton */}
            <div>
              <Skeleton className="h-8 w-48 mb-4" />
              <div className="grid grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={`skeleton-metric-${i}`} className="h-20 w-full rounded-lg" />
                ))}
              </div>
            </div>
          </div>

</div>
          
          {/* Right Column Skeleton */}
          <div className="space-y-6">
            <Skeleton className="h-96 w-full rounded-lg" />
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
        </div>
      </div>
    
  );
}

// Async page component that awaits params and passes to client component
export default async function CityDetailsPage({ params }: CityDetailsProps) {
  const resolvedParams = await params;
  const cityId = resolvedParams.cityId;
  
  console.log('RESOLVED PARAMS:', resolvedParams);
  console.log('CITY ID IN PAGE:', cityId);
  
  return <CityDetailsClient cityId={cityId} />;
}