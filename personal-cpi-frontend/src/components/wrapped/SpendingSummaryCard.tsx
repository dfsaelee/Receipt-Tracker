import type { WrappedData } from '../../types/wrapped';

interface Props {
    data: WrappedData;
}

export default function SpendingSummaryCard({ data }: Props) {
    const monthName = new Date(data.year, data.month - 1).toLocaleString('default', {
        month: 'long'
    });

    const difference = data.totalSpending - data.lastMonthSpending;
    const isIncrease = difference > 0;

    return (
        <div className="text-center py-8">
            <div className="text-6xl mb-4">{isIncrease ? '📈' : '📉'}</div>
            <h2 className="text-2xl font-bold mb-2">Your {monthName} {data.year}</h2>

            <div className="my-8">
                <p className="text-sm text-gray-600 mb-2">You spent</p>
                <p className="text-5xl font-bold text-blue-600">
                    ${data.totalSpending.toFixed(2)}
                </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-sm text-gray-600 mb-2">Last month</p>
                <p className="text-2xl font-semibold text-gray-700 mb-4">
                    ${data.lastMonthSpending.toFixed(2)}
                </p>

                <div className={`text-lg font-bold ${isIncrease ? 'text-red-600' : 'text-green-600'}`}>
                    {isIncrease ? '↑' : '↓'} {Math.abs(data.percentChange).toFixed(1)}%
                    <span className="text-sm font-normal text-gray-600 ml-2">
                        (${Math.abs(difference).toFixed(2)} {isIncrease ? 'more' : 'less'})
                    </span>
                </div>
            </div>

            <p className="mt-6 text-sm text-gray-600">
                {isIncrease
                    ? 'Your spending increased this month'
                    : 'You spent less than last month!'}
            </p>
        </div>
    );
}
