import { useNavigate } from 'react-router-dom';
import { TrendingUp, Shield, BarChart3, Sparkles } from 'lucide-react';

export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
            {/* Hero Section */}
            <div className="relative overflow-hidden">
                {/* Gradient orbs */}
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
                    {/* Logo/Brand */}
                    <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full shadow-lg">
                        <TrendingUp className="text-blue-600" size={24} />
                        <span className="font-bold text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            Personal CPI
                        </span>
                    </div>

                    {/* Headline */}
                    <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                        Track Your Personal
                        <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                            Inflation Story
                        </span>
                    </h1>

                    {/* Subheadline */}
                    <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
                        Understand how inflation affects <span className="font-semibold text-gray-900">you</span> personally.
                        Track receipts, compare with official CPI data, and get monthly wrapped insights.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <button
                            onClick={() => navigate('/login')}
                            className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200"
                        >
                            <span className="relative z-10">Get Started Free</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-xl"></div>
                        </button>

                        <button
                            onClick={() => navigate('/register')}
                            className="px-8 py-4 bg-white text-gray-700 font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                        >
                            Create Account
                        </button>
                    </div>

                    {/* Trust Badge */}
                    <p className="mt-8 text-sm text-gray-500">
                        <Shield className="inline mr-2" size={16} />
                        Secure • Private • Free • Open Source
                    </p>
                </div>
            </div>

            {/* Features Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold mb-4">Why Personal CPI?</h2>
                    <p className="text-xl text-gray-600">Your spending tells a different story than the national average</p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* Feature 1 */}
                    <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-shadow duration-300">
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-6">
                            <TrendingUp className="text-white" size={28} />
                        </div>
                        <h3 className="text-2xl font-bold mb-4">Track Real Spending</h3>
                        <p className="text-gray-600 leading-relaxed">
                            Upload receipts and automatically categorize your spending. See exactly where your money goes each month.
                        </p>
                    </div>

                    {/* Feature 2 */}
                    <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-shadow duration-300">
                        <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-6">
                            <BarChart3 className="text-white" size={28} />
                        </div>
                        <h3 className="text-2xl font-bold mb-4">Compare with CPI</h3>
                        <p className="text-gray-600 leading-relaxed">
                            See how your personal inflation compares to official government CPI data by category.
                        </p>
                    </div>

                    {/* Feature 3 */}
                    <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-shadow duration-300">
                        <div className="w-14 h-14 bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl flex items-center justify-center mb-6">
                            <Sparkles className="text-white" size={28} />
                        </div>
                        <h3 className="text-2xl font-bold mb-4">Monthly Wrapped</h3>
                        <p className="text-gray-600 leading-relaxed">
                            Get Spotify-style monthly summaries showing your spending patterns, top categories, and inflation impact.
                        </p>
                    </div>
                </div>
            </div>

            {/* Final CTA */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 py-20">
                <div className="max-w-4xl mx-auto text-center px-4">
                    <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                        Ready to understand your personal inflation?
                    </h2>
                    <p className="text-xl text-blue-100 mb-8">
                        Join thousands tracking their real spending power
                    </p>
                    <button
                        onClick={() => navigate('/login')}
                        className="px-10 py-5 bg-white text-blue-600 font-bold rounded-xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-200 text-lg"
                    >
                        Start Tracking Now →
                    </button>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-gray-50 py-12">
                <div className="max-w-7xl mx-auto px-4 text-center text-gray-600">
                    <p>&copy; 2026 Personal CPI. Track your inflation, your way.</p>
                </div>
            </footer>

            {/* CSS for animations */}
            <style>{`
                @keyframes blob {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.9); }
                }
                .animate-blob {
                    animation: blob 7s infinite;
                }
                .animation-delay-2000 {
                    animation-delay: 2s;
                }
            `}</style>
        </div>
    );
}
