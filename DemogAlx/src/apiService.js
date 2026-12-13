import axios from 'axios';

// Define the URL for the API endpoint
const API_URL = 'http://127.0.0.1:5000/api/predictions/aggregated';

// Function to fetch predictions from the API
export const fetchAggregatedPredictions = async () => {
  try {
    const response = await axios.get(API_URL);
    // console.log(response, "Testing of data")
    return response.data;
  } catch (error) {
    throw new Error('Failed to fetch aggregated predictions from the API');
  }
};
