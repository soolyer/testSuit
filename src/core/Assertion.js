const logger = require('../utils/logger');

class Assertion {
  constructor(testName) {
    this.testName = testName;
    this.passed = true;
    this.errors = [];
  }

  assertEquals(actual, expected, message = '') {
    if (actual !== expected) {
      this.recordFailure(
        message || `Expected ${expected} but got ${actual}`
      );
    }
    return this;
  }

  assertStatusCode(response, expectedCode, message = '') {
    if (response.status !== expectedCode) {
      this.recordFailure(
        message || `Expected status ${expectedCode} but got ${response.status}`
      );
    }
    return this;
  }

  assertContains(actual, expected, message = '') {
    if (!actual || !actual.toString().includes(expected)) {
      this.recordFailure(
        message || `Expected to contain "${expected}" in "${actual}"`
      );
    }
    return this;
  }

  assertNotNull(value, message = '') {
    if (value === null || value === undefined) {
      this.recordFailure(message || 'Expected value to not be null/undefined');
    }
    return this;
  }

  assertTrue(condition, message = '') {
    if (!condition) {
      this.recordFailure(message || 'Expected condition to be true');
    }
    return this;
  }

  assertFalse(condition, message = '') {
    if (condition) {
      this.recordFailure(message || 'Expected condition to be false');
    }
    return this;
  }

  assertObjectHasKey(obj, key, message = '') {
    if (!obj || !obj.hasOwnProperty(key)) {
      this.recordFailure(
        message || `Expected object to have key "${key}"`
      );
    }
    return this;
  }

  assertArrayLength(arr, length, message = '') {
    if (!Array.isArray(arr) || arr.length !== length) {
      this.recordFailure(
        message || `Expected array length ${length} but got ${arr?.length}`
      );
    }
    return this;
  }

  assertResponseTime(duration, maxTime, message = '') {
    if (duration > maxTime) {
      this.recordFailure(
        message || `Response time ${duration}ms exceeded maximum ${maxTime}ms`
      );
    }
    return this;
  }

  recordFailure(message) {
    this.passed = false;
    this.errors.push(message);
    logger.error(`❌ ${message}`);
  }

  getResult() {
    return {
      testName: this.testName,
      passed: this.passed,
      errors: this.errors
    };
  }
}

module.exports = Assertion;