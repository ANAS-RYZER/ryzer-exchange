"use client";

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowUpRight, ArrowDownRight, TrendingUp, Wallet, ShoppingCart, Building2 } from 'lucide-react';
import { useState } from 'react';

// Define interfaces for our data types
interface Holding {
  indexId: string;
  symbol: string;
  units: number;
  avgPrice: number;
  currentPrice: number;
}

interface CityIndex {
  id: string;
  symbol: string;
  name: string;
  city: string;
  priceChange24h: number;
  currentPrice: number;
  type?: string;
  location?: string;
  availableUnits?: number;
}

interface Transaction {
  id: string;
  date: Date;
  type: 'Buy' | 'Sell';
  symbol: string;
  amount: number;
  price?: number;
  total: number;
}

// Indian City Real Estate Indices
const mockCityIndices: CityIndex[] = [
  {
    id: '1',
    symbol: 'BLRTECH',
    name: 'Bangalore Tech Corridor Index',
    city: 'Bangalore',
    priceChange24h: 2.8,
    currentPrice: 145000,
    type: 'Technology Hub',
    location: 'Whitefield & Electronic City',
    availableUnits: 8500
  },
  {
    id: '2',
    symbol: 'MUMBFS',
    name: 'Mumbai Financial District Index',
    city: 'Mumbai',
    priceChange24h: 3.5,
    currentPrice: 225000,
    type: 'Commercial',
    location: 'BKC & Lower Parel',
    availableUnits: 4200
  },
  {
    id: '3',
    symbol: 'DELHNCR',
    name: 'Delhi NCR Premium Index',
    city: 'Gurgaon',
    priceChange24h: 1.9,
    currentPrice: 98000,
    type: 'Residential',
    location: 'Golf Course Road',
    availableUnits: 6300
  },
  {
    id: '4',
    symbol: 'HYDTECH',
    name: 'Hyderabad IT Zone Index',
    city: 'Hyderabad',
    priceChange24h: 2.4,
    currentPrice: 78500,
    type: 'Technology',
    location: 'HITEC City & Gachibowli',
    availableUnits: 7800
  },
  {
    id: '5',
    symbol: 'PUNERES',
    name: 'Pune Residential Index',
    city: 'Pune',
    priceChange24h: 1.6,
    currentPrice: 67500,
    type: 'Residential',
    location: 'Hinjewadi & Baner',
    availableUnits: 5900
  },
  {
    id: '6',
    symbol: 'CHENTECH',
    name: 'Chennai OMR Index',
    city: 'Chennai',
    priceChange24h: 1.8,
    currentPrice: 72000,
    type: 'IT Corridor',
    location: 'OMR & Sholinganallur',
    availableUnits: 6100
  },
  {
    id: '7',
    symbol: 'GOATOUR',
    name: 'Goa Tourism Properties Index',
    city: 'Goa',
    priceChange24h: 2.1,
    currentPrice: 125000,
    type: 'Tourism',
    location: 'North Goa Beach Belt',
    availableUnits: 2400
  }
];

// User's index holdings
const mockHoldings: Holding[] = [
  {
    indexId: '1',
    symbol: 'BLRTECH',
    units: 25,
    avgPrice: 142000,
    currentPrice: 145000
  },
  {
    indexId: '2',
    symbol: 'MUMBFS',
    units: 15,
    avgPrice: 218000,
    currentPrice: 225000
  },
  {
    indexId: '4',
    symbol: 'HYDTECH',
    units: 40,
    avgPrice: 76000,
    currentPrice: 78500
  },
  {
    indexId: '5',
    symbol: 'PUNERES',
    units: 30,
    avgPrice: 66000,
    currentPrice: 67500
  }
];

// Recent transactions
const mockTransactions: Transaction[] = [
  {
    id: '1',
    date: new Date('2025-11-24T14:30:00'),
    type: 'Buy',
    symbol: 'BLRTECH',
    amount: 5,
    price: 145000,
    total: 725000
  },
  {
    id: '2',
    date: new Date('2025-11-23T10:15:00'),
    type: 'Sell',
    symbol: 'MUMBFS',
    amount: 3,
    price: 223000,
    total: 669000
  },
  {
    id: '3',
    date: new Date('2025-11-22T16:45:00'),
    type: 'Buy',
    symbol: 'HYDTECH',
    amount: 10,
    price: 77500,
    total: 775000
  },
  {
    id: '4',
    date: new Date('2025-11-21T11:20:00'),
    type: 'Buy',
    symbol: 'PUNERES',
    amount: 8,
    price: 67000,
    total: 536000
  },
  {
    id: '5',
    date: new Date('2025-11-20T09:30:00'),
    type: 'Sell',
    symbol: 'DELHNCR',
    amount: 6,
    price: 97500,
    total: 585000
  }
];

export default function Dashboard() {
  const [activePage, setActivePage] = useState('dashboard');
  
  // Navigation handler
  const handleNavigate = (page: string) => {
    setActivePage(page);
    console.log(`Navigating to: ${page}`);
  };

  // Calculate portfolio metrics
  const totalInvested = mockHoldings.reduce((sum: number, holding: Holding) => {
    return sum + (holding.units * holding.currentPrice);
  }, 0);

  const availableCash = 485750.50;
  const totalBalance = totalInvested + availableCash;
  
  const totalReturn = mockHoldings.reduce((sum: number, holding: Holding) => {
    const costBasis = holding.units * holding.avgPrice;
    const currentValue = holding.units * holding.currentPrice;
    return sum + (currentValue - costBasis);
  }, 0);
  
  const returnPercentage = totalInvested > 0 ? (totalReturn / totalInvested) * 100 : 0;

  // Top performers
  const topPerformers = [...mockCityIndices]
    .sort((a: CityIndex, b: CityIndex) => b.priceChange24h - a.priceChange24h)
    .slice(0, 5);

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-purple-50 to-white">
      <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here's your portfolio overview</p>
        </div>

        {/* Portfolio Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Balance */}
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 border-0 p-6 shadow-lg">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-purple-100 text-sm mb-2">Total Balance</p>
                <p className="text-3xl md:text-4xl font-bold text-white">
                  ₹{(totalBalance / 100000).toFixed(2)}L
                </p>
              </div>
              <TrendingUp className="w-6 h-6 text-purple-100" />
            </div>
            <p className="text-purple-100 text-sm">
              {returnPercentage >= 0 ? '+' : ''}{returnPercentage.toFixed(2)}% total return
            </p>
          </Card>

          {/* Available Cash */}
          <Card className="bg-white border border-purple-100 p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-600 text-sm mb-2">Available Cash</p>
                <p className="text-3xl md:text-4xl font-bold text-gray-900">
                  ₹{(availableCash / 100000).toFixed(2)}L
                </p>
              </div>
              <Wallet className="w-6 h-6 text-purple-500" />
            </div>
            <Button 
              size="sm" 
              className="w-full bg-purple-500 hover:bg-purple-600 text-white"
              onClick={() => handleNavigate('wallet')}
            >
              Manage Funds
            </Button>
          </Card>

          {/* Total Invested */}
          <Card className="bg-white border border-purple-100 p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-600 text-sm mb-2">Total Invested</p>
                <p className="text-3xl md:text-4xl font-bold text-gray-900">
                  ₹{(totalInvested / 100000).toFixed(2)}L
                </p>
              </div>
              <Building2 className="w-6 h-6 text-purple-500" />
            </div>
            <p className="text-green-600 flex items-center gap-1 text-sm font-medium">
              <ArrowUpRight className="w-4 h-4" />
              ₹{(totalReturn / 1000).toFixed(2)}K gain
            </p>
          </Card>

          {/* Active Holdings */}
          <Card className="bg-white border border-purple-100 p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-gray-600 text-sm mb-2">Active Indices</p>
                <p className="text-5xl md:text-6xl font-bold text-purple-500">{mockHoldings.length}</p>
              </div>
              <ShoppingCart className="w-6 h-6 text-purple-500" />
            </div>
            <p className="text-gray-600 text-sm">City indices owned</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Holdings Table */}
          <Card className="bg-white border border-purple-100 shadow-md">
            <div className="p-6 border-b border-purple-100">
              <h2 className="text-gray-900 text-xl font-bold">My Index Holdings</h2>
              <p className="text-gray-600 mt-1">Your current city index positions</p>
            </div>
            
            <div className="p-6 space-y-3">
              {mockHoldings.map((holding) => {
                const totalValue = holding.units * holding.currentPrice;
                const costBasis = holding.units * holding.avgPrice;
                const returnAmount = totalValue - costBasis;
                const returnPercent = (returnAmount / costBasis) * 100;

                return (
                  <div 
                    key={holding.indexId} 
                    className="flex items-center justify-between p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer border border-purple-100"
                    onClick={() => handleNavigate('trade')}
                  >
                    <div className="flex-1">
                      <p className="text-gray-900 font-semibold mb-1">{holding.symbol}</p>
                      <p className="text-gray-600 text-sm">{holding.units} units @ ₹{(holding.avgPrice / 1000).toFixed(1)}K</p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-900 font-semibold mb-1">₹{(totalValue / 100000).toFixed(2)}L</p>
                      <div className={`flex items-center gap-1 justify-end text-sm font-medium ${returnAmount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {returnAmount >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {returnAmount >= 0 ? '+' : ''}{returnPercent.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-6 border-t border-purple-100">
              <Button 
                className="w-full bg-purple-500 hover:bg-purple-600 text-white font-medium"
                onClick={() => handleNavigate('markets')}
              >
                Explore More Indices
              </Button>
            </div>
          </Card>

          {/* Top Performers */}
          <Card className="bg-white border border-purple-100 shadow-md">
            <div className="p-6 border-b border-purple-100">
              <h2 className="text-gray-900 text-xl font-bold">Top Performers (24h)</h2>
              <p className="text-gray-600 mt-1">Best performing city indices today</p>
            </div>

            <div className="p-6 space-y-3">
              {topPerformers.map((index, position) => (
                <div 
                  key={index.id} 
                  className="flex items-center justify-between p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer border border-purple-100"
                  onClick={() => handleNavigate('markets')}
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {position + 1}
                    </div>
                    <div>
                      <p className="text-gray-900 font-semibold">{index.symbol}</p>
                      <p className="text-gray-600 text-sm">{index.city}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-900 font-semibold mb-1">₹{(index.currentPrice / 1000).toFixed(1)}K</p>
                    <p className={`text-sm flex items-center gap-1 justify-end font-medium ${
                      index.priceChange24h >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {index.priceChange24h >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {index.priceChange24h >= 0 ? '+' : ''}{index.priceChange24h.toFixed(2)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="bg-white border border-purple-100 shadow-md">
          <div className="p-6 border-b border-purple-100">
            <h2 className="text-gray-900 text-xl font-bold">Recent Activity</h2>
            <p className="text-gray-600 mt-1">Your latest transactions</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-purple-100 bg-purple-50">
                  <th className="text-left p-4 text-gray-700 text-sm font-semibold">Date</th>
                  <th className="text-left p-4 text-gray-700 text-sm font-semibold">Type</th>
                  <th className="text-left p-4 text-gray-700 text-sm font-semibold">Index</th>
                  <th className="text-right p-4 text-gray-700 text-sm font-semibold">Units</th>
                  <th className="text-right p-4 text-gray-700 text-sm font-semibold">Price</th>
                  <th className="text-right p-4 text-gray-700 text-sm font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {mockTransactions.slice(0, 5).map((transaction) => (
                  <tr 
                    key={transaction.id} 
                    className="border-b border-purple-50 hover:bg-purple-50 transition-colors"
                  >
                    <td className="p-4">
                      <p className="text-gray-900 text-sm font-medium">
                        {transaction.date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                      </p>
                      <p className="text-gray-500 text-xs">
                        {transaction.date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 font-medium ${
                        transaction.type === 'Buy' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'Buy' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                        {transaction.type}
                      </span>
                    </td>
                    <td className="p-4">
                      <p className="text-gray-900 text-sm font-medium">{transaction.symbol}</p>
                    </td>
                    <td className="p-4 text-right">
                      <p className="text-gray-900 text-sm font-medium">{transaction.amount}</p>
                    </td>
                    <td className="p-4 text-right">
                      <p className="text-gray-900 text-sm">₹{(transaction.price! / 1000).toFixed(1)}K</p>
                    </td>
                    <td className="p-4 text-right">
                      <p className="text-gray-900 text-sm font-medium">₹{(transaction.total / 100000).toFixed(2)}L</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-6 border-t border-purple-100">
            <Button 
              variant="outline" 
              className="w-full border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-white font-medium"
              onClick={() => handleNavigate('orders')}
            >
              View All Transactions
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}