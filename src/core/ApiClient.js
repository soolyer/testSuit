const axios = require('axios');
const logger = require('../utils/logger');

class ApiClient {
  constructor(baseURL, headers = {}) {
    this.client = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      validateStatus: () => true // Don't throw on any status
    });

    this.setupInterceptors();
  }

  setupInterceptors() {
    this.client.interceptors.request.use(
      (config) => {
        logger.info(`📤 ${config.method.toUpperCase()} ${config.url}`);
        if (config.data) {
          logger.debug('Request Body:', JSON.stringify(config.data, null, 2));
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => {
        logger.info(`📥 Status: ${response.status}`);
        return response;
      },
      (error) => {
        logger.error('Request failed:', error.message);
        return Promise.reject(error);
      }
    );
  }

  async get(url, config = {}) {
    return this.executeRequest('get', url, null, config);
  }

  async post(url, data, config = {}) {
    return this.executeRequest('post', url, data, config);
  }

  async put(url, data, config = {}) {
    return this.executeRequest('put', url, data, config);
  }

  async delete(url, config = {}) {
    return this.executeRequest('delete', url, null, config);
  }

  async options(url, config = {}) {
    return this.executeRequest('options', url, null, config);
  }

  async patch(url, data, config = {}) {
    return this.executeRequest('patch', url, data, config);
  }

  async executeRequest(method, url, data = null, config = {}) {
    try {
      const requestConfig = { ...config };
      if (data) {
        requestConfig.data = data;
      }

      const response = await this.client[method](url, requestConfig);
      
      return {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        data: response.data,
        success: response.status >= 200 && response.status < 300
      };
    } catch (error) {
      logger.error(`API Error: ${error.message}`);
      throw error;
    }
  }

  setHeader(key, value) {
    this.client.defaults.headers[key] = value;
  }

  removeHeader(key) {
    delete this.client.defaults.headers[key];
  }
}

module.exports = ApiClient;