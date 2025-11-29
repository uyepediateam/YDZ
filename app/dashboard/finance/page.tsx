'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DollarSign, Wallet, TrendingDown, Building } from 'lucide-react';
import { getFinanceStats, getCashFlowChartData } from '@/actions/finance';
import { RevenueChart } from '@/components/charts/RevenueChart';
import Link from 'next/link';

interface ChannelBalance {
  name: string;
  balance: number;
  pending: number;
}

interface FinancialStats {
  totalRevenue: number;
  totalNetRevenue: number;
  totalProfit: number;
  totalExpenses: number;
  netProfitAfterOpex: number;
  totalCashOnHand: number;
  totalPendingInChannels: number;
  channelBalances: Record<string, ChannelBalance>;
}

export default function FinancePage() {
  const [stats, setStats] = React.useState<FinancialStats | null>(null);
  const [chartData, setChartData] = React.useState<{date: string, income: number, expense: number}[]>([]);

  React.useEffect(() => {
    Promise.all([getFinanceStats(), getCashFlowChartData()]).then(([s, c]) => {
        setStats(s);
        setChartData(c);
    });
  }, []);

  if (!stats) return <div className="p-8">Loading financial data...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Financial Overview</h1>
          <p className="text-muted-foreground">Manage P&L, Expenses, and Cash Flow.</p>
        </div>
        <div className="space-x-2">
            <Link href="/dashboard/finance/expenses">
                <Button variant="outline">Manage Expenses</Button>
            </Link>
            <Link href="/dashboard/finance/withdrawals">
                 <Button>Log Withdrawal</Button>
            </Link>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit (Post-OPEX)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.netProfitAfterOpex >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${stats.netProfitAfterOpex.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Operating Profit (Gross - Expenses)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses (OPEX)</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">${stats.totalExpenses.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Marketing, Software, Salaries...</p>
          </CardContent>
        </Card>

        <Card>
           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cash On Hand</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalCashOnHand.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Liquid (Withdrawals - Expenses)</p>
          </CardContent>
        </Card>

        <Card>
           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending in Channels</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">${stats.totalPendingInChannels.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Available to Withdraw</p>
          </CardContent>
        </Card>
      </div>

      {/* CHART & BREAKDOWN */}
      <div className="grid gap-4 md:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Cash Flow & P&L</CardTitle>
             <CardDescription>Daily Net Revenue vs Expenses</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <RevenueChart data={chartData} />
          </CardContent>
        </Card>

        <Card className="col-span-3">
            <CardHeader>
                <CardTitle>Channel Balances</CardTitle>
                <CardDescription>Estimated funds held by platforms</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {Object.values(stats.channelBalances).map((ch) => (
                        <div key={ch.name} className="flex items-center">
                            <div className="flex-1 space-y-1">
                                <p className="text-sm font-medium leading-none">{ch.name}</p>
                                <p className="text-xs text-muted-foreground">
                                    Pending Payout
                                </p>
                            </div>
                            <div className="font-bold">
                                ${ch.balance.toFixed(2)}
                            </div>
                        </div>
                    ))}
                    {Object.keys(stats.channelBalances).length === 0 && (
                        <p className="text-muted-foreground text-sm">No channel data available.</p>
                    )}
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
