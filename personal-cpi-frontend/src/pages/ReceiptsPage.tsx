import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllReceipts, deleteReceipt } from '../services/receiptServices';
import EditReceiptModal from '../components/EditReceiptModal';
import type { Receipt, PaginatedReceipts } from '../types/receipt';

export default function ReceiptsPage() {
    const navigate = useNavigate();
    const [receipts, setReceipts] = useState<Receipt[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [expandedReceipts, setExpandedReceipts] = useState<Set<number>>(new Set());
    const [editingReceipt, setEditingReceipt] = useState<Receipt | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const pageSize = 12;

    useEffect(() => {
        loadReceipts();
    }, [currentPage]);

    const loadReceipts = async () => {
        try {
            setLoading(true);
            const data: PaginatedReceipts = await getAllReceipts(currentPage, pageSize);
            setReceipts(data.content || []);
            setTotalPages(data.totalPages || 0);
            setTotalElements(data.totalElements || 0);
        } catch (error) {
            console.error('Failed to load receipts:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleItems = (receiptId: number) => {
        const newExpanded = new Set(expandedReceipts);
        if (newExpanded.has(receiptId)) {
            newExpanded.delete(receiptId);
        } else {
            newExpanded.add(receiptId);
        }
        setExpandedReceipts(newExpanded);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const handlePageChange = (newPage: number) => {
        if (newPage >= 0 && newPage < totalPages) {
            setCurrentPage(newPage);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleEdit = (receipt: Receipt) => {
        setEditingReceipt(receipt);
        setIsEditModalOpen(true);
    };

    const handleCloseEdit = () => {
        setEditingReceipt(null);
        setIsEditModalOpen(false);
    };

    const handleSaveEdit = () => {
        loadReceipts();
    };

    const handleDelete = async (receipt: Receipt) => {
        const confirmDelete = window.confirm(
            `Are you sure you want to delete the receipt from ${receipt.storeName}?\n\nThis action cannot be undone.`
        );

        if (!confirmDelete) return;

        try {
            await deleteReceipt(receipt.receiptId);

            // Refresh receipts
            await loadReceipts();

            // If we deleted the last item on this page and it's not the first page, go back
            if (receipts.length === 1 && currentPage > 0) {
                setCurrentPage(currentPage - 1);
            }
        } catch (error) {
            alert('Failed to delete receipt. Please try again.');
            console.error('Delete error:', error);
        }
    };

    if (loading && receipts.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 pt-16">
                <div className="flex items-center gap-3">
                    <img src="/receipt_logo.svg" alt="Receipt Logo" className="w-8 h-8" />
                    <div className="text-2xl">Loading receipts...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-16">
            {/* Header */}
            <div className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Receipt Archive</h1>
                            <p className="text-gray-600 mt-1">
                                {totalElements} {totalElements === 1 ? 'receipt' : 'receipts'} total
                            </p>
                        </div>
                        <button
                            onClick={() => navigate('/upload')}
                            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 font-medium transition"
                        >
                            + Upload Receipt
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                {receipts.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-12 text-center">
                        <div className="text-gray-400 text-6xl mb-4">📄</div>
                        <h2 className="text-2xl font-bold text-gray-700 mb-2">No receipts yet</h2>
                        <p className="text-gray-500 mb-6">Upload your first receipt to get started tracking your spending!</p>
                        <button
                            onClick={() => navigate('/upload')}
                            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 font-medium transition"
                        >
                            Upload Receipt
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Receipts Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            {receipts.map((receipt) => (
                                <div
                                    key={receipt.receiptId}
                                    className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden"
                                >
                                    {/* Receipt Image */}
                                    <div className="relative h-48 bg-gray-100 overflow-hidden">
                                        {receipt.imageUrl ? (
                                            <img
                                                src={receipt.imageUrl}
                                                alt={`Receipt from ${receipt.storeName}`}
                                                className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
                                                onClick={() => window.open(receipt.imageUrl, '_blank')}
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23e5e7eb" width="200" height="200"/%3E%3Ctext fill="%239ca3af" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3ENo Image%3C/text%3E%3C/svg%3E';
                                                }}
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                <span className="text-4xl">📄</span>
                                            </div>
                                        )}
                                        {/* Category Badge */}
                                        <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                                            {receipt.categoryName}
                                        </div>
                                    </div>

                                    {/* Receipt Details */}
                                    <div className="p-4">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-lg font-bold text-gray-900 truncate flex-1">
                                                {receipt.storeName}
                                            </h3>
                                            <span className="text-lg font-bold text-green-600 ml-2">
                                                ${receipt.amount.toFixed(2)}
                                            </span>
                                        </div>

                                        <p className="text-sm text-gray-500 mb-3">
                                            {formatDate(receipt.purchaseDate)}
                                        </p>

                                        {/* Action Buttons */}
                                        <div className="flex gap-2 mt-3">
                                            <button
                                                onClick={() => handleEdit(receipt)}
                                                className="flex-1 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition text-sm font-medium"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(receipt)}
                                                className="flex-1 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition text-sm font-medium"
                                            >
                                                Delete
                                            </button>
                                        </div>

                                        {/* Items Section */}
                                        {receipt.items && receipt.items.length > 0 && (
                                            <div className="border-t pt-3 mt-3">
                                                <button
                                                    onClick={() => toggleItems(receipt.receiptId)}
                                                    className="flex items-center justify-between w-full text-sm font-medium text-gray-700 hover:text-blue-600 transition"
                                                >
                                                    <span>
                                                        {receipt.items.length} {receipt.items.length === 1 ? 'item' : 'items'}
                                                    </span>
                                                    <span className="text-lg">
                                                        {expandedReceipts.has(receipt.receiptId) ? '▼' : '▶'}
                                                    </span>
                                                </button>

                                                {expandedReceipts.has(receipt.receiptId) && (
                                                    <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                                                        {receipt.items.map((item) => (
                                                            <div
                                                                key={item.receiptItemId}
                                                                className="flex justify-between text-sm bg-gray-50 p-2 rounded"
                                                            >
                                                                <span className="text-gray-700">
                                                                    {item.quantity}x {item.itemName}
                                                                </span>
                                                                <span className="text-gray-900 font-medium">
                                                                    ${(item.quantity * item.unitPrice).toFixed(2)}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="flex justify-center items-center gap-2">
                                <button
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 0}
                                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
                                >
                                    Previous
                                </button>

                                <div className="flex gap-2">
                                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                                        // Show pages around current page
                                        let pageNum;
                                        if (totalPages <= 5) {
                                            pageNum = i;
                                        } else if (currentPage < 3) {
                                            pageNum = i;
                                        } else if (currentPage > totalPages - 3) {
                                            pageNum = totalPages - 5 + i;
                                        } else {
                                            pageNum = currentPage - 2 + i;
                                        }

                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => handlePageChange(pageNum)}
                                                className={`px-4 py-2 rounded-lg font-medium transition ${currentPage === pageNum
                                                    ? 'bg-blue-500 text-white'
                                                    : 'bg-white border border-gray-300 hover:bg-gray-50'
                                                    }`}
                                            >
                                                {pageNum + 1}
                                            </button>
                                        );
                                    })}
                                </div>

                                <button
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages - 1}
                                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Edit Modal */}
            {isEditModalOpen && editingReceipt && (
                <EditReceiptModal
                    receipt={editingReceipt}
                    onClose={handleCloseEdit}
                    onSave={handleSaveEdit}
                />
            )}
        </div>
    );
}
