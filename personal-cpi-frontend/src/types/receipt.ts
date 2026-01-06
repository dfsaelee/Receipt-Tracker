export interface Receipt {
    receiptId: number;
    storeName: string;
    purchaseDate: string;
    categoryId: number;
    categoryName: string;
    amount: number;
    createdAt: string;
    imageKey: string;
    imageUrl: string;
    items: ReceiptItem[];
}

export interface ReceiptItem {
    receiptItemId: number;
    receiptId: number;
    itemName: string;
    quantity: number;
    unitPrice: number;
}

export interface MonthlySummary {
    year: number;
    month: number;
    totalAmount: number;
    monthName: string;
}

export interface PersonalCPI {
    totalSpending: number;
    momChangePercent: number | null;
    yoyChangePercent: number | null;
    categories: {
        categoryId: number;
        categoryName: string;
        spending: number;
        weightPercent: number;
        momChangePercent: number | null;
        yoyChangePercent: number | null;
    }[];
}


export interface OfficialCPI {
    indexValue: number;
    momChangePercent: number;
    yoyChangePercent: number;
}

export interface PaginatedReceipts {
    content: Receipt[];
    // Add pagination fields if your API returns them
    totalElements?: number;
    totalPages?: number;
    size?: number;
    number?: number;
}

export interface Category {
    categoryId: number;
    name: string;
    description: string;
    blsSeriesId: string;
}

export interface User {
    userId: number;
}

// Backend returns aggregate (flat) structure for time series comparison
export interface CPIComparisonTimeSeries {
    userId: number;
    year: number;
    month: number;
    personalTotalSpending: number;
    personalMomChangePercent: number | null;
    personalYoyChangePercent: number | null;
    officialIndexValue: number;
    officialMomChangePercent: number;
    officialYoyChangePercent: number;
    deltaMom: number | null;
    deltaYoy: number | null;
    message?: string;  // Optional message for insufficient data
}