import { apiClient } from "../types/api";
import type { PersonalCPI, OfficialCPI, CPIComparisonTimeSeries } from "../types/receipt";

export const cpiService = {
    // Get personal CPI for specific month
    getPersonalCpi: async (year?: number, month?: number): Promise<PersonalCPI> => {
        const params = new URLSearchParams();
        if (year) params.append('year', year.toString());
        if (month) params.append('month', month.toString());

        return apiClient(`/cpi/personal${params.toString() ? '?' + params : ''}`);
    },

    // Get official CPI (aggregate or by category)
    getOfficialCpi: async (year?: number, month?: number, categoryId?: number): Promise<OfficialCPI> => {
        const params = new URLSearchParams();
        if (year) params.append('year', year.toString());
        if (month) params.append('month', month.toString());
        if (categoryId) params.append('categoryId', categoryId.toString());

        return apiClient(`/cpi/official${params.toString() ? '?' + params : ''}`);
    },

    // Get official CPI for ALL categories (for comparison chart)
    getOfficialCpiByCategories: async (
        year: number,
        month: number,
        categoryIds: number[]
    ): Promise<Map<number, OfficialCPI>> => {
        const requests = categoryIds.map(id =>
            cpiService.getOfficialCpi(year, month, id)
        );

        const results = await Promise.all(requests);

        // Create a map of categoryId -> OfficialCPI
        const cpiMap = new Map<number, OfficialCPI>();
        categoryIds.forEach((id, index) => {
            cpiMap.set(id, results[index]);
        });

        return cpiMap;
    },

    // Calculate personal CPI for a specific month
    calculatePersonalCpi: async (year: number, month: number): Promise<{ message: string }> => {
        const params = new URLSearchParams();
        params.append('year', year.toString());
        params.append('month', month.toString());

        return apiClient(`/cpi/calculate?${params}`, {
            method: 'POST',
        });
    },

    // Calculate all personal CPI (past 2 years)
    calculateAllPersonalCpi: async (): Promise<{ message: string }> => {
        return apiClient(`/cpi/calculate`, {
            method: 'POST',
        });
    },

    // Get time-series comparison data
    getComparisonTimeSeries: async (
        startDate: string,
        endDate: string,
        categoryId?: number
    ): Promise<CPIComparisonTimeSeries[]> => {
        const params = new URLSearchParams();
        params.append('startDate', startDate);
        params.append('endDate', endDate);
        if (categoryId !== undefined) {
            params.append('categoryId', categoryId.toString());
        }

        return apiClient(`/cpi/comparison/timeseries?${params}`);
    },
};
