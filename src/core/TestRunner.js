const logger = require('../utils/logger');
const Assertion = require('./Assertion');

class TestRunner {
  constructor() {
    this.tests = [];
    this.results = {
      total: 0,
      passed: 0,
      failed: 0,
      duration: 0,
      testDetails: []
    };
  }

  addTest(testCase) {
    this.tests.push(testCase);
  }

  async runAll() {
    logger.info(`\n🚀 Starting test execution - ${this.tests.length} test(s)\n`);
    const startTime = Date.now();

    for (const test of this.tests) {
      await this.runTest(test);
    }

    this.results.duration = Date.now() - startTime;
    this.printSummary();
    
    return this.results;
  }

  async runTest(testCase) {
    const testName = testCase.name || 'Unnamed Test';
    logger.info(`\n▶️  Running: ${testName}`);
    
    const assertion = new Assertion(testName);
    const startTime = Date.now();

    try {
      await testCase.execute(assertion);
      
      const result = assertion.getResult();
      const duration = Date.now() - startTime;

      this.results.total++;
      
      if (result.passed) {
        this.results.passed++;
        logger.success(`✅ PASSED: ${testName} (${duration}ms)`);
      } else {
        this.results.failed++;
        logger.error(`❌ FAILED: ${testName} (${duration}ms)`);
        result.errors.forEach(err => logger.error(`   - ${err}`));
      }

      this.results.testDetails.push({
        ...result,
        duration,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      this.results.total++;
      this.results.failed++;
      
      logger.error(`❌ ERROR in ${testName}: ${error.message}`);
      
      this.results.testDetails.push({
        testName,
        passed: false,
        errors: [error.message],
        duration: Date.now() - startTime,
        timestamp: new Date().toISOString()
      });
    }
  }

  printSummary() {
    const passRate = this.results.total > 0 
      ? ((this.results.passed / this.results.total) * 100).toFixed(2) 
      : 0;

    logger.info('\n' + '='.repeat(60));
    logger.info('📊 TEST SUMMARY');
    logger.info('='.repeat(60));
    logger.info(`Total Tests:    ${this.results.total}`);
    logger.success(`Passed:         ${this.results.passed}`);
    logger.error(`Failed:         ${this.results.failed}`);
    logger.info(`Pass Rate:      ${passRate}%`);
    logger.info(`Duration:       ${this.results.duration}ms`);
    logger.info('='.repeat(60) + '\n');
  }

  getResults() {
    return this.results;
  }
}

module.exports = TestRunner;