import { useState, useEffect } from 'react';
import { cpiService, type CPIComparison } from '../services/cpiService';
import { getCurrentMonthSummary, getMonthlySummary, getTotalSpending } from '../services/receiptServices';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export default function DashboardPage() {
    const [cpiData, setCpiData] = useState<CPIComparison | null>(null);
    const [currentMonthSummary, setCurrentMonthSummary] = useState<any>(null);
    const [totalSpending, setTotalSpending] = useState<number>(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);

            // TODO: Fetch all data in parallel
            const [cpi, summary, total] = await Promise.all([
                cpiService.getComparison(),
                getCurrentMonthSummary(),
                getTotalSpending(),
            ]);

            setCpiData(cpi);
            setCurrentMonthSummary(summary);
            setTotalSpending(total);

        } catch (error) {
            console.error('Failed to load dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="p-8">Loading dashboard...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

            {/* Summary Cards Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-gray-500 text-sm font-medium">Total Spending</h3>
                    <p className="text-3xl font-bold mt-2">${totalSpending.toFixed(2)}</p>
                </div>

                {/* TODO: Add more summary cards */}
            </div>

            {/* CPI Comparison Chart Section */}
            <div className="bg-white p-6 rounded-lg shadow mb-8">
                <h2 className="text-xl font-bold mb-4">Personal vs Official CPI</h2>

                {/* TODO: Build your chart here */}
                <LineChart width={800} height={400} data={[]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="personal" stroke="#8884d8" />
                    <Line type="monotone" dataKey="official" stroke="#82ca9d" />
                </LineChart>
            </div>

            {/* Category Spending Section */}
            <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-bold mb-4">Spending by Category</h2>
                {/* TODO: Build category chart/list */}
            </div>
        </div>
    );
}
// ```

// ## Your Tasks:

// ### Task 1: Understand Your Data
// Look at the API response for `/api/cpi/comparison`. What does it return? Write out the structure:
// ```
// {
//   year: 2024,
//   month: 12,
//   personalCpi: [ { categoryName: "Food", totalSpending: 450, ... } ],
//   officialCpi: [ { categoryName: "Food", indexValue: 315.162, ... } ]
// }