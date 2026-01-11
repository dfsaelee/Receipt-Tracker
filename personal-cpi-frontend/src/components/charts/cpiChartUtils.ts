import type { CPIComparisonTimeSeries } from '../../types/receipt';

export interface ChartDataPoint {
    dateLabel: string;
    dateValue: number;
    personalCPI: number | null;
    officialCPI: number | null;
    difference: number | null;
}

/**
 * Transform time-series CPI data for the chart.
 * Backend returns pre-aggregated data, so we just extract the values directly.
 */
export function transformTimeSeriesData(
    data: CPIComparisonTimeSeries[],
    _selectedCategory: number | 'all',
    metricType: 'mom' | 'yoy'
): ChartDataPoint[] {
    if (!data || data.length === 0) return [];

    // Note: selectedCategory parameter kept for interface compatibility
    // Category filtering happens on backend via API parameter, not here
    // The data received is already filtered by the selected category
    return data.map(monthData => {
        // Extract the appropriate metric based on type
        const personalCPI = metricType === 'mom'
            ? monthData.personalMomChangePercent
            : monthData.personalYoyChangePercent;

        const officialCPI = metricType === 'mom'
            ? monthData.officialMomChangePercent
            : monthData.officialYoyChangePercent;

        const difference = metricType === 'mom'
            ? monthData.deltaMom
            : monthData.deltaYoy;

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
