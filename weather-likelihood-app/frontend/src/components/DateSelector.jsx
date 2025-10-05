import React from 'react';

const DateSelector = ({ date, onChange }) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Select Date
      </label>
      <input
        type="date"
        value={date}
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-2 border border-gray-300 rounded-md"
        min="2025-01-01" // Example minimum date
      />
    </div>
  );
};

export default DateSelector;
