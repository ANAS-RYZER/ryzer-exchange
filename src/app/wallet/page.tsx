"use client";

import React, { useState, useCallback, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Wallet as WalletIcon,
  Smartphone,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  Info,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Zap,
  Shield,
  Coins,
  RefreshCw,
  Download,
  Upload,
  DollarSign
} from 'lucide-react';
import { formatINR } from '@/lib/formatCurrency';

// Types
type TransactionType = 'deposit' | 'withdrawal' | 'transfer_to_spot' | 'transfer_to_funding';
type TransactionStatus = 'completed' | 'pending' | 'failed';
type WalletType = 'spot' | 'funding';
type AssetType = 'INR' | 'USDT' | 'USDC';

interface Transaction {
  id: string;
  type: TransactionType;
  walletType: WalletType;
  method: string;
  amount: number;
  status: TransactionStatus;
  date: Date;
  reference: string;
  upiId?: string;
  fromWallet?: string;
  toWallet?: string;
  asset: string;
  error?: string;
}

interface AssetBalance {
  id: string;
  symbol: string;
  name: string;
  icon: string;
  balance: number;
  available: number;
  inOrders: number;
  valueINR: number;
  priceINR: number;
  change24h: number;
  network: string;
  address: string;
  decimals: number;
}

interface WalletStats {
  totalValueINR: number;
  assets: AssetBalance[];
  totalDeposited: number;
  totalWithdrawn: number;
  activeAssets: number;
  pendingTransactions: number;
  availableBalance: number;
}

// Constants
const WITHDRAWAL_FEE_INR = 100;

// Mock data for wallet assets - adjusted for INR
const mockSpotWalletAssets = [
  {
    id: 'usdt',
    symbol: 'USDT',
    name: 'Tether',
    icon: 'https://cryptologos.cc/logos/tether-usdt-logo.png',
    balance: 1500.25,
    available: 1500.25,
    inOrders: 0,
    valueINR: 1500.25 * 83.5,
    priceINR: 83.5,
    change24h: 0.1,
    network: 'TRC20',
    address: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
    decimals: 6
  },
  {
    id: 'mumbai-index',
    symbol: 'MREI',
    name: 'Mumbai Real Estate Index',
    icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
    balance: 12,
    available: 12,
    inOrders: 0,
    valueINR: 12 * (1050000),
    priceINR: 1050000,
    change24h: 2.4,
    network: 'Polygon',
    address: '0x123...456',
    decimals: 18
  },
  {
    id: 'hyderabad-index',
    symbol: 'HREI',
    name: 'Hyderabad Real Estate Index',
    icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
    balance: 6,
    available: 6,
    inOrders: 0,
    valueINR: 6 * (670000),
    priceINR: 670000,
    change24h: 1.8,
    network: 'Polygon',
    address: '0x789...012',
    decimals: 18
  },
  {
    id: 'bangalore-index',
    symbol: 'BREI',
    name: 'Bangalore Real Estate Index',
    icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
    balance: 20,
    available: 20,
    inOrders: 0,
    valueINR: 20 * (773333),
    priceINR: 773333,
    change24h: 3.2,
    network: 'Ethereum',
    address: '0x345...678',
    decimals: 18
  }
];

const calculateSpotWalletStats = (assets: typeof mockSpotWalletAssets) => {
  const totalValueINR = assets.reduce((sum, asset) => sum + asset.valueINR, 0);
  return {
    totalValueINR,
    totalDeposited: 50000,
    totalWithdrawn: 15000,
    activeAssets: assets.length,
    pendingTransactions: 0,
    availableBalance: assets.reduce((sum, asset) => sum + (asset.available * asset.priceINR), 0),
    assets
  };
};

const mockSpotWalletStats = calculateSpotWalletStats(mockSpotWalletAssets);

// Funding wallet mock data - in INR
const mockFundingWalletStats: WalletStats = {
  totalValueINR: 50000,
  assets: [
    {
      id: 'funding-inr',
      symbol: 'INR',
      name: 'Indian Rupee',
      icon: 'https://flagcdn.com/48x36/in.png',
      balance: 50000,
      available: 50000,
      inOrders: 0,
      valueINR: 50000,
      priceINR: 1,
      change24h: 0,
      network: 'UPI',
      address: '',
      decimals: 2
    }
  ],
  totalDeposited: 100000,
  totalWithdrawn: 50000,
  activeAssets: 1,
  pendingTransactions: 0,
  availableBalance: 50000
};

// Mock transaction data with various assets and types
const mockTransactions: Transaction[] = [
  // Recent transactions
  {
    id: 't1',
    type: 'deposit',
    walletType: 'spot',
    method: 'Polygon',
    amount: 25000, // INR value of USDT
    status: 'completed',
    date: new Date('2025-11-07T14:30:00'),
    reference: 'POLYGON_DEP_001',
    asset: 'USDT'
  },
  {
    id: 't2',
    type: 'deposit',
    walletType: 'funding',
    method: 'UPI',
    amount: 50000,
    status: 'completed',
    date: new Date('2025-11-07T13:15:00'),
    reference: 'UPI_DEP_045',
    asset: 'INR'
  },
  // Asset trades
  {
    id: 't3',
    type: 'withdrawal',
    walletType: 'spot',
    method: 'Polygon',
    amount: 0.5 * 1050000, // INR value of MREI
    status: 'completed',
    date: new Date('2025-11-07T11:45:00'),
    reference: 'TRADE_MREI_USDT',
    asset: 'MREI'
  },
  // Previous day transactions
  {
    id: 't4',
    type: 'transfer_to_spot',
    walletType: 'spot',
    method: 'Internal Transfer',
    amount: 10000, // INR value
    status: 'completed',
    date: new Date('2025-11-06T16:20:00'),
    reference: 'INT_XFER_002',
    asset: 'USDT'
  },
  {
    id: 't5',
    type: 'withdrawal',
    walletType: 'funding',
    method: 'UPI',
    amount: 25000,
    status: 'completed',
    date: new Date('2025-11-06T14:05:00'),
    reference: 'UPI_WIT_012',
    asset: 'INR'
  },
  // Older transactions
  {
    id: 't6',
    type: 'deposit',
    walletType: 'spot',
    method: 'Polygon',
    amount: 2 * 773333, // INR value of BREI
    status: 'completed',
    date: new Date('2025-11-05T10:30:00'),
    reference: 'POLYGON_DEP_002',
    asset: 'BREI'
  },
  {
    id: 't7',
    type: 'transfer_to_funding',
    walletType: 'funding',
    method: 'Internal Transfer',
    amount: 5000, // INR value
    status: 'completed',
    date: new Date('2025-11-05T09:15:00'),
    reference: 'INT_XFER_001',
    asset: 'USDT'
  },
  // Failed transaction example
  {
    id: 't8',
    type: 'withdrawal',
    walletType: 'spot',
    method: 'Polygon',
    amount: 1.5 * 1050000, // INR value of MREI
    status: 'failed',
    date: new Date('2025-11-04T16:45:00'),
    reference: 'WITHDRAW_MREI_001',
    asset: 'MREI',
    error: 'Insufficient gas fee'
  },
  // Pending transaction
  {
    id: 't9',
    type: 'deposit',
    walletType: 'funding',
    method: 'UPI',
    amount: 15000,
    status: 'pending',
    date: new Date('2025-11-04T14:20:00'),
    reference: 'UPI_DEP_044',
    asset: 'INR'
  },
  // Large trade
  {
    id: 't10',
    type: 'withdrawal',
    walletType: 'spot',
    method: 'Polygon',
    amount: 5000, // INR value of USDT
    status: 'completed',
    date: new Date('2025-11-03T11:10:00'),
    reference: 'TRADE_USDT_MREI',
    asset: 'USDT'
  }
];

const spotQuickAmounts: number[] = [1000, 5000, 10000, 25000, 50000];
const quickAmounts: number[] = [100, 500, 1000, 5000, 10000];

export default function WalletPage() {
  // Wallet type state
  const [activeWallet, setActiveWallet] = useState<'spot' | 'funding'>('spot');
  
  // Selected asset
  const [selectedAsset, setSelectedAsset] = useState<string>('USDT');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeAction, setActiveAction] = useState<'deposit' | 'withdraw' | 'transfer'>('deposit');
  const [modalAmount, setModalAmount] = useState<string>('');
  const [modalUpi, setModalUpi] = useState<string>('');
  const [modalAddress, setModalAddress] = useState<string>('');

  useEffect(() => {
    if (!isModalOpen) {
      setModalAmount('');
      setModalUpi('');
      setModalAddress('');
    }
  }, [isModalOpen]);

  // Format functions
  const formatINR = useCallback((amount: number): string => {
    // Round to 2 decimal places to avoid floating point precision issues
    const rounded = Math.round(amount * 100) / 100;
    return rounded.toLocaleString('en-IN', { 
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      useGrouping: true
    });
  }, []);
  
  const validateUpi = useCallback((upi: string): boolean => {
    const upiRegex = /^[a-zA-Z0-9.-]+@[a-zA-Z0-9.-]+$/;
    return upiRegex.test(upi);
  }, []);

  const getAvailable = useCallback((): number => {
    if (activeWallet === 'spot') {
      const asset = mockSpotWalletStats.assets.find(a => a.symbol === selectedAsset);
      return asset ? asset.available * asset.priceINR : 0;
    } else {
      const asset = mockFundingWalletStats.assets.find(a => a.symbol === selectedAsset);
      return asset ? asset.available : 0;
    }
  }, [activeWallet, selectedAsset]);

  const getDepositAddress = useCallback((): string => {
    const asset = mockSpotWalletStats.assets.find(a => a.symbol === selectedAsset);
    return asset ? asset.address : '';
  }, [selectedAsset]);

  const needsUpi = (action: typeof activeAction, wallet: typeof activeWallet): boolean => 
    (action === 'deposit' || action === 'withdraw') && wallet === 'funding';

  const needsAddress = (action: typeof activeAction, wallet: typeof activeWallet): boolean => 
    action === 'withdraw' && wallet === 'spot';

  const quickAmountsForModal = activeWallet === 'spot' ? spotQuickAmounts : quickAmounts;

  const handleConfirm = useCallback(() => {
    const amountStr = modalAmount;
    if (!amountStr || Number.parseFloat(amountStr) <= 0) {
      alert('Please enter a valid amount');
      return;
    }
    const amountNum = Number.parseFloat(amountStr);
    const avail = getAvailable();
    if (amountNum > avail) {
      alert('Insufficient balance');
      return;
    }

    if (needsUpi(activeAction, activeWallet)) {
      if (!modalUpi || !validateUpi(modalUpi)) {
        alert('Please enter a valid UPI ID');
        return;
      }
      if (activeAction === 'deposit' && activeWallet === 'funding' && amountNum < 100) {
        alert('Minimum deposit is INR 100');
        return;
      }
    }

    if (needsAddress(activeAction, activeWallet)) {
      if (!modalAddress) {
        alert('Please enter withdrawal address');
        return;
      }
    }

    if (activeAction === 'deposit') {
      if (activeWallet === 'spot') {
        // Spot deposit (crypto value in INR)
        const asset = mockSpotWalletStats.assets.find(a => a.symbol === selectedAsset);
        if (!asset) {
          alert('Asset not found');
          return;
        }
        const inrAmount = amountNum;
        const tokensToAdd = inrAmount / asset.priceINR;
        asset.balance += tokensToAdd;
        asset.available += tokensToAdd;
        asset.valueINR += inrAmount;
        mockSpotWalletStats.totalValueINR = mockSpotWalletStats.assets.reduce((sum, a) => sum + a.valueINR, 0);
        mockSpotWalletStats.availableBalance += inrAmount;
        console.log(`Deposited ${formatINR(inrAmount)} worth of ${selectedAsset} to Spot Wallet`);
      } else {
        // Funding deposit (INR) - Onramp
        const inrAmount = amountNum;
        let asset = mockFundingWalletStats.assets.find(a => a.symbol === 'INR');
        if (!asset) {
          asset = {
            id: 'funding-inr',
            symbol: 'INR',
            name: 'Indian Rupee',
            icon: 'https://flagcdn.com/48x36/in.png',
            balance: 0,
            available: 0,
            inOrders: 0,
            valueINR: 0,
            priceINR: 1,
            change24h: 0,
            network: 'UPI',
            address: '',
            decimals: 2
          };
          mockFundingWalletStats.assets.push(asset);
        }
        asset.balance += inrAmount;
        asset.available += inrAmount;
        asset.valueINR += inrAmount;
        mockFundingWalletStats.totalValueINR = mockFundingWalletStats.assets.reduce((sum, a) => sum + a.valueINR, 0);
        mockFundingWalletStats.availableBalance += inrAmount;
        console.log(`UPI deposit of ${formatINR(inrAmount)} to ${modalUpi}`);
      }
    } else if (activeAction === 'withdraw') {
      if (activeWallet === 'spot') {
        // Spot withdraw (crypto value in INR)
        const asset = mockSpotWalletStats.assets.find(a => a.symbol === selectedAsset);
        if (!asset) {
          alert('Asset not found');
          return;
        }
        const inrAmountAfterFee = amountNum - WITHDRAWAL_FEE_INR;
        const tokensToWithdraw = inrAmountAfterFee / asset.priceINR;
        asset.balance -= tokensToWithdraw;
        asset.available -= tokensToWithdraw;
        asset.valueINR -= amountNum;
        mockSpotWalletStats.totalValueINR = mockSpotWalletStats.assets.reduce((sum, a) => sum + a.valueINR, 0);
        mockSpotWalletStats.availableBalance -= amountNum;
        console.log(`Withdrew ${formatINR(amountNum)} worth of ${selectedAsset} to ${modalAddress} (fee ${formatINR(WITHDRAWAL_FEE_INR)})`);
      } else {
        // Funding withdraw (INR) - Offramp
        const inrAmount = amountNum;
        const asset = mockFundingWalletStats.assets.find(a => a.symbol === 'INR');
        if (!asset) {
          alert('Asset not found');
          return;
        }
        asset.balance -= inrAmount;
        asset.available -= inrAmount;
        asset.valueINR -= inrAmount;
        mockFundingWalletStats.totalValueINR = mockFundingWalletStats.assets.reduce((sum, a) => sum + a.valueINR, 0);
        mockFundingWalletStats.availableBalance -= inrAmount;
        console.log(`UPI withdrawal of ${formatINR(inrAmount)} to ${modalUpi}`);
      }
    } else if (activeAction === 'transfer') {
      const inrAmount = amountNum;
      if (activeWallet === 'spot') {
        // Spot to Funding (INR value to INR)
        const asset = mockSpotWalletStats.assets.find(a => a.symbol === selectedAsset);
        if (!asset) {
          alert('Asset not found');
          return;
        }
        const tokensToWithdraw = inrAmount / asset.priceINR;
        asset.balance -= tokensToWithdraw;
        asset.available -= tokensToWithdraw;
        asset.valueINR -= inrAmount;
        mockSpotWalletStats.totalValueINR = mockSpotWalletStats.assets.reduce((sum, a) => sum + a.valueINR, 0);
        mockSpotWalletStats.availableBalance -= inrAmount;

        let fundingAsset = mockFundingWalletStats.assets.find(a => a.symbol === 'INR');
        if (!fundingAsset) {
          fundingAsset = {
            id: 'funding-inr',
            symbol: 'INR',
            name: 'Indian Rupee',
            icon: 'https://flagcdn.com/48x36/in.png',
            balance: 0,
            available: 0,
            inOrders: 0,
            valueINR: 0,
            priceINR: 1,
            change24h: 0,
            network: 'UPI',
            address: '',
            decimals: 2
          };
          mockFundingWalletStats.assets.push(fundingAsset);
        }
        fundingAsset.balance += inrAmount;
        fundingAsset.available += inrAmount;
        fundingAsset.valueINR += inrAmount;
        mockFundingWalletStats.totalValueINR = mockFundingWalletStats.assets.reduce((sum, a) => sum + a.valueINR, 0);
        mockFundingWalletStats.availableBalance += inrAmount;

        console.log(`Transferred ${formatINR(inrAmount)} worth of ${selectedAsset} from Spot to Funding`);
      } else {
        // Funding to Spot (INR to USDT tokens)
        const fundingAsset = mockFundingWalletStats.assets.find(a => a.symbol === 'INR');
        if (!fundingAsset) {
          alert('Asset not found');
          return;
        }
        fundingAsset.balance -= inrAmount;
        fundingAsset.available -= inrAmount;
        fundingAsset.valueINR -= inrAmount;
        mockFundingWalletStats.totalValueINR = mockFundingWalletStats.assets.reduce((sum, a) => sum + a.valueINR, 0);
        mockFundingWalletStats.availableBalance -= inrAmount;

        let spotAsset = mockSpotWalletStats.assets.find(a => a.symbol === 'USDT');
        if (!spotAsset) {
          spotAsset = {
            id: 'spot-usdt',
            symbol: 'USDT',
            name: 'Tether',
            icon: 'https://cryptologos.cc/logos/tether-usdt-logo.png',
            balance: 0,
            available: 0,
            inOrders: 0,
            valueINR: 0,
            priceINR: 83.5,
            change24h: 0,
            network: 'TRC20',
            address: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
            decimals: 6
          };
          mockSpotWalletStats.assets.push(spotAsset);
        }
        const tokensToAdd = inrAmount / spotAsset.priceINR;
        spotAsset.balance += tokensToAdd;
        spotAsset.available += tokensToAdd;
        spotAsset.valueINR += inrAmount;
        mockSpotWalletStats.totalValueINR = mockSpotWalletStats.assets.reduce((sum, a) => sum + a.valueINR, 0);
        mockSpotWalletStats.availableBalance += inrAmount;

        console.log(`Transferred ${formatINR(inrAmount)} from Funding to Spot (${tokensToAdd.toFixed(2)} USDT)`);
      }
    }

    setIsModalOpen(false);
  }, [activeAction, activeWallet, selectedAsset, modalAmount, modalUpi, modalAddress, getAvailable, validateUpi, formatINR]);

  const getStatusIcon = useCallback((status: TransactionStatus) => {
    switch(status) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'failed':
        return <XCircle className="w-4 h-4" />;
    }
  }, []);

  const getTransactionTypeLabel = useCallback((type: TransactionType) => {
    switch(type) {
      case 'deposit': return 'Deposit';
      case 'withdrawal': return 'Withdrawal';
      case 'transfer_to_spot': return 'Transfer to Spot';
      case 'transfer_to_funding': return 'Transfer to Funding';
    }
  }, []);

  const getAssetIcon = useCallback((asset: AssetBalance) => {
    if (asset.icon) {
      return (
        <img 
          src={asset.icon} 
          alt={asset.symbol} 
          className="w-6 h-6 rounded-full object-cover"
        />
      );
    }
    
    return (
      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
        <span className="text-xs font-medium">{asset.symbol.substring(0, 2)}</span>
      </div>
    );
  }, []);

  const openModal = useCallback((action: 'deposit' | 'withdraw' | 'transfer') => {
    setActiveAction(action);
    setIsModalOpen(true);
  }, []);

  const renderAssetBalances = useCallback((walletStats: WalletStats) => (
    <div className="space-y-3">
      {walletStats.assets.map((asset) => {
        const isInr = asset.symbol === 'INR';
        
        // Format available balance
        const availableDisplay = (() => {
          if (isInr) return formatINR(asset.available);
          
          // For crypto assets, show more decimal places
          const formatted = Number(asset.available).toLocaleString('en-IN', { 
            minimumFractionDigits: 2,
            maximumFractionDigits: 8,
            useGrouping: true
          });
          return `${formatted} ${asset.symbol}`;
        })();
        
        // Format in-orders amount
        const inOrdersDisplay = (() => {
          if (isInr) return formatINR(asset.inOrders);
          
          const formatted = Number(asset.inOrders).toLocaleString('en-IN', { 
            minimumFractionDigits: 2,
            maximumFractionDigits: 8,
            useGrouping: true
          });
          return `${formatted} ${asset.symbol}`;
        })();
        const changeIcon = asset.change24h >= 0 ? '↑' : '↓';
        const changeClass = asset.change24h >= 0 ? 'text-purple-500' : 'text-red-500';
        return (
          <div key={asset.id} className="bg-white rounded-xl shadow-sm border border-purple-100 overflow-hidden hover:shadow-md transition-shadow">
            <div className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  {getAssetIcon(asset)}
                  <div>
                    <p className="font-medium text-slate-900">{asset.name} <span className="text-slate-500">({asset.network})</span></p>
                    <p className="text-sm text-slate-500">{asset.symbol}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">
                    {availableDisplay}
                  </p>
                  <p className="text-sm text-slate-500">
                    INR {formatINR(asset.valueINR)}
                  </p>
                </div>
              </div>
              
              <div className="mt-3 pt-3 border-t border-purple-100 flex justify-between text-sm">
                <div className="text-slate-500">
                  <span>In Orders:</span>
                  <span className="ml-1 font-medium text-slate-700">
                    {inOrdersDisplay}
                  </span>
                </div>
                <div className={changeClass}>
                  {changeIcon} {Math.abs(asset.change24h)}%
                </div>
              </div>
              
              {asset.address && (
                <div className="mt-2 pt-2 border-t border-purple-100">
                  <p className="text-xs text-slate-400 truncate">
                    {asset.address}
                  </p>
                </div>
              )}
            </div>
            
            <div className="bg-white/50 px-4 py-2 flex justify-end space-x-2">
              <button 
                className="px-3 py-1 text-sm bg-white border border-purple-200 rounded-md text-purple-600 hover:bg-purple-50"
                onClick={() => {
                  setSelectedAsset(asset.symbol);
                  openModal('deposit');
                }}
              >
                <Download className="w-3 h-3 inline mr-1" />
                Deposit
              </button>
              <button 
                className="px-3 py-1 text-sm bg-white border border-purple-200 rounded-md text-purple-600 hover:bg-purple-50"
                onClick={() => {
                  setSelectedAsset(asset.symbol);
                  openModal('withdraw');
                }}
              >
                <Upload className="w-3 h-3 inline mr-1" />
                Withdraw
              </button>
              <button 
                className="px-3 py-1 text-sm bg-white border border-purple-200 rounded-md text-purple-600 hover:bg-purple-50"
                onClick={() => {
                  setSelectedAsset(asset.symbol);
                  openModal('transfer');
                }}
              >
                <ArrowLeftRight className="w-3 h-3 inline mr-1" />
                Transfer
              </button>
            </div>
          </div>
        );
      })}
    </div>
  ), [getAssetIcon, formatINR, openModal]);

  const fundingInrAvailable = mockFundingWalletStats.assets.find(a => a.symbol === 'INR')?.available || 0;

  const modalTitle = `${activeAction.charAt(0).toUpperCase() + activeAction.slice(1)} ${selectedAsset}`;
  const modalDescription = activeAction === 'transfer' 
    ? (activeWallet === 'spot' ? 'Transfer to your Funding Wallet' : 'Transfer to your Spot Wallet')
    : '';

  const isButtonDisabled = !modalAmount || Number.parseFloat(modalAmount) <= 0 || 
    (needsUpi(activeAction, activeWallet) && (!modalUpi || !validateUpi(modalUpi))) ||
    (needsAddress(activeAction, activeWallet) && !modalAddress) ||
    Number.parseFloat(modalAmount) > getAvailable();

  return (
    <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
      <main className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-3xl font-bold text-slate-900">My Wallets</h1>
                <p className="text-slate-600 mt-1">Manage your trading and funding accounts</p>
              </div>
            </div>
          </div>

          {/* Wallet Switcher */}
          <div className="flex gap-3 p-1.5 bg-white/50 rounded-xl w-fit border border-purple-200">
            <button
              onClick={() => setActiveWallet('spot')}
              className={`px-6 py-3 rounded-lg font-semibold text-sm transition-all duration-200 flex items-center gap-2 ${
                activeWallet === 'spot'
                  ? 'bg-white text-slate-900 shadow-md'
                  : 'text-slate-600 hover:text-purple-600'
              }`}
            >
              <Coins className="w-4 h-4" />
              Spot Wallet
            </button>
            <button
              onClick={() => setActiveWallet('funding')}
              className={`px-6 py-3 rounded-lg font-semibold text-sm transition-all duration-200 flex items-center gap-2 ${
                activeWallet === 'funding'
                  ? 'bg-white text-slate-900 shadow-md'
                  : 'text-slate-600 hover:text-purple-600'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              Funding Wallet
            </button>
          </div>
        </header>

        {/* Spot Wallet Section */}
        {activeWallet === 'spot' && (
          <div className="space-y-6">
            {/* Spot Wallet Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 border-0 rounded-2xl p-6 text-white shadow-xl">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-purple-100 text-sm font-medium mb-2">Available Balance</p>
                    <p className="text-3xl font-bold">INR {formatINR(mockSpotWalletStats.availableBalance)}</p>
                    <p className="text-xs text-purple-100 mt-1">Indian Rupees</p>
                  </div>
                  <div className="p-2.5 bg-white/20 rounded-lg backdrop-blur-sm">
                    <Coins className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-purple-100 text-xs">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Ready for trading</span>
                </div>
              </Card>

              <Card className="bg-white border border-purple-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium mb-2">Total Deposited</p>
                    <p className="text-2xl font-bold text-slate-900">INR {formatINR(mockSpotWalletStats.totalDeposited)}</p>
                    <p className="text-xs text-slate-500 mt-1">INR</p>
                  </div>
                  <div className="p-2.5 bg-purple-50 rounded-lg">
                    <ArrowDownRight className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
              </Card>

              <Card className="bg-white border border-purple-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium mb-2">Total Withdrawn</p>
                    <p className="text-2xl font-bold text-slate-900">INR {formatINR(mockSpotWalletStats.totalWithdrawn)}</p>
                    <p className="text-xs text-slate-500 mt-1">INR</p>
                  </div>
                  <div className="p-2.5 bg-purple-50 rounded-lg">
                    <Upload className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
              </Card>

              <Card className="bg-white border border-purple-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium mb-2">Active Assets</p>
                    <p className="text-2xl font-bold text-slate-900">{mockSpotWalletStats.activeAssets}</p>
                    <p className="text-xs text-slate-500 mt-1">Crypto tokens</p>
                  </div>
                  <div className="p-2.5 bg-purple-50 rounded-lg">
                    <Coins className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
              </Card>
            </div>

            {/* Assets */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
                <Coins className="w-5 h-5" />
                Assets
              </h3>
              {renderAssetBalances(mockSpotWalletStats)}
            </div>
          </div>
        )}

        {/* Funding Wallet Section */}
        {activeWallet === 'funding' && (
          <div className="space-y-6">
            {/* Funding Wallet Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 border-0 rounded-2xl p-6 text-white shadow-xl">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-purple-100 text-sm font-medium mb-2">Available Balance</p>
                    <p className="text-3xl font-bold">INR {formatINR(mockFundingWalletStats.availableBalance)}</p>
                    <p className="text-xs text-purple-100 mt-1">Indian Rupees</p>
                  </div>
                  <div className="p-2.5 bg-white/20 rounded-lg backdrop-blur-sm">
                    <Smartphone className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-purple-100 text-xs">
                  <Shield className="w-3.5 h-3.5" />
                  <span>UPI secured</span>
                </div>
              </Card>

              <Card className="bg-white border border-purple-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium mb-2">Total Deposited</p>
                    <p className="text-2xl font-bold text-slate-900">INR {formatINR(mockFundingWalletStats.totalDeposited)}</p>
                    <p className="text-xs text-slate-500 mt-1">Via UPI</p>
                  </div>
                  <div className="p-2.5 bg-purple-50 rounded-lg">
                    <ArrowDownRight className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
              </Card>

              <Card className="bg-white border border-purple-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium mb-2">Total Withdrawn</p>
                    <p className="text-2xl font-bold text-slate-900">INR {formatINR(mockFundingWalletStats.totalWithdrawn)}</p>
                    <p className="text-xs text-slate-500 mt-1">Via UPI</p>
                  </div>
                  <div className="p-2.5 bg-purple-50 rounded-lg">
                    <Upload className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
              </Card>

              <Card className="bg-white border border-purple-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium mb-2">Pending</p>
                    <p className="text-2xl font-bold text-slate-900">{mockFundingWalletStats.pendingTransactions}</p>
                    <p className="text-xs text-slate-500 mt-1">Transactions</p>
                  </div>
                  <div className="p-2.5 bg-purple-50 rounded-lg">
                    <Clock className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
              </Card>
            </div>

            {/* Assets */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
                <Coins className="w-5 h-5" />
                Assets
              </h3>
              {renderAssetBalances(mockFundingWalletStats)}
            </div>
          </div>
        )}

        {/* Transaction History */}
        <Card className="bg-white border border-purple-200 rounded-2xl overflow-hidden shadow-lg">
          <div className="p-6 border-b border-purple-200 bg-gradient-to-r from-white/50 to-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Transaction History</h2>
                <p className="text-slate-600 mt-1">
                  {activeWallet === 'spot' ? 'Spot Wallet transactions' : 'Funding Wallet transactions'}
                </p>
              </div>
              <Badge className="bg-white/50 text-purple-700 hover:bg-white/50 border-purple-200">
                {mockTransactions.filter(t => t.walletType === activeWallet).length} transactions
              </Badge>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-purple-200 bg-white/50">
                  <th className="text-left p-4 text-xs font-semibold text-slate-600 uppercase">Date & Time</th>
                  <th className="text-left p-4 text-xs font-semibold text-slate-600 uppercase">Type</th>
                  <th className="text-left p-4 text-xs font-semibold text-slate-600 uppercase">Reference</th>
                  <th className="text-right p-4 text-xs font-semibold text-slate-600 uppercase">Amount</th>
                  <th className="text-right p-4 text-xs font-semibold text-slate-600 uppercase">Status</th>
                </tr>
              </thead>
              <tbody>
                {mockTransactions
                  .filter(t => t.walletType === activeWallet)
                  .map((transaction) => {
                    const amountDisplay = (() => {
                      const sign = transaction.type === 'deposit' || transaction.type === 'transfer_to_spot' ? '+' : '-';
                      const isCrypto = transaction.asset && transaction.asset !== 'INR';
                      
                      if (isCrypto) {
                        // For crypto, show more decimal places
                        const formattedAmount = Number(transaction.amount).toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 8,
                          useGrouping: true
                        });
                        return `${sign} ${formattedAmount} ${transaction.asset}`;
                      } else {
                        // Use INR formatting
                        return `${sign} ${formatINR(transaction.amount)}`;
                      }
                    })();
                    const typeClass = transaction.type === 'deposit' || transaction.type === 'transfer_to_spot'
                      ? 'bg-purple-500/20 text-purple-700 hover:bg-purple-500/20'
                      : transaction.type === 'withdrawal'
                      ? 'bg-purple-500/20 text-purple-700 hover:bg-purple-500/20'
                      : 'bg-purple-500/20 text-purple-700 hover:bg-purple-500/20';
                    const typeIcon = transaction.type === 'deposit' || transaction.type === 'transfer_to_spot' ? (
                      <ArrowDownRight className="w-3 h-3" />
                    ) : transaction.type === 'withdrawal' ? (
                      <ArrowUpRight className="w-3 h-3" />
                    ) : (
                      <ArrowLeftRight className="w-3 h-3" />
                    );
                    const statusClass = transaction.status === 'completed'
                      ? 'bg-purple-500/20 text-purple-700 hover:bg-purple-500/20'
                      : transaction.status === 'pending'
                      ? 'bg-yellow-500/20 text-yellow-700 hover:bg-yellow-500/20'
                      : 'bg-red-500/20 text-red-700 hover:bg-red-500/20';
                    return (
                      <tr key={transaction.id} className="border-b border-purple-200 hover:bg-white/50 transition-colors">
                        <td className="p-4">
                          <p className="text-sm font-medium text-slate-900">
                            {transaction.date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                          <p className="text-xs text-slate-500">
                            {transaction.date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </td>
                        <td className="p-4">
                          <Badge
                            className={`${typeClass} flex items-center gap-1 w-fit`}
                          >
                            {typeIcon}
                            {getTransactionTypeLabel(transaction.type)}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            {transaction.upiId ? (
                              <Smartphone className="w-4 h-4 text-slate-400" />
                            ) : (
                              <Coins className="w-4 h-4 text-slate-400" />
                            )}
                            <div>
                              <p className="text-sm font-mono text-slate-900">{transaction.reference}</p>
                              {transaction.upiId && (
                                <p className="text-xs text-slate-500">{transaction.upiId}</p>
                              )}
                              {transaction.fromWallet && (
                                <p className="text-xs text-slate-500">{transaction.fromWallet} → {transaction.toWallet}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <p className={`font-bold text-base ${
                            transaction.type === 'deposit' || transaction.type === 'transfer_to_spot'
                              ? 'text-purple-600'
                              : 'text-slate-900'
                          }`}>
                            {amountDisplay}
                          </p>
                        </td>
                        <td className="p-4 text-right">
                          <Badge
                            className={`${statusClass} flex items-center gap-1 w-fit ml-auto capitalize`}
                          >
                            {getStatusIcon(transaction.status)}
                            {transaction.status}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </Card>
      </main>

      {/* Action Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{modalTitle}</DialogTitle>
            {modalDescription && <DialogDescription>{modalDescription}</DialogDescription>}
          </DialogHeader>
          <div className="space-y-4 py-4">
            {activeAction === 'deposit' && activeWallet === 'spot' && selectedAsset !== 'INR' && (
              <div>
                <label className="text-sm font-medium block mb-2">Deposit Address</label>
                <Input 
                  readOnly 
                  value={getDepositAddress()} 
                  className="font-mono" 
                />
                <p className="text-xs text-muted-foreground mt-1">Send {selectedAsset} to this address. Funds will be credited after network confirmation.</p>
              </div>
            )}
            {needsUpi(activeAction, activeWallet) && (
              <div className="space-y-1">
                <label className="text-sm font-medium block">UPI ID</label>
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="user@paytm"
                    className="pl-10 h-10"
                    value={modalUpi}
                    onChange={(e) => setModalUpi(e.target.value.toLowerCase())}
                  />
                  <Smartphone className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
                {modalUpi && !validateUpi(modalUpi) && (
                  <p className="text-xs text-destructive">Enter a valid UPI ID (e.g., user@paytm)</p>
                )}
              </div>
            )}
            {needsAddress(activeAction, activeWallet) && (
              <div className="space-y-1">
                <label className="text-sm font-medium block">Withdrawal Address</label>
                <Input
                  type="text"
                  placeholder="Enter wallet address"
                  className="font-mono h-10"
                  value={modalAddress}
                  onChange={(e) => setModalAddress(e.target.value)}
                />
              </div>
            )}
            <div className="space-y-1">
              <label className="text-sm font-medium block">
                Amount (INR)
              </label>
              <Input
                type="number"
                placeholder="0.00"
                className="h-10 text-lg"
                value={modalAmount}
                onChange={(e) => setModalAmount(e.target.value)}
                min={activeWallet === 'funding' && activeAction === 'deposit' ? '100' : '0'}
              />
              <p className="text-xs text-muted-foreground">
                Available: {selectedAsset === 'INR' 
                  ? formatINR(getAvailable())
                  : `${Number(getAvailable()).toLocaleString('en-IN', { 
                      minimumFractionDigits: 2, 
                      maximumFractionDigits: 8 
                    })} ${selectedAsset}`}
              </p>
              {modalAmount && Number.parseFloat(modalAmount) > getAvailable() && (
                <p className="text-xs text-destructive">Insufficient balance</p>
              )}
            </div>
            <div>
              <p className="text-xs font-semibold mb-2">Quick Amounts</p>
              <div className="grid grid-cols-5 gap-2">
                {quickAmountsForModal.map((amt: number) => (
                  <Button
                    key={amt}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const current = modalAmount ? Number.parseFloat(modalAmount) : 0;
                      setModalAmount((current + amt).toFixed(2));
                    }}
                  >
                    +{amt >= 1000 ? `${amt / 1000}K` : amt}
                  </Button>
                ))}
              </div>
            </div>
            {activeAction === 'withdraw' && activeWallet === 'spot' && (
              <div className="bg-purple-50 p-3 rounded-md space-y-1 border border-purple-200">
                <div className="flex justify-between text-xs">
                  <span>Network Fee</span>
                  <span>INR {WITHDRAWAL_FEE_INR.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs font-semibold text-foreground">
                  <span>You'll Receive</span>
                  <span>
                    {modalAmount 
                      ? selectedAsset === 'INR' 
                        ? formatINR(Number.parseFloat(modalAmount) - WITHDRAWAL_FEE_INR)
                        : `${(Number.parseFloat(modalAmount) - WITHDRAWAL_FEE_INR).toLocaleString('en-IN', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 8
                          })} ${selectedAsset}`
                      : `0.00 ${selectedAsset}`}
                  </span>
                </div>
              </div>
            )}
            {(activeAction === 'transfer' || (activeAction === 'deposit' && activeWallet === 'funding')) && (
              <div className="bg-purple-50 p-3 rounded-md space-y-1 border border-purple-200">
                <div className="flex justify-between text-xs">
                  <span>Fee</span>
                  <span className="text-purple-600">Free</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Processing Time</span>
                  <span>Instant</span>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={isButtonDisabled} className="bg-purple-500 hover:bg-purple-600">
              {activeAction.charAt(0).toUpperCase() + activeAction.slice(1)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}