import { useState, useEffect } from 'react';
import { updateReceipt } from '../services/receiptServices';
import { categoryService } from '../services/categoryService';
import type { Receipt, Category, ReceiptItem } from '../types/receipt';

interface EditReceiptModalProps {
    receipt: Receipt;
    onClose: () => void;
    onSave: () => void;
}

export default function EditReceiptModal({ receipt, onClose, onSave }: EditReceiptModalProps) {
    const [storeName, setStoreName] = useState(receipt.storeName);
    const [purchaseDate, setPurchaseDate] = useState(receipt.purchaseDate);
    const [amount, setAmount] = useState(receipt.amount.toString());
    const [categoryId, setCategoryId] = useState(receipt.categoryId);
    const [items, setItems] = useState<ReceiptItem[]>(receipt.items || []);
    const [categories, setCategories] = useState<Category[]>([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            const cats = await categoryService.getAllCategories();
            setCategories(cats);
        } catch (err) {
            console.error('Failed to load categories:', err);
        }
    };

    const handleSave = async () => {
        // Validation
        if (!storeName.trim()) {
            setError('Store name is required');
            return;
        }
        if (!purchaseDate) {
            setError('Purchase date is required');
            return;
        }
        if (!amount || parseFloat(amount) <= 0) {
            setError('Amount must be greater than 0');
            return;
        }
        if (!categoryId) {
            setError('Category is required');
            return;
        }

        try {
            setSaving(true);
            setError(null);

            const updatedReceipt = {
                storeName: storeName.trim(),
                purchaseDate,
                categoryId,
                amount: parseFloat(amount),
                imageKey: receipt.imageKey,
                items: items.map(item => ({
                    itemName: item.itemName,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                })),
            };

            await updateReceipt(receipt.receiptId, updatedReceipt);
            onSave();
            onClose();
        } catch (err) {
            setError('Failed to save receipt. Please try again.');
            console.error('Save error:', err);
        } finally {
            setSaving(false);
        }
    };

    const handleItemChange = (index: number, field: keyof ReceiptItem, value: string | number) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], [field]: value };
        setItems(newItems);
    };

    const handleAddItem = () => {
        const newItem: ReceiptItem = {
            receiptItemId: Date.now(), // Temporary ID for new items
            receiptId: receipt.receiptId,
            itemName: '',
            quantity: 1,
            unitPrice: 0,
        };
        setItems([...items, newItem]);
    };

    const handleRemoveItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-900">Edit Receipt</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">
                        &times;
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                            {error}
                        </div>
                    )}

                    {/* Store Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Store Name
                        </label>
                        <input
                            type="text"
                            value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., Walmart"
                        />
                    </div>

                    {/* Purchase Date */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Purchase Date
                        </label>
                        <input
                            type="date"
                            value={purchaseDate}
                            onChange={(e) => setPurchaseDate(e.target.value)}
                            max={new Date().toISOString().split('T')[0]}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    {/* Amount */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Total Amount
                        </label>
                        <div className="relative">
                            <span className="absolute left-4 top-2 text-gray-500">$</span>
                            <input
                                type="number"
                                step="0.01"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="w-full border border-gray-300 rounded-lg pl-8 pr-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="0.00"
                            />
                        </div>
                    </div>

                    {/* Category */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Category
                        </label>
                        <select
                            value={categoryId}
                            onChange={(e) => setCategoryId(Number(e.target.value))}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="">Select a category</option>
                            {categories.map(cat => (
                                <option key={cat.categoryId} value={cat.categoryId}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Items */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Items
                            </label>
                            <button
                                onClick={handleAddItem}
                                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                            >
                                + Add Item
                            </button>
                        </div>

                        {items.length === 0 ? (
                            <p className="text-sm text-gray-500 italic">No items</p>
                        ) : (
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {items.map((item, index) => (
                                    <div key={item.receiptItemId} className="flex gap-2 items-start bg-gray-50 p-3 rounded">
                                        <input
                                            type="text"
                                            value={item.itemName}
                                            onChange={(e) => handleItemChange(index, 'itemName', e.target.value)}
                                            placeholder="Item name"
                                            className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                                        />
                                        <input
                                            type="number"
                                            value={item.quantity}
                                            onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                                            placeholder="Qty"
                                            className="w-16 border border-gray-300 rounded px-2 py-1 text-sm"
                                            min="1"
                                        />
                                        <div className="relative w-24">
                                            <span className="absolute left-2 top-1 text-gray-500 text-sm">$</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={item.unitPrice}
                                                onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
                                                placeholder="Price"
                                                className="w-full border border-gray-300 rounded pl-5 pr-2 py-1 text-sm"
                                            />
                                        </div>
                                        <button
                                            onClick={() => handleRemoveItem(index)}
                                            className="text-red-500 hover:text-red-700 text-lg leading-none"
                                        >
                                            &times;
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        disabled={saving}
                        className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 font-medium transition"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 font-medium transition"
                    >
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
}
