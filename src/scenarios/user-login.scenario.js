const ApiClient = require('../core/ApiClient');
const { loadScenarioEnv } = require('../utils/envLoader');

// Load environment variables for this scenario
const env = loadScenarioEnv('user-login');

const baseURL = env.API_BASE_URL;
const client = new ApiClient(baseURL);

const scenarios = {
  name: 'User Login API Tests',
  
  tests: [
    {
      name: 'Positive: Valid login credentials',
      async execute(assert) {
        const response = await client.post('/auth/login', {
          email: env.VALID_EMAIL,
          password: env.VALID_PASSWORD
        });

        assert
          .assertStatusCode(response, 200, 'Should return 200 for valid login')
          .assertNotNull(response.data.token, 'Should return auth token')
          .assertObjectHasKey(response.data, 'user', 'Should return user object')
          .assertTrue(response.success, 'Request should be successful');
      }
    },

    {
      name: 'Negative: Invalid email format',
      async execute(assert) {
        const response = await client.post('/auth/login', {
          email: 'invalid-email',
          password: env.VALID_PASSWORD
        });

        assert
          .assertStatusCode(response, 400, 'Should return 400 for invalid email')
          .assertContains(
            JSON.stringify(response.data), 
            'email', 
            'Error message should mention email'
          );
      }
    },

    {
      name: 'Negative: Wrong password',
      async execute(assert) {
        const response = await client.post('/auth/login', {
          email: env.VALID_EMAIL,
          password: 'wrongpassword123'
        });

        assert
          .assertStatusCode(response, 401, 'Should return 401 for wrong password')
          .assertContains(
            JSON.stringify(response.data),
            'Invalid',
            'Should indicate invalid credentials'
          );
      }
    },

    {
      name: 'Negative: Missing password field',
      async execute(assert) {
        const response = await client.post('/auth/login', {
          email: env.VALID_EMAIL
        });

        assert
          .assertStatusCode(response, 400, 'Should return 400 for missing field')
          .assertFalse(response.success, 'Request should not be successful');
      }
    },

    {
      name: 'Performance: Login response time',
      async execute(assert) {
        const startTime = Date.now();
        
        const response = await client.post('/auth/login', {
          email: env.VALID_EMAIL,
          password: env.VALID_PASSWORD
        });
        
        const duration = Date.now() - startTime;

        assert
          .assertStatusCode(response, 200)
          .assertResponseTime(duration, 2000, 'Login should complete within 2s');
      }
    }
  ]
};

module.exports = scenarios;