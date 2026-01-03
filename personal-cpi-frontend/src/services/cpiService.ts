import { apiClient } from "../types/api";

// Type definitions for CPI data
export interface CPICategory {
    categoryName: string;
    totalSpending?: number;
    indexValue?: number;
    percentChange?: number;
}

export interface CPIComparison {
    year: number;
    month: number;
    personalCpi: CPICategory[];
    officialCpi: CPICategory[];
}

// CPI Service
export const cpiService = {
    getComparison: async (): Promise<CPIComparison> => {
        return apiClient('/api/cpi/comparison');
    },
};
