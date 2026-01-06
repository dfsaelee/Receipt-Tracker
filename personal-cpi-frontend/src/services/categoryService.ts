import { apiClient } from "../types/api";
import type { Category } from "../types/receipt";

export const categoryService = {
    // Get all categories
    getAllCategories: async (): Promise<Category[]> => {
        return apiClient('/categories');
    },
};
