import type { CPIComparisonTimeSeries } from '../../types/receipt';

export interface ChartDataPoint {
    dateLabel: string;
    dateValue: number;
    personalCPI: number | null;
    officialCPI: number | null;
    difference: number | null;
}

export interface CategoryOption {
    id: number;
    name: string;
}

/**
 * Extract unique categories from time series data for the category dropdown
 */
export function getAvailableCategories(data: CPIComparisonTimeSeries[]): CategoryOption[] {
    if (!data || data.length === 0) return [];

    const categoriesMap = new Map<number, string>();
    data.forEach(month => {
        month.personalCpi?.forEach(cat => categoriesMap.set(cat.categoryId, cat.categoryName));
        month.officialCpi?.forEach(cat => categoriesMap.set(cat.categoryId, cat.categoryName));
    });

    return Array.from(categoriesMap.entries())
        .map(([id, name]) => ({ id, name }))
        .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Transform time-series CPI data for the chart.
 * Returns null for missing data points so the line chart can skip them.
 */
export function transformTimeSeriesData(
    data: CPIComparisonTimeSeries[],
    selectedCategory: number | 'all',
    metricType: 'mom' | 'yoy'
): ChartDataPoint[] {
    if (!data || data.length === 0) return [];

    return data.map(monthData => {
        const personalCpiList = monthData.personalCpi ?? [];
        const officialCpiList = monthData.officialCpi ?? [];

        let personalCPI: number | null = null;
        let officialCPI: number | null = null;

        if (selectedCategory === 'all') {
            // Calculate weighted average for personal CPI
            const personalAggregate = personalCpiList.reduce((sum, cat) => {
                const metric = metricType === 'mom' ? cat.momChangePercent : cat.yoyChangePercent;
                return sum + (metric ?? 0) * (cat.totalSpending ?? 0);
            }, 0);

            const totalSpending = personalCpiList.reduce((sum, cat) => sum + (cat.totalSpending ?? 0), 0);
            personalCPI = totalSpending > 0 ? personalAggregate / totalSpending : null;

            // Calculate simple average for official CPI (they all have equal weight)
            if (officialCpiList.length > 0) {
                const officialAggregate = officialCpiList.reduce((sum, cat) => {
                    const metric = metricType === 'mom' ? cat.momChangePercent : cat.yoyChangePercent;
                    return sum + (metric ?? 0);
                }, 0);
                officialCPI = officialAggregate / officialCpiList.length;
            }
        } else {
            // Filter by specific category
            const personalCat = personalCpiList.find(c => c.categoryId === selectedCategory);
            const officialCat = officialCpiList.find(c => c.categoryId === selectedCategory);

            if (personalCat) {
                const metric = metricType === 'mom' ? personalCat.momChangePercent : personalCat.yoyChangePercent;
                personalCPI = metric;
            }

            if (officialCat) {
                const metric = metricType === 'mom' ? officialCat.momChangePercent : officialCat.yoyChangePercent;
                officialCPI = metric ?? null;
            }
        }

        const difference = (personalCPI !== null && officialCPI !== null)
            ? personalCPI - officialCPI
            : null;

        return {
            dateLabel: `${new Date(monthData.year, monthData.month - 1).toLocaleString('default', { month: 'short' })} ${monthData.year}`,
            dateValue: new Date(monthData.year, monthData.month - 1).getTime(),
            personalCPI: personalCPI !== null ? Number(personalCPI.toFixed(2)) : null,
            officialCPI: officialCPI !== null ? Number(officialCPI.toFixed(2)) : null,
            difference: difference !== null ? Number(difference.toFixed(2)) : null,
        };
    }).sort((a, b) => a.dateValue - b.dateValue);
}

/**
 * Calculate date range based on time range selection
 */
export function getDateRange(timeRange: '3M' | '6M' | '1Y' | '2Y'): { startDate: string; endDate: string } {
    const endDate = new Date();
    const startDate = new Date();

    switch (timeRange) {
        case '3M':
            startDate.setMonth(endDate.getMonth() - 3);
            break;
        case '6M':
            startDate.setMonth(endDate.getMonth() - 6);
            break;
        case '1Y':
            startDate.setFullYear(endDate.getFullYear() - 1);
            break;
        case '2Y':
            startDate.setFullYear(endDate.getFullYear() - 2);
            break;
    }

    return {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
    };
}
