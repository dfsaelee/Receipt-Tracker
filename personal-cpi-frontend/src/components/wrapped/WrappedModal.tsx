import { useState } from 'react';
import { X } from 'lucide-react';
import type { WrappedData } from '../../types/wrapped';
import InflationAlertCard from './InflationAlertCard';
import SpendingSummaryCard from './SpendingSummaryCard';
import CategoryChampionCard from './CategoryChampionCard';
import CategoryBreakdownCard from './CategoryBreakdownCard';
import InflationImpactCard from './InflationImpactCard';

interface WrappedModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: WrappedData;
}

export default function WrappedModal({ isOpen, onClose, data }: WrappedModalProps) {
    const [currentCard, setCurrentCard] = useState(0);

    const cards = [
        <InflationAlertCard key="inflation" data={data} />,
        <SpendingSummaryCard key="summary" data={data} />,
        <CategoryChampionCard key="champion" data={data} />,
        <CategoryBreakdownCard key="breakdown" data={data} />,
        <InflationImpactCard key="impact" data={data} />,
    ];

    if (!isOpen) return null;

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

    const handleClose = () => {
        setCurrentCard(0); // Reset to first card when closing
        onClose();
    };

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
            onClick={handleClose}
        >
            <div
                className="relative bg-white rounded-lg max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    onClick={handleClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 z-10"
                >
                    <X size={24} />
                </button>

                {/* Card content */}
                <div className="p-8">
                    {cards[currentCard]}
                </div>

                {/* Navigation */}
                <div className="flex justify-between items-center p-4 border-t">
                    <button
                        onClick={prevCard}
                        disabled={currentCard === 0}
                        className="px-4 py-2 text-sm disabled:text-gray-300 disabled:cursor-not-allowed"
                    >
                        ← Previous
                    </button>

                    {/* Progress dots */}
                    <div className="flex gap-2">
                        {cards.map((_, idx) => (
                            <div
                                key={idx}
                                className={`w-2 h-2 rounded-full transition-colors ${idx === currentCard ? 'bg-blue-500' : 'bg-gray-300'
                                    }`}
                            />
                        ))}
                    </div>

                    <button
                        onClick={currentCard === cards.length - 1 ? handleClose : nextCard}
                        className="px-4 py-2 text-sm text-blue-500 font-medium"
                    >
                        {currentCard === cards.length - 1 ? 'Done' : 'Next →'}
                    </button>
                </div>
            </div>
        </div>
    );
}
