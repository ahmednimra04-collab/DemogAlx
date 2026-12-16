import axios from 'axios';

// ----------------------------------------------------------------------

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 10000,
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export const fetchAggregatedPredictions = async ({ signal } = {}) => {
  try {
    const response = await api.get('/predictions/aggregated', { signal });
    return response.data;
  } catch (error) {
    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
      throw error;
    }

    if (error.response) {
      const message =
        error.response.data?.error || `Request failed with status ${error.response.status}`;
      throw new Error(message);
    }

    if (error.code === 'ECONNABORTED') {
      throw new Error('The detection service took too long to respond');
    }

    throw new Error('Unable to reach the detection service');
  }
};
