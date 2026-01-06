import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadReceipt, pollForReceipt, updateReceipt, deleteReceipt } from '../services/receiptServices';
import { categoryService } from '../services/categoryService';
import type { Category } from '../types/receipt';

export default function UploadReceiptPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'ready' | 'error'>('idle');
  const [receipt, setReceipt] = useState<any>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isCancelling, setIsCancelling] = useState(false);

  // Load categories on mount
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const cats = await categoryService.getAllCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setStatus('uploading');
      setErrorMessage('');
      const { key } = await uploadReceipt(file);

      setStatus('processing');
      const processedReceipt = await pollForReceipt(key);

      setReceipt(processedReceipt);
      setSelectedCategoryId(processedReceipt.categoryId || null);
      setStatus('ready');

    } catch (error) {
      setStatus('error');
      setErrorMessage('Failed to process receipt. Please try again.');
      console.error(error);
    }
  };

  const handleCategoryChange = (categoryId: number) => {
    setSelectedCategoryId(categoryId);
  };

  const handleCancel = async () => {
    if (!receipt) return;

    if (!confirm('Are you sure you want to delete this receipt? This action cannot be undone.')) {
      return;
    }

    try {
      setIsCancelling(true);
      await deleteReceipt(receipt.receiptId);

      // Reset form
      setStatus('idle');
      setReceipt(null);
      setSelectedCategoryId(null);
      setErrorMessage('');
    } catch (error) {
      alert('Failed to delete receipt. Please try again.');
      console.error(error);
    } finally {
      setIsCancelling(false);
    }
  };

  const handleConfirm = async () => {
    if (!receipt || selectedCategoryId === null) {
      alert('Please select a category before confirming.');
      return;
    }

    try {
      // Prepare update payload with only the fields backend expects
      const updatePayload = {
        storeName: receipt.storeName,
        purchaseDate: receipt.purchaseDate,
        categoryId: selectedCategoryId,
        amount: receipt.amount,
        imageKey: receipt.imageKey,
        items: receipt.items || [],
      };

      console.log('Sending update payload:', updatePayload);

      await updateReceipt(receipt.receiptId, updatePayload);

      alert('Receipt saved successfully!');

      // Navigate to receipts page or dashboard
      navigate('/receipts');
    } catch (error) {
      console.error('Failed to save receipt:', error);

      // Try to extract more detailed error info
      let errorMessage = 'Failed to save receipt. ';
      if (error instanceof Error) {
        errorMessage += error.message;
      }

      alert(errorMessage + '\n\nCheck console for details.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Header - Centered */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Upload Receipt</h1>
          <p className="text-gray-600 mt-2">Upload a receipt image to automatically extract details</p>
        </div>

        {/* Idle State - Upload Area */}
        {status === 'idle' && (
          <div className="bg-white p-8 rounded-lg shadow-md border-2 border-dashed border-gray-300 hover:border-blue-500 transition">
            <div className="text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <label htmlFor="file-upload" className="mt-4 cursor-pointer">
                <span className="mt-2 block text-sm font-medium text-gray-900">
                  Click to upload or drag and drop
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  PNG, JPG, PDF up to 10MB
                </span>
                <input
                  id="file-upload"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
              <button
                onClick={() => document.getElementById('file-upload')?.click()}
                className="mt-4 bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition font-medium"
              >
                Select File
              </button>
            </div>
          </div>
        )}

        {/* Uploading State */}
        {status === 'uploading' && (
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-lg font-medium text-gray-900">Uploading receipt...</p>
            <p className="text-sm text-gray-500">Please wait</p>
          </div>
        )}

        {/* Processing State */}
        {status === 'processing' && (
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <div className="animate-pulse">
              <div className="h-12 w-12 bg-blue-500 rounded-full mx-auto"></div>
            </div>
            <p className="mt-4 text-lg font-medium text-gray-900">Processing receipt data...</p>
            <p className="text-sm text-gray-500">Extracting information from your receipt</p>
          </div>
        )}

        {/* Ready State - Review & Edit */}
        {status === 'ready' && receipt && (
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Review Receipt Details</h2>

            {/* Receipt Image Preview */}
            {receipt.imageUrl && (
              <div className="mb-6">
                <img
                  src={receipt.imageUrl}
                  alt="Receipt"
                  className="max-h-64 mx-auto rounded border shadow"
                />
              </div>
            )}

            {/* Receipt Details */}
            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Store Name</label>
                  <p className="mt-1 text-lg font-semibold text-gray-900">{receipt.storeName || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Total Amount</label>
                  <p className="mt-1 text-lg font-semibold text-gray-900">${receipt.amount?.toFixed(2) || '0.00'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Purchase Date</label>
                  <p className="mt-1 text-lg font-semibold text-gray-900">{receipt.purchaseDate || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Category</label>
                  <select
                    value={selectedCategoryId || ''}
                    onChange={(e) => handleCategoryChange(Number(e.target.value))}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select a category</option>
                    {categories.map(cat => (
                      <option key={cat.categoryId} value={cat.categoryId}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Items List */}
              {receipt.items && receipt.items.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Items</label>
                  <div className="border rounded-md divide-y">
                    {receipt.items.map((item: any, idx: number) => (
                      <div key={idx} className="px-4 py-2 flex justify-between">
                        <span>{item.itemName}</span>
                        <span className="text-gray-600">
                          {item.quantity} × ${item.unitPrice?.toFixed(2)} = ${(item.quantity * item.unitPrice).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4 border-t">
              <button
                onClick={handleCancel}
                disabled={isCancelling}
                className="flex-1 bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-medium"
              >
                {isCancelling ? 'Deleting...' : 'Cancel & Delete'}
              </button>
              <button
                onClick={handleConfirm}
                disabled={selectedCategoryId === null}
                className="flex-1 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-medium"
              >
                Confirm & Save
              </button>
            </div>

            {selectedCategoryId === null && (
              <p className="mt-2 text-sm text-red-600 text-center">Please select a category to continue</p>
            )}
          </div>
        )}

        {/* Error State */}
        {status === 'error' && (
          <div className="bg-red-50 border border-red-200 p-6 rounded-lg text-center">
            <svg className="mx-auto h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="mt-4 text-lg font-medium text-red-900">{errorMessage}</p>
            <button
              onClick={() => setStatus('idle')}
              className="mt-4 bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition font-medium"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}