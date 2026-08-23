import React from 'react';

export const WEIGHT_OPTIONS = [
  { label: '250 g', grams: 250 },
  { label: '500 g', grams: 500 },
  { label: '1 kg', grams: 1000 },
  { label: '2 kg', grams: 2000 },
  { label: '5 kg', grams: 5000 }
];

export const calculateWeightPrice = (pricePerKg, weightGrams, discountPercent = 0) => {
  const pricePerGram = pricePerKg / 1000;
  const basePrice = pricePerGram * weightGrams;
  const discounted = basePrice * (1 - (discountPercent / 100));
  return Math.round(discounted * 100) / 100;
};

export const WeightSelector = ({ pricePerKg, selectedWeightGrams, onSelectWeight, discountPercent = 0 }) => {
  return (
    <div className="weight-selector-container">
      {WEIGHT_OPTIONS.map((opt) => {
        const calculatedPrice = calculateWeightPrice(pricePerKg, opt.grams, discountPercent);
        const isActive = selectedWeightGrams === opt.grams;
        return (
          <button
            key={opt.grams}
            type="button"
            className={`weight-pill ${isActive ? 'active' : ''}`}
            onClick={() => onSelectWeight(opt.grams)}
            title={`Select ${opt.label} - ₹${calculatedPrice}`}
          >
            {opt.label} (₹{calculatedPrice})
          </button>
        );
      })}
    </div>
  );
};
