import { apiClient } from "../types/api";
import type { PaginatedReceipts, Receipt } from "../types/receipt";

// upload to s3 
export const uploadReceipt = async (file: File): Promise<{ key: string }> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/receipts/upload`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${localStorage.getItem('jwt_token')}`,
        },
        body: formData,
    });

    if (!response.ok) {
        throw new Error('Upload File Failed');
    }

    return response.json();
};

// poll until data receipt data has appeared in database
export const pollForReceipt = async (key: string, maxAttempts = 15): Promise<any> => {
    for (let i = 0; i < maxAttempts; i++) {
        try {
            const receipt = await apiClient(`/receipts/by-key?key=${encodeURIComponent(key)}`);
            return receipt;
        } catch (error) {
            if (i < maxAttempts - 1) {
                await new Promise(res => setTimeout(res, 2000)); // wait 
            } else {
                throw new Error('Receipt processing timeout');
            }
        }
    }
    throw new Error('Receipt processing timeout');
};

export const getReceiptById = async (id: number) => {
    return apiClient(`/receipts/${id}`);
};

export const updateReceipt = async (id: number, data: any) => {
    return apiClient(`/receipts/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
};

export const deleteReceipt = async (id: number): Promise<void> => {
    return apiClient(`/receipts/${id}`, {
        method: 'DELETE',
    });
};

export const updateReceiptCategory = async (receiptId: number, categoryId: number): Promise<void> => {
    return apiClient(`/receipts/${receiptId}/category`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ categoryId }),
    });
};

export const getAllReceipts = async (
    page = 0,
    size = 20
): Promise<PaginatedReceipts> => {
    return apiClient(`/receipts/all?page=${page}&size=${size}`);
};

export const getReceiptsByDateRange = async (
    startDate: string,
    endDate: string
): Promise<PaginatedReceipts> => {
    return apiClient(`/receipts/date-range?startDate=${startDate}&endDate=${endDate}`);
};

export const getCurrentMonthSummary = async () => {
    return apiClient('/receipts/summary/current-month');
};

export const getMonthlySummary = async () => {
    return apiClient('/receipts/summary/monthly');
};

export const getTotalSpending = async (): Promise<{ totalSpending: number }> => {
    return apiClient('/receipts/total');
};

export const getRecentReceipts = async (): Promise<Receipt[]> => {
    return apiClient('/receipts/recent');
};