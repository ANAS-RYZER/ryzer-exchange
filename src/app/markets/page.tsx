"use client";
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Search, ArrowLeft, ArrowRight, Building2, TrendingUp, MapPin, X, ExternalLink } from 'lucide-react';
import { cityProperties } from '@/data/cityProperties';

// Indian City Index Data
interface CityIndex {
  id: string;
  name: string;
  symbol: string;
  location: string;
  city: string;
  type: 'Index';
  currentPrice: number;
  availableShares: number;
  priceChange24h: number;
  propertyCount: number;
  expectedYield: number;
  estimatedIRR: number;
  aum: number;
}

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
    propertyCount: cityProperties.mumbai.length,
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
    propertyCount: cityProperties.hyderabad.length,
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
    propertyCount: cityProperties.bangalore.length,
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
    propertyCount: cityProperties.delhi.length,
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
    currentPrice: 580000,
    availableShares: 8000,
    priceChange24h: 1.5,
    propertyCount: cityProperties.pune.length,
    expectedYield: 7.2,
    estimatedIRR: 11.8,
    aum: 1500000000
  }
];

interface CityIndexExtended extends CityIndex {
  availableTokens: number;
  tokenSymbol: string;
  currency: string;
}

export default function IndianCityIndices() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState<Record<string, number>>({});
  const [mounted, setMounted] = useState(false);
  const [autoRotate, setAutoRotate] = useState<Record<string, NodeJS.Timeout>>({});
  const hasActiveFilters = !!searchQuery;

  useEffect(() => {
    setMounted(true);
    return () => {
      setMounted(false);
      Object.values(autoRotate).forEach(interval => clearInterval(interval));
    };
  }, [autoRotate]);

  const filteredCities = mockCities.map((city: CityIndex) => ({
    ...city,
    availableTokens: city.availableShares,
    tokenSymbol: 'TKN',
    currency: 'INR'
  } as CityIndexExtended)).filter((city: CityIndexExtended) => {
    const matchesSearch = city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.city.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  // City images with Indian real estate
  const cityImages: Record<string, string[]> = {
    'mumbai': [
      'https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687644-c8f38a9f3ed5?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607686527-6fb886090705?auto=format&fit=crop&w=1200&q=80'
    ],
    'hyderabad': [
      'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80'
    ],
    'bangalore': [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1486401899868-0e435ed85128?auto=format&fit=crop&w=1200&q=80'
    ],
    'delhi': [
      'https://images.unsplash.com/photo-1577970890880-7895f4b6f85f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1486401899868-0e435ed85128?auto=format&fit=crop&w=1200&q=80'
    ],
    'pune': [
      'https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1486401899868-0e435ed85128?auto=format&fit=crop&w=1200&q=80'
    ]
  };

  const nextImage = useCallback((cityId: string) => {
    setCurrentImageIndex(prev => {
      const currentIndex = prev[cityId] || 0;
      const images = cityImages[cityId] || [];
      return {
        ...prev,
        [cityId]: (currentIndex + 1) % (images.length || 1)
      };
    });
    stopAutoRotate(cityId);
    startAutoRotate(cityId);
  }, [cityImages]);

  const prevImage = useCallback((cityId: string) => {
    setCurrentImageIndex(prev => {
      const currentIndex = prev[cityId] || 0;
      const images = cityImages[cityId] || [];
      const maxIndex = (images.length || 1) - 1;
      const newIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
      return {
        ...prev,
        [cityId]: newIndex
      };
    });
    stopAutoRotate(cityId);
    startAutoRotate(cityId);
  }, [cityImages]);

  const startAutoRotate = useCallback((cityId: string) => {
    if (autoRotate[cityId]) {
      clearInterval(autoRotate[cityId]);
    }
   
    const interval = setInterval(() => {
      setCurrentImageIndex(prev => {
        const currentIndex = prev[cityId] || 0;
        const images = cityImages[cityId] || [];
        return {
          ...prev,
          [cityId]: (currentIndex + 1) % (images.length || 1)
        };
      });
    }, 5000);
   
    setAutoRotate(prev => ({
      ...prev,
      [cityId]: interval
    }));
   
    return () => clearInterval(interval);
  }, [cityImages]);
 
  const stopAutoRotate = useCallback((cityId: string) => {
    if (autoRotate[cityId]) {
      clearInterval(autoRotate[cityId]);
      setAutoRotate(prev => {
        const newState = {...prev};
        delete newState[cityId];
        return newState;
      });
    }
  }, [autoRotate]);
 
  useEffect(() => {
    if (!mounted) return;
   
    const cityIds = filteredCities.map((c: CityIndexExtended) => c.id);
   
    cityIds.forEach(id => {
      if (!autoRotate[id]) {
        startAutoRotate(id);
      }
    });
   
    Object.keys(autoRotate).forEach(id => {
      if (!cityIds.includes(id) && autoRotate[id]) {
        clearInterval(autoRotate[id]);
        setAutoRotate(prev => {
          const newState = {...prev};
          delete newState[id];
          return newState;
        });
      }
    });
   
    return () => {
      Object.values(autoRotate).forEach(interval => {
        if (interval) clearInterval(interval);
      });
    };
  }, [filteredCities.length, startAutoRotate, mounted]);
 
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatCrores = (value: number) => {
    const crores = value / 10000000; // Convert to crores
    if (crores >= 1000) {
      return `₹${(crores / 1000).toFixed(1)}K Cr`;
    }
    return `₹${crores.toFixed(1)} Cr`;
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };
 
  const formatTokens = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 2
    }).format(value);
  };

  const handleKeyDown = useCallback((e: React.KeyboardEvent, cityId: string, action: 'prev' | 'next' | 'goto', index?: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (action === 'prev') prevImage(cityId);
      else if (action === 'next') nextImage(cityId);
      else if (action === 'goto' && index !== undefined) {
        setCurrentImageIndex(prev => ({
          ...prev,
          [cityId]: index
        }));
      }
    }
  }, [prevImage, nextImage]);

  const createDotHandlers = useCallback((cityId: string, imageIndex: number) => {
    const handleDotClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      setCurrentImageIndex(prev => ({
        ...prev,
        [cityId]: imageIndex
      }));
    };
    
    const handleDotKeyDown = (e: React.KeyboardEvent) => {
      handleKeyDown(e, cityId, 'goto', imageIndex);
    };
    
    return { handleDotClick, handleDotKeyDown };
  }, [handleKeyDown]);

  const renderImageDots = useCallback((cityId: string) => {
    return cityImages[cityId]?.map((_, index) => {
      const { handleDotClick, handleDotKeyDown } = createDotHandlers(cityId, index);
      
      return (
        <button
          key={`${cityId}-dot-${index}`}
          type="button"
          onClick={handleDotClick}
          onKeyDown={handleDotKeyDown}
          role="tab"
          aria-selected={(currentImageIndex[cityId] || 0) === index}
          aria-label={`Image ${index + 1}`}
          tabIndex={0}
          className={`h-1.5 rounded-full transition-all ${
            (currentImageIndex[cityId] || 0) === index
              ? 'bg-white w-6'
              : 'bg-white/50 hover:bg-white/75 w-2'
          }`}
        />
      );
    });
  }, [cityImages, currentImageIndex, createDotHandlers]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  return (
    <main className="min-h-screen bg-white p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-purple-400/10 to-purple-300/10 rounded-3xl blur-3xl -z-10"></div>
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 md:p-8 border border-purple-100 shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-slate-900 via-purple-800 to-purple-700 bg-clip-text text-transparent">
                    Indian City Real Estate Indices
                  </h1>
                </div>
                <p className="text-slate-600 text-lg ml-14">Discover premium tokenized city indices across India</p>
              </div>
            </div>
          </div>
        </div>
        {/* Search and Filters */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Markets</h1>
          <p className="text-slate-600">Explore real estate investment opportunities across major cities</p>
        </div>
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search cities..."
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                value={searchQuery}
                onChange={handleSearch}
              />
            </div>
          </div>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchQuery('')}
              className="ml-auto text-slate-700 hover:text-slate-900 hover:bg-slate-100"
            >
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
        {/* Indices Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCities.map((city: CityIndexExtended) => (
            <Card
              key={city.id}
              className="group relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-slate-200 hover:border-purple-400 transform hover:-translate-y-1"
            >
              <div className="relative h-56 bg-slate-100 overflow-hidden">
                <img
                  src={cityImages[city.id]?.[currentImageIndex[city.id] || 0] || '/api/placeholder/400/320'}
                  alt={`${city.name} - ${city.location}`}
                  className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent" />
                
                {/* Status Badge */}
                <div className="absolute top-3 right-3 bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg">
                  Active
                </div>
                
                <button
                  onClick={(e) => { e.stopPropagation(); prevImage(city.id); }}
                  onKeyDown={(e) => handleKeyDown(e, city.id, 'prev')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-800 p-2 rounded-full shadow-md transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white/50 opacity-0 group-hover:opacity-100"
                  aria-label="Previous image"
                  tabIndex={0}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="sr-only">Previous image</span>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); nextImage(city.id); }}
                  onKeyDown={(e) => handleKeyDown(e, city.id, 'next')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-800 p-2 rounded-full shadow-md transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white/50 opacity-0 group-hover:opacity-100"
                  aria-label="Next image"
                  tabIndex={0}
                >
                  <ArrowRight className="w-4 h-4" />
                  <span className="sr-only">Next image</span>
                </button>
                
                <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2" role="tablist" aria-label="Image navigation">
                  {renderImageDots(city.id)}
                </div>
              </div>
             
              <div className="p-6 bg-gradient-to-b from-white to-slate-50">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div>
                      <h3 id={`city-${city.id}-heading`} className="font-bold text-xl text-slate-900 leading-tight mb-1">{city.name}</h3>
                      <p className="text-sm text-slate-600 flex items-center mt-1">
                        <MapPin className="w-4 h-4 mr-1.5 text-purple-500" />
                        {city.location} • {city.propertyCount} Assets
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-4 border border-slate-200">
                    <p className="text-xs text-slate-600 mb-1.5 font-medium">Index Value</p>
                    <p className="font-bold text-slate-900 text-xl">
                      {formatCurrency(city.currentPrice)}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">per token</p>
                  </div>
                  <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-4 border border-emerald-200">
                    <p className="text-xs text-emerald-700 mb-1.5 font-medium">Available</p>
                    <p className="font-bold text-emerald-700 text-xl">
                      {formatTokens(city.availableTokens)}
                    </p>
                    <p className="text-xs text-emerald-600 mt-1">{city.tokenSymbol} tokens</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-3 mb-5">
                  <div className="p-3">
                    <p className="text-xs text-slate-600 mb-1 font-medium">Yield</p>
                    <p className="font-bold text-green-600 text-lg">
                      {formatPercentage(city.expectedYield)}
                    </p>
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-slate-600 mb-1 font-medium">IRR</p>
                    <p className="font-bold text-green-600 text-lg">
                      {formatPercentage(city.estimatedIRR)}
                    </p>
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-slate-600 mb-1 font-medium">AUM</p>
                    <p className="font-bold text-green-600 text-lg">
                      {formatCrores(city.aum)}
                    </p>
                  </div>
                </div>
               
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    className="w-full h-11 border border-slate-300 rounded-xl bg-white hover:border-purple-400 hover:bg-purple-50 text-slate-700 transition-all duration-300 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-purple-500 font-medium flex items-center justify-center shadow-sm hover:shadow-md"
                    onClick={() => router.push(`/markets/${city.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        router.push(`/markets/${city.id}`);
                      }
                    }}
                    aria-label={`View details for ${city.name}`}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Details
                  </button>
                  <button
                    type="button"
                    className="w-full h-11 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-medium shadow-lg hover:shadow-xl focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-purple-500 rounded-xl flex items-center justify-center transition-all duration-300 transform hover:scale-105"
                    onClick={() => router.push(`/trades?cityId=${city.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        router.push(`/trades?cityId=${city.id}`);
                      }
                    }}
                    aria-label={`Trade ${city.name}`}
                  >
                    <Building2 className="w-4 h-4 mr-2" />
                    Trade Now
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
        {/* Empty State */}
        {filteredCities.length === 0 && (
          <Card className="bg-white border-slate-200 shadow-lg">
            <div className="text-center py-16 px-6">
              <div className="relative inline-block mb-6">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-purple-500/20 rounded-full blur-2xl"></div>
                <div className="relative bg-gradient-to-br from-slate-100 to-slate-50 p-6 rounded-full">
                  <Building2 className="w-16 h-16 text-slate-400" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No indices found</h3>
              <p className="text-slate-600 mb-8 max-w-md mx-auto">
                We couldn't find any indices matching your criteria. Try adjusting your search.
              </p>
              <Button
                className="bg-gradient-to-r from-purple-600 to-purple-600 hover:from-purple-700 hover:to-purple-700 text-white px-8 h-12 rounded-xl font-semibold shadow-lg focus:ring-2 focus:ring-offset-2 focus:ring-purple-600 focus:outline-none"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X className="w-4 h-4 mr-2" />
                Clear Search
              </Button>
            </div>
          </Card>
        )}
      </div>
    </main>
  );
}