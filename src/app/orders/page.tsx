"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { X, ArrowUpRight, ArrowDownRight, TrendingUp, Clock, CheckCircle2, XCircle, Loader2, MapPin } from 'lucide-react';

// Mock data for Indian City Index Trading
const indianIndicesMock: OrdersData = {
  openOrders: [
    {
      id: 'IDX-2025-001',
      symbol: 'MUM-RES-01',
      indexName: 'Mumbai Residential Index',
      city: 'Mumbai',
      type: 'Buy' as const,
      price: 285000,
      amount: 15,
      filled: 8,
      total: 4275000,
      status: 'partial' as const,
      date: '2025-11-20T09:15:00',
      tokenValue: '₹285,000 per index unit',
      category: 'Residential',
    },
    {
      id: 'IDX-2025-002',
      symbol: 'DEL-COMM-02',
      indexName: 'Delhi Commercial Index',
      city: 'Delhi NCR',
      type: 'Sell' as const,
      price: 420000,
      amount: 10,
      total: 4200000,
      status: 'pending' as const,
      date: '2025-11-25T14:30:00',
      tokenValue: '₹420,000 per index unit',
      category: 'Commercial',
    },
  ],
  orderHistory: [
    {
      id: 'IDX-2025-H001',
      symbol: 'BLR-RES-05',
      indexName: 'Bangalore Residential Index',
      city: 'Bangalore',
      type: 'Buy' as const,
      price: 310000,
      amount: 20,
      total: 6200000,
      status: 'filled' as const,
      date: '2025-11-10T11:45:00',
      tokenValue: '₹310,000 per index unit',
      category: 'Residential',
    },
    {
      id: 'IDX-2025-H002',
      symbol: 'HYD-COMM-03',
      indexName: 'Hyderabad Commercial Index',
      city: 'Hyderabad',
      type: 'Sell' as const,
      price: 255000,
      amount: 12,
      total: 3060000,
      status: 'cancelled' as const,
      date: '2025-11-05T16:20:00',
      tokenValue: '₹255,000 per index unit',
      category: 'Commercial',
    },
  ],
};

type OrderStatus = 'filled' | 'cancelled' | 'partial' | 'pending';

interface Order {
  id: string;
  symbol: string;
  indexName: string;
  city: string;
  type: 'Buy' | 'Sell';
  price: number;
  amount: number;
  filled?: number;
  category?: string;
  total: number;
  status: OrderStatus;
  date: string;
  tokenValue: string;
}

interface OrdersData {
  openOrders: Order[];
  orderHistory: Order[];
}

export default function Orders() {
  const [ordersData] = useState<OrdersData>(indianIndicesMock);
  const [isLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('open');

  const { openOrders, orderHistory } = ordersData;

  const handleCancelOrder = (orderId: string, symbol: string): void => {
    console.log(`Order ${orderId} for ${symbol} has been cancelled`);
  };

  const formatINR = (amount: number): string => {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  const getStatusIcon = (status: OrderStatus): React.ReactNode => {
    switch(status) {
      case 'filled':
        return <CheckCircle2 className="w-3 h-3" aria-hidden="true" />;
      case 'cancelled':
        return <XCircle className="w-3 h-3" aria-hidden="true" />;
      case 'partial':
      case 'pending':
        return <Clock className="w-3 h-3" aria-hidden="true" />;
      default:
        return <Clock className="w-3 h-3" aria-hidden="true" />;
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  };

  const formatNumber = (num: number): string => {
    if (num >= 10000000) {
      return `₹${(num / 10000000).toFixed(1)}Cr`;
    }
    if (num >= 100000) {
      return `₹${(num / 100000).toFixed(1)}L`;
    }
    if (num >= 1000) {
      return `₹${(num / 1000).toFixed(1)}K`;
    }
    return `₹${num.toLocaleString('en-IN')}`;
  };

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-purple-100">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-purple-500/10 rounded-xl" aria-hidden="true">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900" id="page-title">City Index Orders</h1>
              <p className="text-slate-600 mt-1">Trade Indian real estate indices across major cities</p>
            </div>
          </div>
          
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <Card className="bg-white border-purple-100 hover:shadow-md transition-shadow">
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Active Orders</p>
                    <p className="text-2xl font-bold text-slate-900 mt-2">
                      {isLoading ? (
                        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                      ) : (
                        <>{openOrders?.length || 0} <span className="text-sm font-normal text-slate-400">orders</span></>
                      )}
                    </p>
                  </div>
                  <div className="p-3 bg-purple-500/10 rounded-lg" aria-hidden="true">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </div>
            </Card>
            
            <Card className="bg-white border-purple-100 hover:shadow-md transition-shadow">
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Total Exposure</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                      {isLoading ? (
                        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                      ) : (
                        <>
                          {formatNumber(
                            (openOrders?.reduce((sum: number, o: Order) => sum + o.total, 0) || 0) +
                            (orderHistory?.reduce((sum: number, o: Order) => sum + o.total, 0) || 0)
                          )}
                          <span className="text-sm font-normal text-slate-400 ml-1">total</span>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="p-3 bg-purple-500/10 rounded-lg" aria-hidden="true">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </div>
            </Card>
            
            <Card className="bg-white border-purple-100 hover:shadow-md transition-shadow">
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Executed Trades</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                      {isLoading ? (
                        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                      ) : (
                        <span className="text-2xl font-bold text-slate-900 mt-2">
                          {orderHistory?.filter((order: Order) => order.status === 'filled').length || 0}
                          <span className="text-sm font-normal text-slate-500 ml-1">total</span>
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="p-3 bg-green-500/10 rounded-lg" aria-hidden="true">
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Tabs */}
        <Tabs 
          value={activeTab} 
          onValueChange={setActiveTab} 
          className="w-full bg-white rounded-xl shadow-sm border border-purple-100 p-2"
          aria-labelledby="page-title"
        >
          <TabsList className="bg-purple-50 p-1 w-full md:w-auto rounded-lg" role="tablist">
            <TabsTrigger 
              value="open" 
              className="data-[state=active]:bg-white data-[state=active]:text-purple-600 data-[state=active]:shadow-sm px-6 py-2 rounded-md transition-all text-slate-800 hover:text-purple-600 data-[state=active]:font-semibold"
              role="tab"
              aria-selected={activeTab === 'open'}
              tabIndex={activeTab === 'open' ? 0 : -1}
            >
              <Clock className="w-4 h-4 mr-2" />
              Open Orders ({isLoading ? '-' : openOrders?.length || 0})
            </TabsTrigger>
            <TabsTrigger 
              value="history" 
              className="data-[state=active]:bg-white data-[state=active]:text-purple-600 data-[state=active]:shadow-sm px-6 py-2 rounded-md transition-all text-slate-800 hover:text-purple-600 data-[state=active]:font-semibold"
              role="tab"
              aria-selected={activeTab === 'history'}
              tabIndex={activeTab === 'history' ? 0 : -1}
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              History
            </TabsTrigger>
          </TabsList>

          {/* Open Orders Tab */}
          <TabsContent value="open" role="tabpanel" tabIndex={0}>
            <Card className="bg-white border-purple-100 overflow-hidden shadow-sm">
              <div className="p-6 border-b border-purple-100">
                <h2 className="text-xl font-semibold text-slate-900">Active Index Orders</h2>
                <p className="text-slate-500 mt-1">
                  {isLoading ? (
                    <span className="inline-flex items-center">
                      Loading orders <Loader2 className="w-4 h-4 ml-2 animate-spin text-slate-400" />
                    </span>
                  ) : (
                    `Orders awaiting execution • ${openOrders?.length || 0} total`
                  )}
                </p>
              </div>

              {isLoading ? (
                <div className="p-8 text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-slate-400" />
                  <p className="text-slate-500 mt-2">Loading orders...</p>
                </div>
              ) : openOrders?.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full divide-y divide-purple-100">
                    <thead>
                      <tr className="bg-purple-50">
                        <th className="text-left p-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Index</th>
                        <th className="text-left p-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
                        <th className="text-left p-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Type</th>
                        <th className="text-right p-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Price/Unit</th>
                        <th className="text-right p-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Units</th>
                        <th scope="col" className="text-right p-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Progress</th>
                        <th className="text-right p-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Total</th>
                        <th className="text-right p-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                        <th scope="col" className="text-right p-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {openOrders.map((order, index) => (
                        <tr 
                          key={order.id} 
                          className="hover:bg-purple-50/30 transition-colors"
                          aria-rowindex={index + 2}
                        >
                          <td className="p-4">
                            <div className="flex items-start gap-3">
                              <div className="p-2 bg-purple-500/10 rounded-lg flex-shrink-0">
                                <TrendingUp className="w-5 h-5 text-purple-600" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold text-slate-900">{order.indexName}</p>
                                  <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded">{order.symbol}</span>
                                </div>
                                <span className="text-sm text-slate-500">{new Date(order.date).toLocaleDateString('en-IN')}</span>
                                <div className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                                  <MapPin className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
                                  <span className="truncate">{order.city}</span>
                                </div>
                                <p className="text-xs text-slate-400 mt-1">
                                  {formatDate(order.date)}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <p className="text-sm text-slate-600">{order.category || '—'}</p>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-col items-start">
                              <Badge 
                                className={`${
                                  order.type === 'Buy' 
                                    ? 'bg-green-500/10 text-green-700 hover:bg-green-500/20' 
                                    : 'bg-red-500/10 text-red-700 hover:bg-red-500/20'
                                } flex items-center gap-1 w-fit font-medium`}
                              >
                                {order.type === 'Buy' ? (
                                  <ArrowUpRight className="w-3 h-3" />
                                ) : (
                                  <ArrowDownRight className="w-3 h-3" />
                                )}
                                {order.type}
                              </Badge>
                              <span className="text-xs text-slate-400 mt-1">
                                {order.tokenValue}
                              </span>
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex flex-col items-end">
                              <p className="font-semibold text-slate-900">{formatINR(order.price)}</p>
                              <p className="text-xs text-slate-400">per unit</p>
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex flex-col items-end">
                              <p className="font-semibold text-slate-900">{order.amount}</p>
                              <p className="text-xs text-slate-400">units</p>
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex flex-col items-end">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-slate-900">
                                  {Math.round(((order.filled || 0) / order.amount) * 100)}%
                                </span>
                                <span className="text-xs text-slate-400">
                                  ({order.filled || 0}/{order.amount})
                                </span>
                              </div>
                              <div className="w-20 h-1.5 bg-purple-100 rounded-full overflow-hidden mt-1.5">
                                <div 
                                  className="h-full bg-gradient-to-r from-purple-400 to-purple-500 transition-all duration-500"
                                  style={{ width: `${((order.filled || 0) / order.amount) * 100}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex flex-col items-end">
                              <p className="font-semibold text-slate-900">{formatNumber(order.total)}</p>
                              <p className="text-xs text-slate-400">
                                {Math.round(order.total / order.amount)} × {order.amount}
                              </p>
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end">
                              <Badge 
                                className={`${
                                  order.status === 'partial' 
                                    ? 'bg-amber-500/10 text-amber-700 hover:bg-amber-500/20' 
                                    : order.status === 'pending'
                                    ? 'bg-blue-500/10 text-blue-700 hover:bg-blue-500/20'
                                    : 'bg-green-500/10 text-green-700 hover:bg-green-500/20'
                                } flex items-center gap-1.5 w-fit font-medium capitalize`}
                              >
                                {getStatusIcon(order.status as OrderStatus)}
                                {order.status}
                              </Badge>
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 focus:ring-2 focus:ring-offset-2 focus:ring-red-500 h-8 px-3"
                                onClick={() => handleCancelOrder(order.id, order.symbol)}
                                aria-label={`Cancel order for ${order.indexName}`}
                                onKeyDown={(e) => {
                                  if (e.key === ' ' || e.key === 'Enter' || e.key === 'Spacebar') {
                                    e.preventDefault();
                                    handleCancelOrder(order.id, order.symbol);
                                  }
                                }}
                              >
                                <X className="w-3.5 h-3.5 mr-1.5" />
                                <span className="text-sm">Cancel</span>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-16 px-4 text-center" role="status" aria-live="polite">
                  <div className="inline-flex p-5 bg-purple-50 rounded-2xl mb-5" aria-hidden="true">
                    <TrendingUp className="w-10 h-10 text-purple-300" />
                  </div>
                  <h3 className="text-lg font-medium text-slate-800 mb-2">No active orders</h3>
                  <p className="text-slate-500 mb-6 max-w-md mx-auto">
                    You don't have any active index orders. Start trading Indian city real estate indices today.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button 
                      className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                      aria-label="Explore city indices"
                    >
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Explore Indices
                    </Button>
                    <Button 
                      variant="outline"
                      className="border-purple-200 hover:bg-purple-50 text-purple-700 px-6 py-2.5"
                    >
                      Learn How It Works
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Order History Tab */}
          <TabsContent value="history" role="tabpanel" tabIndex={0}>
            <Card className="bg-white border-purple-100 overflow-hidden shadow-sm">
              <div className="p-6 border-b border-purple-100">
                <h2 className="text-xl font-semibold text-slate-900">Order History</h2>
                <p className="text-slate-600 mt-1">Your completed and cancelled index trades</p>
              </div>

              {isLoading ? (
                <div className="p-8 text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-slate-400" />
                  <p className="text-slate-500 mt-2">Loading order history...</p>
                </div>
              ) : !orderHistory?.length ? (
                <div className="py-16 px-4 text-center">
                  <div className="inline-flex p-5 bg-purple-50 rounded-2xl mb-5">
                    <TrendingUp className="w-10 h-10 text-purple-300" />
                  </div>
                  <h3 className="text-lg font-medium text-slate-800 mb-2">No order history</h3>
                  <p className="text-slate-500">Your executed trades will appear here.</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-purple-200 bg-purple-50">
                      <th className="text-left p-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Index</th>
                      <th className="text-left p-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Category</th>
                      <th className="text-left p-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Type</th>
                      <th className="text-right p-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Price/Unit</th>
                      <th className="text-right p-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Units</th>
                      <th className="text-right p-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Total Value</th>
                      <th className="text-right p-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderHistory?.map((order: Order) => (
                      <tr 
                        key={order.id} 
                        className="border-b border-purple-100 hover:bg-purple-50 transition-colors"
                      >
                        <td className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="p-2 bg-purple-100 rounded-lg">
                              <TrendingUp className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">{order.indexName}</p>
                              <p className="text-sm text-slate-600 flex items-center gap-1 mt-1">
                                <MapPin className="w-3 h-3" />
                                {order.city}
                              </p>
                              <p className="text-xs text-slate-500 mt-1">{order.symbol}</p>
                              <p className="text-xs text-slate-400 mt-0.5">
                                {new Date(order.date).toLocaleString('en-IN', { 
                                  month: 'short', 
                                  day: 'numeric', 
                                  year: 'numeric', 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <p className="text-sm text-slate-600">{order.category || '—'}</p>
                        </td>
                        <td className="p-4">
                          <Badge 
                            className={`${
                              order.type === 'Buy' 
                                ? 'bg-green-500/20 text-green-700 hover:bg-green-500/20' 
                                : 'bg-red-500/20 text-red-700 hover:bg-red-500/20'
                            } flex items-center gap-1 w-fit`}
                          >
                            {order.type === 'Buy' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {order.type}
                          </Badge>
                        </td>
                        <td className="p-4 text-right">
                          <p className="font-semibold text-slate-900">{formatINR(order.price)}</p>
                        </td>
                        <td className="p-4 text-right">
                          <p className="font-medium text-slate-900">{order.amount}</p>
                        </td>
                        <td className="p-4 text-right">
                          <p className="font-bold text-slate-900">{formatINR(order.total)}</p>
                        </td>
                        <td className="p-4 text-right">
                          <Badge 
                            className={`${
                              order.status === 'filled' 
                                ? 'bg-green-500/20 text-green-700 hover:bg-green-500/20' 
                                : 'bg-slate-200 text-slate-700 hover:bg-slate-200'
                            } flex items-center gap-1 w-fit ml-auto`}
                          >
                            {getStatusIcon(order.status as OrderStatus)}
                            {order.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}