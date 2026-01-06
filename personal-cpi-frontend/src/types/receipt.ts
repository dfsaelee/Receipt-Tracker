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
}

export interface User {
    userId: number;
}

export interface CPIComparisonTimeSeries {
    year: number;
    month: number;
    personalCpi: {
        categoryId: number;
        categoryName: string;
        totalSpending: number;
        momChangePercent: number | null;
        yoyChangePercent: number | null;
    }[];
    officialCpi: {
        categoryId: number;
        categoryName: string;
        indexValue: number;
        momChangePercent: number;
        yoyChangePercent: number;
    }[];
}