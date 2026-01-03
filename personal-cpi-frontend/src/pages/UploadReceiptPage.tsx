import { useState } from 'react';
import { uploadReceipt, pollForReceipt, updateReceipt } from '../services/receiptServices';

export default function UploadReceiptPage() {
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'ready' | 'error'>('idle');
  const [receipt, setReceipt] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setStatus('uploading');
      const { key } = await uploadReceipt(file);
      
      setStatus('processing');
      const processedReceipt = await pollForReceipt(key);
      
      setReceipt(processedReceipt);
      setStatus('ready');
      
    } catch (error) {
      setStatus('error');
      setErrorMessage('Failed to process receipt. Please try again.');
      console.error(error);
    }
  };

  const handleConfirm = async () => {
    if (!receipt) return;
    
    try {
      await updateReceipt(receipt.receiptId, receipt);
      alert('Receipt saved!');
      // Reset form
      setStatus('idle');
      setReceipt(null);
    } catch (error) {
      alert('Failed to save receipt');
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Upload Receipt</h1>

      {status === 'idle' && (
        <div>
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={handleFileUpload}
            className="border p-2"
          />
        </div>
      )}

      {status === 'uploading' && (
        <div className="text-blue-600">Uploading receipt...</div>
      )}

      {status === 'processing' && (
        <div className="text-blue-600">Processing receipt data...</div>
      )}

      {status === 'ready' && receipt && (
        <div className="border p-4 rounded">
          <h2 className="font-bold">Receipt Details</h2>
          <p>Store: {receipt.storeName}</p>
          <p>Amount: ${receipt.amount}</p>
          <p>Date: {receipt.purchaseDate}</p>
          
          <button
            onClick={handleConfirm}
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
          >
            Confirm & Save
          </button>
        </div>
      )}

      {status === 'error' && (
        <div className="text-red-600">
          {errorMessage}
          <button
            onClick={() => setStatus('idle')}
            className="ml-4 underline"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}