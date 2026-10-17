import { cpiService } from './cpiService';
import type { WrappedData } from '../types/wrapped';
import type { OfficialCPI } from '../types/receipt';

export const wrappedService = {
    generateWrapped: async (year: number, month: number): Promise<WrappedData> => {
        // 1. Get personal CPI for current month
        const currentMonth = await cpiService.getPersonalCpi(year, month);

        // 2. Get last month for comparison
        const lastMonth = month === 1
            ? await cpiService.getPersonalCpi(year - 1, 12)
            : await cpiService.getPersonalCpi(year, month - 1);

        // 3. Get official CPI for all categories (may not be available for recent months)
        let officialCPIs: Map<number, OfficialCPI> = new Map();
        try {
            const categoryIds = [1, 2, 3, 4, 5, 6, 7, 8];
            officialCPIs = await cpiService.getOfficialCpiByCategories(year, month, categoryIds);
        } catch (error) {
            console.warn(`Official CPI data not available for ${year}-${month}`, error);
            // Continue without official CPI data - we can still show personal spending
        }

        // 4. Calculate spending change
        const percentChange = lastMonth.totalSpending > 0
            ? ((currentMonth.totalSpending - lastMonth.totalSpending) / lastMonth.totalSpending) * 100
            : 0;

        // 5. Find top category
        const sortedCategories = [...currentMonth.categories]
            .filter(c => c.spending > 0)
            .sort((a, b) => b.spending - a.spending);

        const topCategory = sortedCategories[0] || {
            categoryName: 'No spending',
            spending: 0,
            weightPercent: 0,
        };

        // 6. Find high inflation categories (>3% YoY) - only if official CPI data available
        const highInflationCategories = Array.from(officialCPIs.entries())
            .filter(([, cpi]) => cpi.yoyChangePercent > 3)
            .map(([categoryId, cpi]) => {
                const category = currentMonth.categories.find(c => c.categoryId === categoryId);
                return {
                    name: category?.categoryName || 'Unknown',
                    yoyChange: cpi.yoyChangePercent,
                    categoryId
                };
            })
            .sort((a, b) => b.yoyChange - a.yoyChange);

        return {
            month,
            year,
            totalSpending: currentMonth.totalSpending,
            lastMonthSpending: lastMonth.totalSpending,
            percentChange,
            didSpendMore: percentChange > 0,
            topCategory: {
                name: topCategory.categoryName,
                amount: topCategory.spending,
                percentage: topCategory.weightPercent,
            },
            categories: sortedCategories.map(c => ({
                name: c.categoryName,
                amount: c.spending,
                percentage: c.weightPercent,
            })),
            highInflationCategories,
            personalInflation: {
                overall: currentMonth.momChangePercent,
                byCategory: currentMonth.categories.map(c => ({
                    name: c.categoryName,
                    change: c.yoyChangePercent,
                })),
            },
        };
    },
};
