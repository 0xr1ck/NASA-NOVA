import React from 'react';

const VariableSelector = ({ variables, thresholds, onVariablesChange, onThresholdsChange }) => {
  const allVariables = [
    { id: 'temperature', name: 'Temperature', unit: '°C' },
    { id: 'precipitation', name: 'Precipitation', unit: 'mm/day' },
    { id: 'wind_speed', name: 'Wind Speed', unit: 'm/s' },
    { id: 'humidity', name: 'Humidity', unit: '%' }
  ];

  const handleVariableToggle = (varId) => {
    if (variables.includes(varId)) {
      onVariablesChange(variables.filter(v => v !== varId));
    } else {
      onVariablesChange([...variables, varId]);
    }
  };

  const handleThresholdChange = (varId, value) => {
    onThresholdsChange({
      ...thresholds,
      [varId]: parseFloat(value) || 0 // Ensure numeric value
    });
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Select Weather Variables
      </label>
      <div className="space-y-2">
        {allVariables.map((varItem) => (
          <div key={varItem.id} className="flex items-center justify-between">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={variables.includes(varItem.id)}
                onChange={() => handleVariableToggle(varItem.id)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span>{varItem.name}</span>
            </label>
            {variables.includes(varItem.id) && (
              <input
                type="number"
                value={thresholds[varItem.id] || ''}
                onChange={(e) => handleThresholdChange(varItem.id, e.target.value)}
                placeholder={`Threshold (${varItem.unit})`}
                className="w-24 p-1 border border-gray-300 rounded text-sm"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default VariableSelector;
