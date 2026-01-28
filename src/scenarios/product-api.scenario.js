const ApiClient = require('../core/ApiClient');
const { loadScenarioEnv } = require('../utils/envLoader');

const env = loadScenarioEnv('product-api');
const client = new ApiClient(env.API_BASE_URL);

// Set authentication if needed
if (env.API_TOKEN) {
  client.setHeader('Authorization', `Bearer ${env.API_TOKEN}`);
}

const scenarios = {
  name: 'Product API Tests',
  
  tests: [
    {
      name: 'Positive: GET all products',
      async execute(assert) {
        const response = await client.get('/products');

        assert
          .assertStatusCode(response, 200)
          .assertTrue(Array.isArray(response.data), 'Should return array')
          .assertTrue(response.data.length > 0, 'Should have products');
      }
    },

    {
      name: 'Positive: GET product by ID',
      async execute(assert) {
        const response = await client.get(`/products/${env.PRODUCT_ID}`);

        assert
          .assertStatusCode(response, 200)
          .assertObjectHasKey(response.data, 'id')
          .assertObjectHasKey(response.data, 'name')
          .assertObjectHasKey(response.data, 'price');
      }
    },

    {
      name: 'Positive: POST create new product',
      async execute(assert) {
        const newProduct = {
          name: 'Test Product',
          description: 'Test Description',
          price: 99.99,
          category: 'Electronics'
        };

        const response = await client.post('/products', newProduct);

        assert
          .assertStatusCode(response, 201)
          .assertObjectHasKey(response.data, 'id')
          .assertEquals(response.data.name, newProduct.name);
      }
    },

    {
      name: 'Positive: PUT update product',
      async execute(assert) {
        const updatedData = {
          name: 'Updated Product Name',
          price: 149.99
        };

        const response = await client.put(
          `/products/${env.PRODUCT_ID}`, 
          updatedData
        );

        assert
          .assertStatusCode(response, 200)
          .assertEquals(response.data.name, updatedData.name)
          .assertEquals(response.data.price, updatedData.price);
      }
    },

    {
      name: 'Positive: DELETE product',
      async execute(assert) {
        const response = await client.delete(`/products/${env.DELETE_PRODUCT_ID}`);

        assert
          .assertStatusCode(response, 204);
      }
    },

    {
      name: 'Negative: GET non-existent product',
      async execute(assert) {
        const response = await client.get('/products/999999');

        assert
          .assertStatusCode(response, 404)
          .assertContains(JSON.stringify(response.data), 'not found');
      }
    },

    {
      name: 'Negative: POST invalid product data',
      async execute(assert) {
        const invalidProduct = {
          name: '',
          price: -10
        };

        const response = await client.post('/products', invalidProduct);

        assert
          .assertStatusCode(response, 400);
      }
    },

    {
      name: 'Positive: OPTIONS check CORS',
      async execute(assert) {
        const response = await client.options('/products');

        assert
          .assertTrue(
            response.status === 200 || response.status === 204,
            'OPTIONS should return 200 or 204'
          );
      }
    }
  ]
};

module.exports = scenarios;