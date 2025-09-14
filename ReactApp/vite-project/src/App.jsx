import React, { useState, useEffect } from "react";
import axios from "axios";

function PremiumApp() {
  const [sqft, setSqft] = useState(1000);
  const [bhk, setBhk] = useState(2);
  const [bath, setBath] = useState(2);
  const [location, setLocation] = useState("");
  const [locations, setLocations] = useState([]);
  const [estimatedPrice, setEstimatedPrice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  // Fetch locations on page load
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:5000/get_location_names");
        setLocations(res.data.locations || []);
      } catch (err) {
        console.error("Error fetching locations:", err);
      }
    };
    fetchLocations();
  }, []);

  // Estimate Price
  const onClickedEstimatePrice = async () => {
    setLoading(true);
    try {
      const res = await axios.post("http://127.0.0.1:5000/predict_home_price", {
        total_sqft: parseFloat(sqft),
        bhk: bhk,
        bath: bath,
        location: location,
      });
      
      const price = res.data.estimated_price;
      setEstimatedPrice(price);
      
      // Add to history
      setHistory(prev => [
        ...prev,
        {
          sqft, bhk, bath, location, price,
          timestamp: new Date().toLocaleString()
        }
      ]);
    } catch (err) {
      console.error("Error estimating price:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
          <h1 className="text-3xl font-bold">Bangalore Home Price Predictor</h1>
          <p className="mt-2 opacity-90">Premium Real Estate Valuation Tool</p>
        </div>
        
        <div className="p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Input Section */}
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Property Details</h2>
                
                {/* Area */}
                <div className="mb-5">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Area (Square Feet)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={sqft}
                      onChange={(e) => setSqft(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      min="100"
                      step="100"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <span className="text-gray-500">sqft</span>
                    </div>
                  </div>
                </div>

                {/* BHK */}
                <div className="mb-5">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    BHK
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setBhk(val)}
                        className={`flex-1 py-2 text-center rounded-lg transition-all ${
                          bhk === val 
                            ? 'bg-blue-600 text-white shadow-md' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bathrooms */}
                <div className="mb-5">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bathrooms
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setBath(val)}
                        className={`flex-1 py-2 text-center rounded-lg transition-all ${
                          bath === val 
                            ? 'bg-blue-600 text-white shadow-md' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Location */}
                <div className="mb-5">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="" disabled>
                      Select a Location
                    </option>
                    {locations.map((loc, idx) => (
                      <option key={idx} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Estimate Button */}
                <button
                  onClick={onClickedEstimatePrice}
                  disabled={loading || !location}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-all ${
                    loading || !location
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
                  }`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Calculating...
                    </span>
                  ) : (
                    "Estimate Price"
                  )}
                </button>
              </div>
            </div>

            {/* Result Section */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Price Estimation</h2>
              
              {estimatedPrice !== null ? (
                <div className="text-center py-6">
                  <div className="inline-block bg-gradient-to-r from-green-400 to-blue-500 p-1 rounded-full mb-6">
                    <div className="bg-white p-4 rounded-full">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </div>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">Estimated Property Value</h3>
                  <div className="text-4xl font-bold text-blue-600 my-4">
                    ₹{estimatedPrice} Lakh
                  </div>
                  
                  <div className="bg-blue-50 p-4 rounded-lg mt-6 text-left">
                    <h4 className="font-semibold text-blue-800 mb-2">Calculation Details:</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>Location: <span className="font-medium">{location}</span></li>
                      <li>Area: <span className="font-medium">{sqft} sqft</span></li>
                      <li>Configuration: <span className="font-medium">{bhk} BHK, {bath} Bath</span></li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <p className="text-gray-500">Enter property details and click "Estimate Price" to see the valuation</p>
                </div>
              )}
            </div>
          </div>
          
          {/* History Section */}
          {history.length > 0 && (
            <div className="mt-10 pt-6 border-t border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Estimates</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Area</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">BHK/Bath</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {history.slice().reverse().map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.timestamp}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.location}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.sqft} sqft</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.bhk} BHK, {item.bath} Bath</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-blue-600">₹{item.price} Lakh</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PremiumApp;