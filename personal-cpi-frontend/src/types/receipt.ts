export interface Receipt {
    receiptId: number; 
    userId: number;
    storename: string; 
    purchaseDate: string;
    categoryId: number | null;
    amount: number;
    createdAt: string;  // ensure localDateTime
    imageKey: string | null;

    user?: User; // may fix with User
    category: Category | null;
    items: ReceiptItem[];  

}

export interface ReceiptItem {
  receiptItemId: number;
  receiptId: number;
  itemName: string;
  quantity: number | null;
  unitPrice: number | null; // BigDecimal maps to number
}

export interface Category {
    categoryId: number;
    name: string; 
}

export interface User {
    userId : number; 
}