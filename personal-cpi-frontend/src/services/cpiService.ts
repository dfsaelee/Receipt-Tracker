import { apiClient } from "../types/api";
import type { PersonalCPI, OfficialCPI } from "../types/receipt";

export interface PersonalCpiData {
    categoryId: number;
    categoryName: string;
    totalSpending: number;
    momChangePercent: number;
    yoyChangePercent: number;
}

export interface OfficialCpiData {
    categoryId: number;
    categoryName: string;
    totalSpending: number;
    momChangePercent: number;
    yoyChangePercent: number;
}

export interface CPIComparison {
    year: number;
    month: number;
    personalCpi: PersonalCpiData[];
    officialCpi: OfficialCpiData[];
}

export const cpiService = {
    // Get personal cpi for current month 
    getPersonalCpi: async (year?: number, month?: number): Promise<PersonalCPI> => {
        const params = new URLSearchParams();
        if (year) params.set('year', year.toString());
        if (month) params.set('month', month.toString());
        return apiClient(`/cpi/personal?${params.toString() ? '?' + params : ''}`);
    },

    // Get official cpi for current month 
    getOfficialCpi: async (year?: number, month?: number): Promise<OfficialCPI> => {
        const params = new URLSearchParams();
        if (year) params.set('year', year.toString());
        if (month) params.set('month', month.toString());
        return apiClient(`/cpi/official?${params.toString() ? '?' + params : ''}`);
    },

    // Get comparison between personal and official cpi for current month 
    getComparison: async (year?: number, month?: number) => {
        const params = new URLSearchParams();
        if (year) params.set('year', year.toString());
        if (month) params.set('month', month.toString());
        return apiClient(`/cpi/comparison?${params}`);
    },
    // Get time series comparison 
    getCpiTimeSeries: async (startDate: string, endDate: string) => {
        return apiClient(`/cpi/comparison/timeseries?startDate=${startDate}&endDate=${endDate}`);
    },
};