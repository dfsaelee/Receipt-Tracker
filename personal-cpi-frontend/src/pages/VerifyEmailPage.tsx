import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function VerifyEmailPage() {
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email || '';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!code.trim()) {
            setError('Please enter the verification code');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/auth/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, verificationCode: code.trim() }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Verification failed:', errorText);
                throw new Error(errorText || 'Verification failed');
            }

            // Success! Redirect to login
            navigate('/login', {
                state: { message: 'Email verified successfully! You can now login.' }
            });
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Invalid verification code. Please try again.';
            console.error('Verification error:', errorMsg);
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const handleResendCode = async () => {
        setResending(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/auth/resend`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            if (!response.ok) {
                throw new Error('Failed to resend code');
            }

            alert('Verification code sent! Check your email.');
        } catch (err) {
            setError('Failed to resend code. Please try again.');
        } finally {
            setResending(false);
        }
    };

    if (!email) {
        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-gray-100">
                <div className="bg-white p-8 rounded-lg shadow-md w-96 text-center">
                    <h1 className="text-2xl font-bold mb-4">Invalid Access</h1>
                    <p className="text-gray-600 mb-6">Please register first to verify your email.</p>
                    <button
                        onClick={() => navigate('/register')}
                        className="w-full bg-blue-600 text-white font-semibold py-2 rounded hover:bg-blue-800 transition-colors"
                    >
                        Go to Register
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-lg shadow-md w-96">
                <h1 className="text-2xl font-bold mb-6 text-center">Verify Your Email</h1>

                <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-6">
                    <p className="text-sm text-blue-800">
                        We've sent a verification code to:
                    </p>
                    <p className="text-sm font-semibold text-blue-900 mt-1">
                        {email}
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Verification Code</label>
                        <input
                            type="text"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 text-center text-lg tracking-widest font-mono focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="000000"
                            maxLength={6}
                            required
                        />
                        <p className="text-xs text-gray-500 mt-2">
                            Enter the 6-digit code from your email
                        </p>
                    </div>

                    {error && (
                        <div className="mb-4 text-red-600 text-sm bg-red-50 border border-red-200 rounded px-3 py-2">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white font-semibold py-2 rounded hover:bg-blue-800 disabled:bg-gray-400 transition-colors mb-3"
                    >
                        {loading ? 'Verifying...' : 'Verify Email'}
                    </button>

                    <button
                        type="button"
                        onClick={handleResendCode}
                        disabled={resending}
                        className="w-full bg-gray-200 text-gray-700 font-semibold py-2 rounded hover:bg-gray-300 disabled:bg-gray-100 transition-colors"
                    >
                        {resending ? 'Sending...' : 'Resend Code'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-600">
                    Already verified?{' '}
                    <a href="/login" className="text-blue-500 hover:underline font-medium">
                        Login
                    </a>
                </p>
            </div>
        </div>
    );
}
