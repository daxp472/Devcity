import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const api = {
  // Authentication
  async register(data) {
    const response = await apiClient.post('/auth/register', data);
    return response.data;
  },

  async login(data) {
    const response = await apiClient.post('/auth/login', data);
    return response.data;
  },

  async getCurrentUser() {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  // Developer Profiles
  async linkDeveloperProfile(data) {
    const response = await apiClient.post('/developers/link', data);
    return response.data;
  },

  async getDeveloperProfiles() {
    const response = await apiClient.get('/developers');
    return response.data;
  },

  async getDeveloperProfile(developerId) {
    const response = await apiClient.get(`/developers/${developerId}`);
    return response.data;
  },

  async getDeveloperBuildings(developerId) {
    const response = await apiClient.get(`/developers/${developerId}/buildings`);
    return response.data;
  },

  async getPublicDeveloperProfile(developerId) {
    const response = await apiClient.get(`/developers/${developerId}/public`);
    return response.data;
  },

  async triggerAnalysis(developerId) {
    const response = await apiClient.post(`/developers/${developerId}/analyze`, {
      developerId
    });
    return response.data;
  },

  async deleteDeveloperProfile(developerId) {
    const response = await apiClient.delete(`/developers/${developerId}`);
    return response.data;
  },

  async updatePlatformUsername(developerId, data) {
    const response = await apiClient.put(`/developers/${developerId}/update-platform`, data);
    return response.data;
  },

  // WORLD MAP - New endpoints
  async getAllDevelopersForWorld(page = 1, limit = 20, sort = 'devScore', search = '') {
    const response = await apiClient.get('/developers/world/all', {
      params: { page, limit, sort, search }
    });
    return response.data;
  },

  async getWorldMapData(limit = 100) {
    const response = await apiClient.get('/developers/world/map', {
      params: { limit }
    });
    return response.data;
  },

  async getGlobalStats() {
    const response = await apiClient.get('/developers/stats/global');
    return response.data;
  },

  async setCityName(developerId, cityName) {
    const response = await apiClient.put(`/developers/${developerId}/city-name`, { cityName });
    return response.data;
  },

  async updateApiKey(developerId, platform, apiKey, accessToken = null) {
    const response = await apiClient.post(`/developers/${developerId}/api-keys`, {
      platform,
      apiKey,
      accessToken
    });
    return response.data;
  },
};

// Export individual functions for direct imports
export const updatePlatform = (developerId, data) => {
  return api.updatePlatformUsername(developerId, data);
};

export default api;
