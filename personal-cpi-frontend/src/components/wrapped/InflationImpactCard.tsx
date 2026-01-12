import type { WrappedData } from '../../types/wrapped';

interface Props {
    data: WrappedData;
}

export default function InflationImpactCard({ data }: Props) {
    const topCategory = data.topCategory;

    // Find official inflation for the top spending category
    const topCategoryInflation = data.highInflationCategories.find(
        cat => cat.name === topCategory.name
    );

    // Find personal inflation for the top category
    const personalCategoryInflation = data.personalInflation.byCategory.find(
        cat => cat.name === topCategory.name
    );

    const officialInflationRate = topCategoryInflation?.yoyChange || 0;
    const personalInflationRate = personalCategoryInflation?.change || 0;

    // Calculate projected impact (how much more you might pay next month)
    const projectedImpact = topCategory.amount * (officialInflationRate / 100);

    return (
        <div className="text-center py-8">
            <div className="text-6xl mb-4">💰</div>
            <h2 className="text-2xl font-bold mb-6">Inflation Impact on You</h2>

            <div className="bg-purple-50 rounded-lg p-6 mb-6">
                <p className="text-sm text-gray-600 mb-2">You spent the most on</p>
                <p className="text-2xl font-bold text-purple-700 mb-4">
                    {topCategory.name}: ${topCategory.amount.toFixed(2)}
                </p>

                <div className="text-left space-y-3">
                    <div className="flex justify-between items-center">
                        <span className="text-gray-700">Official {topCategory.name} inflation:</span>
                        <span className="font-bold text-red-600">
                            +{officialInflationRate.toFixed(2)}%
                        </span>
                    </div>

                    {projectedImpact > 0 && (
                        <div className="bg-white rounded p-3">
                            <p className="text-sm text-gray-700">
                                If prices stay high, expect to pay approximately{' '}
                                <span className="font-bold text-red-600">
                                    ${projectedImpact.toFixed(2)} more
                                </span>{' '}
                                next month for the same items.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {personalInflationRate !== null && personalInflationRate !== 0 && (
                <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                        Your personal {topCategory.name} inflation:
                    </p>
                    <p className={`text-2xl font-bold ${personalInflationRate > officialInflationRate ? 'text-red-600' : 'text-green-600'}`}>
                        {personalInflationRate > 0 ? '+' : ''}{personalInflationRate.toFixed(2)}%
                    </p>
                    <p className="text-xs text-gray-600 mt-2">
                        {personalInflationRate > officialInflationRate
                            ? "You're feeling it more than average!"
                            : "You're doing better than the national average!"}
                    </p>
                </div>
            )}
        </div>
    );
}
