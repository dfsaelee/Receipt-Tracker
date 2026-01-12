import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { wrappedService } from '../services/wrappedService';
import type { WrappedData } from '../types/wrapped';
import InflationAlertCard from '../components/wrapped/InflationAlertCard';
import SpendingSummaryCard from '../components/wrapped/SpendingSummaryCard';
import CategoryChampionCard from '../components/wrapped/CategoryChampionCard';
import CategoryBreakdownCard from '../components/wrapped/CategoryBreakdownCard';
import InflationImpactCard from '../components/wrapped/InflationImpactCard';

export default function WrappedPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString());
    const month = parseInt(searchParams.get('month') || (new Date().getMonth() + 1).toString());

    const [wrappedData, setWrappedData] = useState<WrappedData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentCard, setCurrentCard] = useState(0);

    useEffect(() => {
        loadWrappedData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [year, month]);

    const loadWrappedData = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await wrappedService.generateWrapped(year, month);
            setWrappedData(data);
        } catch (err) {
            console.error('Failed to load wrapped data:', err);

            // Provide more helpful error messages
            if (err instanceof Error) {
                if (err.message.includes('404') || err.message.includes('Not Found')) {
                    setError(`No CPI data calculated for ${new Date(year, month - 1).toLocaleString('default', { month: 'long' })} ${year}. Make sure you have uploaded receipts for this month, then your personal CPI will be automatically calculated.`);
                } else {
                    setError(err.message);
                }
            } else {
                setError('Failed to load wrapped data. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <div className="text-white text-2xl">Loading your wrapped...</div>
            </div>
        );
    }

    if (error || !wrappedData) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <div className="bg-white rounded-lg p-8 max-w-md mx-4">
                    <h2 className="text-2xl font-bold mb-4">Oops!</h2>
                    <p className="text-gray-700 mb-6">
                        {error || 'Unable to load wrapped data for this month.'}
                    </p>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const cards = [
        <InflationAlertCard key="inflation" data={wrappedData} />,
        <SpendingSummaryCard key="summary" data={wrappedData} />,
        <CategoryChampionCard key="champion" data={wrappedData} />,
        <CategoryBreakdownCard key="breakdown" data={wrappedData} />,
        <InflationImpactCard key="impact" data={wrappedData} />,
    ];

    const nextCard = () => {
        if (currentCard < cards.length - 1) {
            setCurrentCard(currentCard + 1);
        }
    };

    const prevCard = () => {
        if (currentCard > 0) {
            setCurrentCard(currentCard - 1);
        }
    };

    const monthName = new Date(year, month - 1).toLocaleString('default', { month: 'long' });

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl">
                {/* Header */}
                <div className="text-center mb-6">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="inline-flex items-center text-white hover:text-purple-100 mb-4"
                    >
                        <ArrowLeft size={20} className="mr-2" />
                        Back to Dashboard
                    </button>
                    <h1 className="text-4xl font-bold text-white mb-2">
                        Your {monthName} {year} Wrapped
                    </h1>
                </div>

                {/* Card Container */}
                <div className="bg-white rounded-lg shadow-2xl overflow-hidden">
                    {/* Card Content */}
                    <div className="p-8 min-h-[500px]">
                        {cards[currentCard]}
                    </div>

                    {/* Navigation */}
                    <div className="flex justify-between items-center p-6 border-t bg-gray-50">
                        <button
                            onClick={prevCard}
                            disabled={currentCard === 0}
                            className="flex items-center gap-2 px-4 py-2 text-sm disabled:text-gray-300 disabled:cursor-not-allowed hover:text-purple-600 transition"
                        >
                            <ChevronLeft size={20} />
                            Previous
                        </button>

                        {/* Progress dots */}
                        <div className="flex gap-2">
                            {cards.map((_, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setCurrentCard(idx)}
                                    className={`w-3 h-3 rounded-full transition-all ${idx === currentCard
                                        ? 'bg-purple-500 w-8'
                                        : 'bg-gray-300 hover:bg-gray-400'
                                        }`}
                                />
                            ))}
                        </div>

                        <button
                            onClick={currentCard === cards.length - 1 ? () => navigate('/dashboard') : nextCard}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-purple-600 font-medium hover:text-purple-700 transition"
                        >
                            {currentCard === cards.length - 1 ? 'Done' : 'Next'}
                            {currentCard < cards.length - 1 && <ChevronRight size={20} />}
                        </button>
                    </div>
                </div>

                {/* Card counter */}
                <div className="text-center mt-4 text-white text-sm">
                    {currentCard + 1} / {cards.length}
                </div>
            </div>
        </div>
    );
}
