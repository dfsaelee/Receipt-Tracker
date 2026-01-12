import type { WrappedData } from '../../types/wrapped';

interface Props {
    data: WrappedData;
}

export default function InflationAlertCard({ data }: Props) {
    const topInflation = data.highInflationCategories[0];

    return (
        <div className="text-center py-8">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold mb-4">Inflation Alert</h2>

            {data.highInflationCategories.length > 0 ? (
                <>
                    <div className="bg-red-50 rounded-lg p-6 mb-6">
                        <p className="text-sm text-gray-600 mb-4">
                            These categories are experiencing the highest inflation:
                        </p>

                        {data.highInflationCategories.slice(0, 3).map((cat, idx) => (
                            <div key={idx} className="flex justify-between items-center mb-2">
                                <span className="font-medium">{cat.name}</span>
                                <span className="text-red-600 font-bold">
                                    +{cat.yoyChange.toFixed(2)}%
                                </span>
                            </div>
                        ))}
                    </div>

                    {topInflation && (
                        <div className="bg-blue-50 rounded-lg p-4">
                            <p className="text-sm text-gray-700">
                                <strong>{topInflation.name}</strong> prices are rising faster than average.
                                Consider ways to reduce spending in this category!
                            </p>
                        </div>
                    )}
                </>
            ) : (
                <div className="bg-green-50 rounded-lg p-6">
                    <p className="text-gray-700">
                        Good news! No categories are experiencing high inflation this month.
                    </p>
                </div>
            )}
        </div>
    );
}
