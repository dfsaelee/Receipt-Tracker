import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { cpiService } from '../services/cpiService';
import { categoryService } from '../services/categoryService';
import {
  getMonthlySummary,
  getTotalSpending,
  getRecentReceipts
} from '../services/receiptServices';
import CPIComparisonChart from '../components/charts/CPIComparisonChart';
import { getDateRange } from '../components/charts/cpiChartUtils';
import type { MonthlySummary, PersonalCPI, Receipt, CPIComparisonTimeSeries, Category } from '../types/receipt';

export default function DashboardPage() {
  const navigate = useNavigate();

  // Global data state
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary[]>([]);
  const [totalSpending, setTotalSpending] = useState<number>(0);
  const [recentReceipts, setRecentReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);

  // Category Spending Chart state
  const [categoryPersonalCPI, setCategoryPersonalCPI] = useState<PersonalCPI | null>(null);
  const [categoryYear, setCategoryYear] = useState<number>(new Date().getFullYear());
  const [categoryMonth, setCategoryMonth] = useState<number>(new Date().getMonth() + 1);
  const [categoryRefreshing, setCategoryRefreshing] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  // CPI Comparison Chart state (time-series)
  const [cpiTimeSeriesData, setCpiTimeSeriesData] = useState<CPIComparisonTimeSeries[]>([]);
  const [cpiTimeRange, setCpiTimeRange] = useState<'3M' | '6M' | '1Y' | '2Y'>('6M');
  const [cpiMetricType, setCpiMetricType] = useState<'mom' | 'yoy'>('mom');
  const [selectedTimeSeriesCategory, setSelectedTimeSeriesCategory] = useState<number | 'all'>('all');
  const [categories, setCategories] = useState<Category[]>([]);
  const [cpiRefreshing, setCpiRefreshing] = useState(false);
  const [cpiError, setCpiError] = useState<string | null>(null);

  // Initial load - fetch all data
  useEffect(() => {
    loadAllDashboardData();
  }, []);

  // Refresh category chart when its filters change
  useEffect(() => {
    if (!loading) {
      refreshCategoryData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryYear, categoryMonth, loading]);


  // Refresh CPI chart when time range, metric type, or category changes
  useEffect(() => {
    if (!loading) {
      refreshCPIData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cpiTimeRange, cpiMetricType, selectedTimeSeriesCategory, loading]);

  const loadAllDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch global data
      const [monthly, total, recent, categoryList] = await Promise.all([
        getMonthlySummary(),
        getTotalSpending(),
        getRecentReceipts(),
        categoryService.getAllCategories(),
      ]);

      setMonthlySummary(monthly);
      setTotalSpending(total.totalSpending || 0);
      setRecentReceipts(recent);
      setCategories(categoryList);

      // Fetch category chart data (current month) - don't let errors crash the dashboard
      try {
        await refreshCategoryData();
      } catch (err) {
        console.error('Category data fetch failed during initial load:', err);
      }

      // Fetch CPI chart data (current month) - don't let errors crash the dashboard
      try {
        await refreshCPIData();
      } catch (err) {
        console.error('CPI data fetch failed during initial load:', err);
      }

    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshCategoryData = async () => {
    try {
      setCategoryRefreshing(true);
      setCategoryError(null);

      const personal = await cpiService.getPersonalCpi(categoryYear, categoryMonth);
      setCategoryPersonalCPI(personal);

    } catch (error) {
      console.error('Failed to refresh category data:', error);
      setCategoryError(error instanceof Error ? error.message : 'Failed to load category data');
      // Set to null on error to prevent crashes
      setCategoryPersonalCPI(null);
    } finally {
      setCategoryRefreshing(false);
    }
  };

  const refreshCPIData = async () => {
    try {
      setCpiRefreshing(true);
      setCpiError(null);

      const { startDate, endDate } = getDateRange(cpiTimeRange);
      const categoryIdParam = selectedTimeSeriesCategory === 'all' ? undefined : selectedTimeSeriesCategory;
      const timeSeriesData = await cpiService.getComparisonTimeSeries(startDate, endDate, categoryIdParam);
      setCpiTimeSeriesData(timeSeriesData);

    } catch (error) {
      console.error('Failed to refresh CPI data:', error);
      setCpiError(error instanceof Error ? error.message : 'Failed to load CPI data');
      setCpiTimeSeriesData([]);
    } finally {
      setCpiRefreshing(false);
    }
  };

  const handleCalculateCPI = async () => {
    try {
      setCpiRefreshing(true);

      // Call the calculate endpoint to recalculate ALL personal CPI (past 2 years)
      const response = await cpiService.calculateAllPersonalCpi();
      console.log('CPI calculation triggered:', response);

      // Refresh the CPI data after calculation
      await refreshCPIData();

    } catch (error) {
      console.error('Failed to calculate CPI:', error);
      alert('Failed to calculate CPI. Please try again.');
    } finally {
      setCpiRefreshing(false);
    }
  };

  // Transform monthly data for chart
  const getMonthlyChartData = () => {
    if (!monthlySummary || monthlySummary.length === 0) return [];

    const sorted = [...monthlySummary].sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });

    return sorted.map(item => ({
      // Safe: generate month name from date instead of trusting backend string
      month: `${new Date(item.year, item.month - 1).toLocaleString('default', { month: 'short' })} ${item.year}`,
      spending: item.totalAmount,
    }));
  };

  // Get spending by category for category chart
  const getCategorySpendingData = () => {
    if (!categoryPersonalCPI || !categoryPersonalCPI.categories) return [];

    return categoryPersonalCPI.categories
      .filter((c: any) => c.spending > 0)
      .map((category: any) => ({
        name: category.categoryName,
        value: category.spending,
        percentage: category.weightPercent,
      }))
      .sort((a: any, b: any) => b.value - a.value);
  };


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3">
          <img src="/receipt_logo.svg" alt="Receipt Logo" className="w-8 h-8" />
          <div className="text-2xl">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-gray-500 text-sm font-medium">Total Spending (All Time)</h3>
            <p className="text-3xl font-bold mt-2">${totalSpending.toFixed(2)}</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-gray-500 text-sm font-medium">Total Receipts</h3>
            <p className="text-3xl font-bold mt-2">{recentReceipts.length}</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-gray-500 text-sm font-medium">
              {new Date(categoryYear, categoryMonth - 1).toLocaleString('default', { month: 'short', year: 'numeric' })}
            </h3>
            <p className="text-3xl font-bold mt-2">
              ${categoryPersonalCPI?.totalSpending?.toFixed(2) ?? '0.00'}
            </p>
            {categoryPersonalCPI && categoryPersonalCPI.momChangePercent !== null && categoryPersonalCPI.momChangePercent !== undefined && (
              <p className={`text-sm mt-1 font-semibold ${categoryPersonalCPI.momChangePercent > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {categoryPersonalCPI.momChangePercent > 0 ? '↑' : '↓'} {Math.abs(categoryPersonalCPI.momChangePercent).toFixed(2)}% vs last month
              </p>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow flex justify-center items-center">
            <button
              onClick={() => navigate('/upload')}
              className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 font-medium transition"
            >
              + Upload Receipt
            </button>
          </div>
        </div>

        {/* Monthly Spending Chart - No filters, shows all months */}
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="text-xl font-bold mb-6">Monthly Spending Trend</h2>

          {getMonthlyChartData().length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getMonthlyChartData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                <Legend />
                <Bar dataKey="spending" fill="#3b82f6" name="Total Spending ($)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-gray-500 py-12">
              No spending data available yet. Upload your first receipt!
            </div>
          )}
        </div>


        {/* Category Spending Breakdown - Only show if no error */}
        {!categoryError && (
          <div className={`bg-white p-6 rounded-lg shadow mb-8 transition-opacity duration-300 ${categoryRefreshing ? 'opacity-50' : 'opacity-100'}`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                Spending by Category
              </h2>

              {/* Category chart filters */}
              <div className="flex gap-4">
                <select
                  value={categoryMonth}
                  onChange={(e) => setCategoryMonth(Number(e.target.value))}
                  className="border border-gray-300 rounded px-3 py-2"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(2024, i).toLocaleString('default', { month: 'long' })}
                    </option>
                  ))}
                </select>

                <select
                  value={categoryYear}
                  onChange={(e) => setCategoryYear(Number(e.target.value))}
                  className="border border-gray-300 rounded px-3 py-2"
                >
                  {[2026, 2025, 2024, 2023, 2022].map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
            </div>

            {getCategorySpendingData().length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={getCategorySpendingData()} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={150} />
                  <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                  <Bar dataKey="value" fill="#8b5cf6" name="Spending ($)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-gray-500 py-12">
                No spending data for {new Date(categoryYear, categoryMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
              </div>
            )}
          </div>
        )}


        {/* CPI Comparison Chart - Time Series View */}
        <CPIComparisonChart
          data={cpiTimeSeriesData}
          categories={categories}
          timeRange={cpiTimeRange}
          metricType={cpiMetricType}
          selectedCategory={selectedTimeSeriesCategory}
          loading={cpiRefreshing}
          error={cpiError}
          onTimeRangeChange={setCpiTimeRange}
          onMetricTypeChange={setCpiMetricType}
          onCategoryChange={setSelectedTimeSeriesCategory}
          onCalculateAll={handleCalculateCPI}
        />

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            onClick={() => navigate('/upload')}
            className="bg-blue-500 text-white p-6 rounded-lg shadow hover:bg-blue-600 text-left transition"
          >
            <h3 className="font-bold text-lg mb-2">Upload Receipt</h3>
            <p className="text-sm text-blue-100">Add a new receipt to track your spending</p>
          </button>

          <button
            onClick={() => navigate('/receipts')}
            className="bg-purple-500 text-white p-6 rounded-lg shadow hover:bg-purple-600 text-left transition"
          >
            <h3 className="font-bold text-lg mb-2">View Archive</h3>
            <p className="text-sm text-purple-100">Browse all your saved receipts</p>
          </button>

          <button
            onClick={() => navigate('/analytics')}
            className="bg-green-500 text-white p-6 rounded-lg shadow hover:bg-green-600 text-left transition"
          >
            <h3 className="font-bold text-lg mb-2">Analytics</h3>
            <p className="text-sm text-green-100">Deep dive into your spending patterns</p>
          </button>
        </div>
      </div>
    </div>
  );
}