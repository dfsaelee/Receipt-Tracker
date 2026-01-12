export interface TopCategory {
    name: string;
    amount: number;
    percentage: number;
}

export interface CategorySummary {
    name: string;
    amount: number;
    percentage: number;
}

export interface InflationAlert {
    name: string;
    yoyChange: number;
    categoryId: number;
}

export interface PersonalInflationByCategory {
    name: string;
    change: number | null;
}

export interface PersonalInflationData {
    overall: number | null;
    byCategory: PersonalInflationByCategory[];
}

export interface WrappedData {
    month: number;
    year: number;

    // Your spending
    totalSpending: number;
    lastMonthSpending: number;
    percentChange: number;
    didSpendMore: boolean;

    // Category breakdown
    topCategory: TopCategory;
    categories: CategorySummary[];

    // Inflation alerts
    highInflationCategories: InflationAlert[];

    // Your personal inflation
    personalInflation: PersonalInflationData;
}
