import type { WrappedData } from '../../types/wrapped';

interface Props {
    data: WrappedData;
}

export default function CategoryBreakdownCard({ data }: Props) {
    return (
        <div className="text-center py-8">
            <div className="text-6xl mb-4">📊</div>
            <h2 className="text-2xl font-bold mb-6">Spending Breakdown</h2>

            <div className="space-y-3">
                {data.categories.map((category, idx) => (
                    <div key={idx} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-2">
                            <span className="font-medium text-gray-900">{category.name}</span>
                            <span className="font-bold text-blue-600">
                                ${category.amount.toFixed(2)}
                            </span>
                        </div>

                        {/* Progress bar */}
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${category.percentage}%` }}
                            />
                        </div>

                        <div className="text-xs text-gray-500 mt-1 text-right">
                            {category.percentage.toFixed(1)}%
                        </div>
                    </div>
                ))}
            </div>

            {data.categories.length === 0 && (
                <div className="text-gray-500 py-8">
                    No spending data for this month
                </div>
            )}
        </div>
    );
}
