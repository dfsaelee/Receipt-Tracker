import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';
import type { CPIComparisonTimeSeries } from '../../types/receipt';
import { transformTimeSeriesData, getAvailableCategories, type ChartDataPoint } from './cpiChartUtils';

interface CPIComparisonChartProps {
    data: CPIComparisonTimeSeries[];
    timeRange: '3M' | '6M' | '1Y' | '2Y';
    metricType: 'mom' | 'yoy';
    selectedCategory: number | 'all';
    loading: boolean;
    error: string | null;
    onTimeRangeChange: (range: '3M' | '6M' | '1Y' | '2Y') => void;
    onMetricTypeChange: (type: 'mom' | 'yoy') => void;
    onCategoryChange: (category: number | 'all') => void;
    onCalculateAll: () => void;
}

export default function CPIComparisonChart({
    data,
    timeRange,
    metricType,
    selectedCategory,
    loading,
    error,
    onTimeRangeChange,
    onMetricTypeChange,
    onCategoryChange,
    onCalculateAll,
}: CPIComparisonChartProps) {
    const chartData = transformTimeSeriesData(data, selectedCategory, metricType);
    const availableCategories = getAvailableCategories(data);

    // Custom tooltip that handles null values gracefully
    const CustomTooltip = ({ active, payload }: any) => {
        if (!active || !payload || !payload.length) return null;
        const dataPoint = payload[0]?.payload as ChartDataPoint | undefined;
        if (!dataPoint) return null;

        return (
            <div className="bg-white p-4 border border-gray-300 rounded shadow-lg">
                <p className="font-bold mb-2">{dataPoint.dateLabel}</p>
                <p className="text-blue-600">
                    Your CPI: {dataPoint.personalCPI !== null ? `${dataPoint.personalCPI}%` : 'No data'}
                </p>
                <p className="text-green-600">
                    Official CPI: {dataPoint.officialCPI !== null ? `${dataPoint.officialCPI}%` : 'No data'}
                </p>
                {dataPoint.difference !== null && (
                    <p className={`text-sm font-semibold mt-1 ${dataPoint.difference > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {dataPoint.difference > 0 ? '↑' : '↓'} {Math.abs(dataPoint.difference)}% difference
                    </p>
                )}
            </div>
        );
    };

    return (
        <div className={`bg-white p-6 rounded-lg shadow mb-8 transition-opacity duration-300 ${loading ? 'opacity-50' : 'opacity-100'}`}>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Personal vs Official CPI Trends</h2>

                {/* Controls */}
                <div className="flex gap-4 items-center flex-wrap">
                    {/* Time Range Buttons */}
                    <div className="flex gap-2 border border-gray-300 rounded p-1">
                        {(['3M', '6M', '1Y', '2Y'] as const).map(range => (
                            <button
                                key={range}
                                onClick={() => onTimeRangeChange(range)}
                                className={`px-3 py-1 rounded text-sm font-medium transition ${timeRange === range
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-100'
                                    }`}
                            >
                                {range}
                            </button>
                        ))}
                    </div>

                    {/* MoM/YoY Toggle */}
                    <div className="flex gap-2 border border-gray-300 rounded p-1">
                        <button
                            onClick={() => onMetricTypeChange('mom')}
                            className={`px-3 py-1 rounded text-sm font-medium transition ${metricType === 'mom'
                                ? 'bg-purple-500 text-white'
                                : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            MoM
                        </button>
                        <button
                            onClick={() => onMetricTypeChange('yoy')}
                            className={`px-3 py-1 rounded text-sm font-medium transition ${metricType === 'yoy'
                                ? 'bg-purple-500 text-white'
                                : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            YoY
                        </button>
                    </div>

                    {/* Category Selector */}
                    <select
                        value={selectedCategory}
                        onChange={(e) => {
                            const val = e.target.value;
                            onCategoryChange(val === 'all' ? 'all' : Number(val));
                        }}
                        className="border border-gray-300 rounded px-2 py-1 text-sm bg-white"
                    >
                        <option value="all">All Items (Weighted Avg)</option>
                        {availableCategories.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                    </select>

                    {/* Calculate All Button */}
                    <button
                        onClick={onCalculateAll}
                        disabled={loading}
                        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-medium"
                        title="Recalculate personal CPI for past 2 years"
                    >
                        {loading ? 'Calculating...' : 'Calculate All'}
                    </button>
                </div>
            </div>

            <p className="text-sm text-gray-600 mb-6">
                {metricType === 'mom' ? 'Month-over-Month' : 'Year-over-Year'} Change (%)
            </p>

            {/* Chart Content */}
            {error ? (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-8 rounded text-center">
                    <p className="font-bold mb-2">Failed to load CPI data</p>
                    <p className="text-sm mb-4">{error}</p>
                    <p className="text-sm">Try clicking "Calculate All" to generate new data.</p>
                </div>
            ) : chartData.length > 0 ? (
                <>
                    <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="dateLabel"
                                angle={-45}
                                textAnchor="end"
                                height={80}
                                style={{ fontSize: '12px' }}
                            />
                            <YAxis
                                label={{ value: `${metricType === 'mom' ? 'MoM' : 'YoY'} Change (%)`, angle: -90, position: 'insideLeft' }}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Line
                                type="monotone"
                                dataKey="personalCPI"
                                stroke="#3b82f6"
                                strokeWidth={3}
                                name="Your CPI (%)"
                                dot={{ r: 4 }}
                                connectNulls={true}
                            />
                            <Line
                                type="monotone"
                                dataKey="officialCPI"
                                stroke="#10b981"
                                strokeWidth={3}
                                name="Official CPI (%)"
                                dot={{ r: 4 }}
                                connectNulls={true}
                            />
                        </LineChart>
                    </ResponsiveContainer>

                    <div className="mt-6 text-sm text-gray-600 bg-blue-50 p-4 rounded">
                        <p className="font-medium mb-2">💡 How to read this chart:</p>
                        <ul className="list-disc list-inside space-y-1">
                            <li><span className="text-blue-600 font-semibold">Blue line</span> = Your personal inflation rate over time</li>
                            <li><span className="text-green-600 font-semibold">Green line</span> = Official US CPI inflation rate</li>
                            <li><span className="text-red-600 font-semibold">Higher blue line</span> = You're experiencing MORE inflation than average</li>
                            <li><span className="text-green-600 font-semibold">Lower blue line</span> = You're experiencing LESS inflation than average</li>
                            <li>Use the time range buttons (3M, 6M, 1Y, 2Y) to adjust the view</li>
                            <li>Toggle between MoM (month-over-month) and YoY (year-over-year) metrics</li>
                        </ul>
                    </div>
                </>
            ) : (
                <div className="text-center text-gray-500 py-12">
                    No CPI data available for the selected time range. Click "Calculate All" to generate data.
                </div>
            )}
        </div>
    );
}
