import React, { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  RefreshCcw,
  LayoutDashboard,
  Box,
  Users,
  Search,
  Bell,
  Settings,
  Filter,
  Calendar,
  ChevronDown
} from 'lucide-react';
import { format, parseISO, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import KPICard from './components/KPICard';
import SalesTable from './components/SalesTable';
import { RevenueTrendChart, ChannelRevenueChart, TopProductsChart } from './components/DashboardCharts';
import InsightsPanel from './components/InsightsPanel';

function App() {
  const [allData, setAllData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filter States
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedProduct, setSelectedProduct] = useState('All');
  const [selectedChannel, setSelectedChannel] = useState('All');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/sales');
        if (!response.ok) throw new Error('Failed to fetch from API');
        const parsedData = await response.json();
        
        setAllData(parsedData);
        
        // Set initial date range
        if (parsedData.length > 0) {
          const dates = parsedData.map(d => d.date).sort();
          setDateRange({ start: dates[0], end: dates[dates.length - 1] });
        }
        setLoading(false);
      } catch (err) {
        console.error("Fetch Error:", err);
        setError("Failed to load dashboard data from API. Please ensure the backend server is running.");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter Logic
  const filteredData = useMemo(() => {
    return allData.filter(item => {
      const itemDate = item.date;
      const dateMatch = (!dateRange.start || itemDate >= dateRange.start) && 
                       (!dateRange.end || itemDate <= dateRange.end);
      const productMatch = selectedProduct === 'All' || item.product === selectedProduct;
      const channelMatch = selectedChannel === 'All' || item.channel === selectedChannel;
      
      return dateMatch && productMatch && channelMatch;
    });
  }, [allData, dateRange, selectedProduct, selectedChannel]);

  // Derived Values
  const products = useMemo(() => ['All', ...new Set(allData.map(d => d.product))], [allData]);
  const channels = useMemo(() => ['All', ...new Set(allData.map(d => d.channel))], [allData]);

  const kpis = useMemo(() => {
    let revenue = 0;
    let orders = 0;
    let cost = 0;

    filteredData.forEach(row => {
      revenue += row.revenue || 0;
      orders += row.orders || 0;
      cost += row.cost || 0;
    });

    return {
      totalRevenue: revenue,
      totalOrders: orders,
      totalProfit: revenue - cost,
      aov: orders > 0 ? revenue / orders : 0
    };
  }, [filteredData]);

  // Chart Data Calculations
  const revenueTrendData = useMemo(() => {
    const dailyData = {};
    filteredData.forEach(row => {
      const date = row.date;
      dailyData[date] = (dailyData[date] || 0) + (row.revenue || 0);
    });
    
    return Object.entries(dailyData)
      .map(([date, revenue]) => ({ date, revenue }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredData]);

  const channelRevenueData = useMemo(() => {
    const channelData = {};
    filteredData.forEach(row => {
      const channel = row.channel;
      channelData[channel] = (channelData[channel] || 0) + (row.revenue || 0);
    });
    
    return Object.entries(channelData)
      .map(([channel, revenue]) => ({ channel, revenue }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [filteredData]);

  const topProductsData = useMemo(() => {
    const productData = {};
    filteredData.forEach(row => {
      const product = row.product;
      productData[product] = (productData[product] || 0) + (row.revenue || 0);
    });
    
    return Object.entries(productData)
      .map(([product, revenue]) => ({ product, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [filteredData]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <RefreshCcw className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="max-w-md rounded-xl border border-destructive/20 bg-destructive/10 p-6 text-center shadow-lg">
          <h2 className="text-lg font-bold text-destructive">Dashboard Error</h2>
          <p className="mt-2 text-sm text-destructive/80">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f8fafc] dark:bg-background">
      {/* Sidebar - Desktop Only */}
      <aside className="hidden w-64 border-r border-border bg-white p-6 dark:bg-card lg:block">
        <div className="flex items-center gap-2 px-2 pb-8">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <LayoutDashboard size={20} />
          </div>
          <span className="text-xl font-bold tracking-tight">Antigravity</span>
        </div>
        
        <nav className="space-y-1">
          <a href="#" className="flex items-center gap-3 rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
            <LayoutDashboard size={18} />
            Overview
          </a>
          <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted">
            <BarChart3 size={18} />
            Analytics
          </a>
          <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted">
            <Box size={18} />
            Products
          </a>
          <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted">
            <Users size={18} />
            Customers
          </a>
        </nav>

        <div className="mt-auto pt-8">
          <div className="rounded-xl bg-muted/50 p-4">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Support</p>
            <div className="mt-4 space-y-1">
              <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted">
                <Settings size={18} />
                Settings
              </a>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Top Header */}
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border bg-white/80 px-8 backdrop-blur-md dark:bg-card/80">
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
              <input 
                type="text" 
                placeholder="Search analytics..." 
                className="h-9 w-64 rounded-full border border-border bg-muted/30 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="relative rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted">
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
            </button>
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary to-blue-400"></div>
          </div>
        </header>

        <div className="p-8">
          {/* Dashboard Header & Filters */}
          <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
              <p className="text-muted-foreground">Monitor your business performance in real-time.</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-4">
              {/* Date Filter */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase">Date Range</label>
                <div className="flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 text-sm font-medium dark:bg-card shadow-sm">
                  <Calendar size={16} className="text-muted-foreground" />
                  <input 
                    type="date" 
                    value={dateRange.start} 
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    className="bg-transparent outline-none cursor-pointer"
                  />
                  <span>to</span>
                  <input 
                    type="date" 
                    value={dateRange.end} 
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    className="bg-transparent outline-none cursor-pointer"
                  />
                </div>
              </div>

              {/* Product Filter */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase">Product</label>
                <div className="relative">
                  <select 
                    value={selectedProduct}
                    onChange={(e) => setSelectedProduct(e.target.value)}
                    className="h-9 w-40 rounded-lg border border-border bg-white px-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 appearance-none dark:bg-card shadow-sm pr-10"
                  >
                    {products.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                </div>
              </div>

              {/* Channel Filter */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase">Channel</label>
                <div className="relative">
                  <select 
                    value={selectedChannel}
                    onChange={(e) => setSelectedChannel(e.target.value)}
                    className="h-9 w-40 rounded-lg border border-border bg-white px-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 appearance-none dark:bg-card shadow-sm pr-10"
                  >
                    {channels.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                </div>
              </div>

              <button className="mt-auto flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90">
                Download Report
              </button>
            </div>
          </div>

          {/* KPI Cards Grid */}
          <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <KPICard 
              title="Total Revenue" 
              value={formatCurrency(kpis.totalRevenue)} 
              icon={DollarSign}
              trend="up"
              trendValue="12.5%"
            />
            <KPICard 
              title="Orders" 
              value={kpis.totalOrders} 
              icon={ShoppingCart}
              trend="up"
              trendValue="8.2%"
            />
            <KPICard 
              title="Total Profit" 
              value={formatCurrency(kpis.totalProfit)} 
              icon={TrendingUp}
              trend="up"
              trendValue="14.1%"
            />
            <KPICard 
              title="Avg. Order Value" 
              value={formatCurrency(kpis.aov)} 
              icon={BarChart3}
              trend="down"
              trendValue="2.3%"
            />
          </div>

          {/* Insights Section */}
          <div className="mb-8">
            <h2 className="mb-4 text-xl font-bold tracking-tight">Business Insights</h2>
            <InsightsPanel data={filteredData} kpis={kpis} />
          </div>

          {/* Charts Grid */}
          <div className="mb-8 grid gap-6 lg:grid-cols-3">
            {/* Revenue Trend */}
            <div className="lg:col-span-2 bg-card rounded-xl border border-border p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold tracking-tight">Revenue Trend</h3>
                  <p className="text-xs text-muted-foreground font-medium uppercase mt-1">Daily revenue performance</p>
                </div>
              </div>
              <RevenueTrendChart data={revenueTrendData} />
            </div>

            {/* Revenue by Channel */}
            <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
              <div className="mb-6">
                <h3 className="text-lg font-bold tracking-tight">Revenue by Channel</h3>
                <p className="text-xs text-muted-foreground font-medium uppercase mt-1">Acquisition distribution</p>
              </div>
              <ChannelRevenueChart data={channelRevenueData} />
            </div>
            
            {/* Top Products */}
            <div className="lg:col-span-3 bg-card rounded-xl border border-border p-6 shadow-sm">
              <div className="mb-6">
                <h3 className="text-lg font-bold tracking-tight">Top Products by Revenue</h3>
                <p className="text-xs text-muted-foreground font-medium uppercase mt-1">Highest grossing items in selected period</p>
              </div>
              <TopProductsChart data={topProductsData} />
            </div>
          </div>

          {/* Table Section */}
          <div className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight">Recent Sales Transactions</h2>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">Showing {filteredData.length} entries</span>
                <button className="text-sm font-medium text-primary hover:underline ml-4">View All</button>
              </div>
            </div>
            <SalesTable data={filteredData} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
