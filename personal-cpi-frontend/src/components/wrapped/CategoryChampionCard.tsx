import type { WrappedData } from '../../types/wrapped';

interface Props {
    data: WrappedData;
}

export default function CategoryChampionCard({ data }: Props) {
    const topCategory = data.topCategory;

    return (
        <div className="text-center py-8">
            <div className="text-6xl mb-4">🏆</div>
            <h2 className="text-2xl font-bold mb-4">Top Spending Category</h2>

            <div className="bg-yellow-50 rounded-lg p-8 mb-6">
                <p className="text-sm text-gray-600 mb-2">You spent the most on</p>
                <p className="text-3xl font-bold text-yellow-700 mb-4">
                    {topCategory.name}
                </p>
                <p className="text-4xl font-bold text-gray-900 mb-2">
                    ${topCategory.amount.toFixed(2)}
                </p>
                <p className="text-lg text-gray-600">
                    {topCategory.percentage.toFixed(1)}% of your total spending
                </p>
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                    {topCategory.name === 'Housing'
                        ? 'Housing typically takes 50-70% of spending. This is normal!'
                        : topCategory.name === 'Food & Beverages'
                            ? 'Food is usually the second-largest expense category.'
                            : `You allocated most of your budget to ${topCategory.name} this month.`
                    }
                </p>
            </div>
        </div>
    );
}
