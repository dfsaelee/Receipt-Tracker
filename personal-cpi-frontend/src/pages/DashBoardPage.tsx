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

  // CPI Comparison Chart state
  const [cpiPersonalCPI, setCpiPersonalCPI] = useState<PersonalCPI | null>(null);
  const [cpiOfficialCPIMap, setCpiOfficialCPIMap] = useState<Map<number, OfficialCPI>>(new Map());
  const [cpiViewMode, setCpiViewMode] = useState<'specific' | 'timeseries'>('specific');
  const [cpiYear, setCpiYear] = useState<number>(new Date().getFullYear());
  const [cpiMonth, setCpiMonth] = useState<number>(new Date().getMonth() + 1);
  const [cpiRefreshing, setCpiRefreshing] = useState(false);

  // Initial load - fetch all data
  useEffect(() => {
    loadAllDashboardData();
  }, []);

  // Refresh category chart when its filters change
  useEffect(() => {
    if (!loading) {
      refreshCategoryData();
    }
  }, [categoryYear, categoryMonth]);

  // Refresh CPI chart when its filters change
  useEffect(() => {
    if (!loading) {
      refreshCPIData();
    }
  }, [cpiYear, cpiMonth, cpiViewMode]);

  const loadAllDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch global data
      const [monthly, total, recent] = await Promise.all([
        getMonthlySummary(),
        getTotalSpending(),
        getRecentReceipts(),
      ]);

      setMonthlySummary(monthly);
      setTotalSpending(total.totalSpending || 0);
      setRecentReceipts(recent);

      // Fetch category chart data (current month)
      await refreshCategoryData();

      // Fetch CPI chart data (current month)
      await refreshCPIData();

    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshCategoryData = async () => {
    try {
      setCategoryRefreshing(true);

      const personal = await cpiService.getPersonalCpi(categoryYear, categoryMonth);
      setCategoryPersonalCPI(personal);

    } catch (error) {
      console.error('Failed to refresh category data:', error);
    } finally {
      setCategoryRefreshing(false);
    }
  };

  const refreshCPIData = async () => {
    try {
      setCpiRefreshing(true);

      if (cpiViewMode === 'specific') {
        // Fetch personal CPI for selected month
        const personal = await cpiService.getPersonalCpi(cpiYear, cpiMonth);
        setCpiPersonalCPI(personal);

        // Fetch official CPI for each category
        if (personal && personal.categories.length > 0) {
          const categoryIds = personal.categories.map(c => c.categoryId);
          const officialMap = await cpiService.getOfficialCpiByCategories(
            cpiYear,
            cpiMonth,
            categoryIds
          );
          setCpiOfficialCPIMap(officialMap);
        }
      } else {
        // TODO: Implement time series mode when needed
        console.log('Time series mode not yet implemented');
      }

    } catch (error) {
      console.error('Failed to refresh CPI data:', error);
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
      month: `${item.monthName.substring(0, 3)} ${item.year}`,
      spending: item.totalAmount,
    }));
  };

  // Get spending by category for category chart
  const getCategorySpendingData = () => {
    if (!categoryPersonalCPI) return [];

    return categoryPersonalCPI.categories
      .filter(c => c.spending > 0)
      .map(category => ({
        name: category.categoryName,
        value: category.spending,
        percentage: category.weightPercent,
      }))
      .sort((a, b) => b.value - a.value);
  };

  // Transform CPI data for comparison chart
  const getCPIChartData = () => {
    if (!cpiPersonalCPI || cpiOfficialCPIMap.size === 0) return [];

    return cpiPersonalCPI.categories
      .filter(category => category.spending > 0)
      .map(category => {
        const officialData = cpiOfficialCPIMap.get(category.categoryId);

        return {
          category: category.categoryName,
          categoryShort: category.categoryName.length > 15
            ? category.categoryName.substring(0, 15) + '...'
            : category.categoryName,

          // Personal inflation rates
          personalYoY: category.yoyChangePercent ?? 0,
          personalMoM: category.momChangePercent ?? 0,
          personalSpending: category.spending,

          // Official inflation rates
          officialYoY: officialData?.yoyChangePercent ?? 0,
          officialMoM: officialData?.momChangePercent ?? 0,

          // Calculate difference
          inflationDiff: (category.yoyChangePercent ?? 0) - (officialData?.yoyChangePercent ?? 0),
        };
      })
      .sort((a, b) => b.personalSpending - a.personalSpending);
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
              ${categoryPersonalCPI?.totalSpending.toFixed(2) || '0.00'}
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

        {/* Category Spending Breakdown - Independent month/year filter */}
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

        {/* CPI Comparison Chart - Independent month/year filter with mode toggle */}
        <div className={`bg-white p-6 rounded-lg shadow mb-8 transition-opacity duration-300 ${cpiRefreshing ? 'opacity-50' : 'opacity-100'}`}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">
              Personal vs Official CPI Comparison
            </h2>

            {/* CPI chart filters */}
            <div className="flex gap-4">
              <select
                value={cpiViewMode}
                onChange={(e) => setCpiViewMode(e.target.value as 'specific' | 'timeseries')}
                className="border border-gray-300 rounded px-3 py-2"
              >
                <option value="specific">Specific Month</option>
                <option value="timeseries">Time Series (Coming Soon)</option>
              </select>

              {cpiViewMode === 'specific' && (
                <>
                  <select
                    value={cpiMonth}
                    onChange={(e) => setCpiMonth(Number(e.target.value))}
                    className="border border-gray-300 rounded px-3 py-2"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {new Date(2024, i).toLocaleString('default', { month: 'long' })}
                      </option>
                    ))}
                  </select>

                  <select
                    value={cpiYear}
                    onChange={(e) => setCpiYear(Number(e.target.value))}
                    className="border border-gray-300 rounded px-3 py-2"
                  >
                    {[2026, 2025, 2024, 2023, 2022].map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </>
              )}
            </div>
          </div>

          <p className="text-sm text-gray-600 mb-6">
            Year-over-Year Change for {new Date(cpiYear, cpiMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
          </p>

          {getCPIChartData().length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={getCPIChartData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="categoryShort"
                    angle={-45}
                    textAnchor="end"
                    height={120}
                    interval={0}
                    style={{ fontSize: '12px' }}
                  />
                  <YAxis
                    label={{ value: 'Year-over-Year Change (%)', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white p-4 border border-gray-300 rounded shadow-lg">
                            <p className="font-bold mb-2">{data.category}</p>
                            <p className="text-blue-600">Your Inflation: {data.personalYoY.toFixed(2)}%</p>
                            <p className="text-green-600">Official CPI: {data.officialYoY.toFixed(2)}%</p>
                            <p className="text-gray-600 text-sm mt-2">
                              Spending: ${data.personalSpending.toFixed(2)}
                            </p>
                            <p className={`text-sm font-semibold mt-1 ${data.inflationDiff > 0 ? 'text-red-600' : 'text-green-600'}`}>
                              {data.inflationDiff > 0 ? '↑' : '↓'} {Math.abs(data.inflationDiff).toFixed(2)}% difference
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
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

              {/* Summary Table */}
              <div className="mt-6 overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Your Inflation</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Official CPI</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Difference</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Spending</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {getCPIChartData().map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.category}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-semibold">
                          {item.personalYoY.toFixed(2)}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-semibold">
                          {item.officialYoY.toFixed(2)}%
                        </td>
                        <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${item.inflationDiff > 0 ? 'text-red-600' : 'text-green-600'
                          }`}>
                          {item.inflationDiff > 0 ? '+' : ''}{item.inflationDiff.toFixed(2)}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${item.personalSpending.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="text-center text-gray-500 py-12">
              No CPI data available for {new Date(cpiYear, cpiMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
            </div>
          )}

          <div className="mt-6 text-sm text-gray-600 bg-blue-50 p-4 rounded">
            <p className="font-medium mb-2">💡 How to read this chart:</p>
            <ul className="list-disc list-inside space-y-1">
              <li><span className="text-blue-600 font-semibold">Blue line</span> = Your personal inflation rate in each category</li>
              <li><span className="text-green-600 font-semibold">Green line</span> = Official US CPI inflation rate</li>
              <li><span className="text-red-600 font-semibold">Higher blue line</span> = You're experiencing MORE inflation than average</li>
              <li><span className="text-green-600 font-semibold">Lower blue line</span> = You're experiencing LESS inflation than average</li>
            </ul>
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