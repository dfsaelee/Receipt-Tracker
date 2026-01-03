import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart,
  Line,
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
import {
  getMonthlySummary,
  getTotalSpending,
  getRecentReceipts
} from '../services/receiptServices';
import type { MonthlySummary, PersonalCPI, OfficialCPI, Receipt } from '../types/receipt';

export default function DashboardPage() {
  const navigate = useNavigate();

  // State for data
  const [personalCPI, setPersonalCPI] = useState<PersonalCPI | null>(null);
  const [officialCPI, setOfficialCPI] = useState<OfficialCPI | null>(null);
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary[]>([]);
  const [totalSpending, setTotalSpending] = useState<number>(0);
  const [recentReceipts, setRecentReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false); // For filter changes

  // State for filters
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [viewMode, setViewMode] = useState<'all' | 'specific'>('all');

  // Initial load
  useEffect(() => {
    loadDashboardData();
  }, []);

  // Refresh data when filters change
  useEffect(() => {
    if (!loading) { // Only refresh if initial load is complete
      refreshData();
    }
  }, [selectedYear, selectedMonth]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      const [personal, official, monthly, total, recent] = await Promise.all([
        cpiService.getPersonalCpi(selectedYear, selectedMonth),
        cpiService.getOfficialCpi(selectedYear, selectedMonth),
        getMonthlySummary(),
        getTotalSpending(),
        getRecentReceipts(),
      ]);

      setPersonalCPI(personal);
      setOfficialCPI(official);
      setMonthlySummary(monthly);
      setTotalSpending(total.totalSpending || 0);
      setRecentReceipts(recent);

    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    try {
      setRefreshing(true);

      const [personal, official, monthly] = await Promise.all([
        cpiService.getPersonalCpi(selectedYear, selectedMonth),
        cpiService.getOfficialCpi(selectedYear, selectedMonth),
        getMonthlySummary(),
      ]);

      setPersonalCPI(personal);
      setOfficialCPI(official);
      setMonthlySummary(monthly);

    } catch (error) {
      console.error('Failed to refresh data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // Transform monthly data for chart
  const getMonthlyChartData = () => {
    if (!monthlySummary || monthlySummary.length === 0) return [];

    // Sort by year and month
    const sorted = [...monthlySummary].sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });

    return sorted.map(item => ({
      month: `${item.monthName.substring(0, 3)} ${item.year}`,
      spending: item.totalAmount,
    }));
  };

  // Transform CPI data for comparison chart
  const getCPIChartData = () => {
    if (!personalCPI || !officialCPI) return [];

    // Create data for each category
    return personalCPI.categories.map(category => ({
      category: category.categoryName,
      personalYoY: category.yoyChangePercent || 0,
      personalMoM: category.momChangePercent || 0,
      officialYoY: officialCPI.yoyChangePercent,
      officialMoM: officialCPI.momChangePercent,
    }));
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
            <h3 className="text-gray-500 text-sm font-medium">Total Spending</h3>
            <p className="text-3xl font-bold mt-2">${totalSpending.toFixed(2)}</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-gray-500 text-sm font-medium">Recent Receipts</h3>
            <p className="text-3xl font-bold mt-2">{recentReceipts.length}</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-gray-500 text-sm font-medium">Selected Month</h3>
            <p className="text-3xl font-bold mt-2">
              ${personalCPI?.totalSpending.toFixed(2) || '0.00'}
            </p>
            {personalCPI?.momChangePercent !== null && (
              <p className={`text-sm mt-1 ${personalCPI.momChangePercent > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {personalCPI.momChangePercent > 0 ? '↑' : '↓'} {Math.abs(personalCPI.momChangePercent).toFixed(2)}% MoM
              </p>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow flex justify-center items-center">
            <button
              onClick={() => navigate('/upload')}
              className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 font-medium"
            >
              + Upload Receipt
            </button>
          </div>
        </div>

        {/* Monthly Spending Chart */}
        <div className={`bg-white p-6 rounded-lg shadow mb-8 transition-opacity duration-300 ${refreshing ? 'opacity-50' : 'opacity-100'}`}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Monthly Spending Trend</h2>

            {/* View Mode Toggle */}
            <div className="flex gap-4">
              <select
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value as 'all' | 'specific')}
                className="border border-gray-300 rounded px-3 py-2"
              >
                <option value="all">All Months</option>
                <option value="specific">Specific Month</option>
              </select>

              {viewMode === 'specific' && (
                <>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="border border-gray-300 rounded px-3 py-2"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {new Date(2024, i).toLocaleString('default', { month: 'long' })}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="border border-gray-300 rounded px-3 py-2"
                  >
                    {[2026, 2025, 2024, 2023].map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </>
              )}
            </div>
          </div>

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

        {/* CPI Comparison Chart */}
        <div className={`bg-white p-6 rounded-lg shadow mb-8 transition-opacity duration-300 ${refreshing ? 'opacity-50' : 'opacity-100'}`}>
          <h2 className="text-xl font-bold mb-2">
            Personal vs Official CPI
          </h2>
          <p className="text-sm text-gray-600 mb-6">
            {new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
          </p>

          {getCPIChartData().length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={getCPIChartData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" angle={-20} textAnchor="end" height={120} interval={0} />
                <YAxis label={{ value: 'YoY Change (%)', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="personalYoY"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  name="Your Inflation (YoY %)"
                  dot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="officialYoY"
                  stroke="#10b981"
                  strokeWidth={3}
                  name="Official CPI (YoY %)"
                  dot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-gray-500 py-12">
              No CPI data available for selected month.
            </div>
          )}

          <div className="mt-4 text-sm text-gray-600 bg-blue-50 p-4 rounded">
            <p className="font-medium mb-2">What does this mean?</p>
            <p>This chart compares YOUR personal inflation rate with the official US CPI. If your line is higher, you're experiencing more inflation in that category than the national average!</p>
          </div>
        </div>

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