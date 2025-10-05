import React from 'react';

const ResultsDisplay = ({ results }) => {
  if (!results) return null;

  const { probabilities } = results;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold mb-4">Weather Likelihood Analysis</h2>
      {Object.entries(probabilities).map(([varType, data]) => (
        <div key={varType} className="mb-6">
          <h3 className="text-lg font-semibold capitalize">{varType.replace('_', ' ')}</h3>
          <div className="mt-2">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Probability of exceeding {data.threshold}{data.unit}</span>
              <span>{data.probability}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className={`h-4 rounded-full ${
                  data.probability > 70 ? 'bg-red-500' :
                  data.probability > 40 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${data.probability}%` }}
              ></div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm mt-2">
            <div>
              <p className="text-gray-500">Historical Mean</p>
              <p className="font-semibold">{data.historicalMean}{data.unit}</p>
            </div>
            <div>
              <p className="text-gray-500">Typical Range (10th-90th %ile)</p>
              <p className="font-semibold">{data.historicalRange[0]} - {data.historicalRange[1]}{data.unit}</p>
            </div>
            <div>
              <p className="text-gray-500">Threshold</p>
              <p className="font-semibold">{data.threshold}{data.unit}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ResultsDisplay;
