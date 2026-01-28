const axios = require('axios');
const logger = require('../utils/logger');

class TeamsNotifier {
  constructor(webhookUrl) {
    this.webhookUrl = webhookUrl;
  }

  async sendNotification(results) {
    if (!this.webhookUrl) {
      logger.warn('Teams webhook URL not configured');
      return;
    }

    const passRate = ((results.passed / results.total) * 100).toFixed(2);
    const status = results.failed === 0 ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED';
    const color = results.failed === 0 ? '28a745' : 'dc3545';

    const message = {
      "@type": "MessageCard",
      "@context": "https://schema.org/extensions",
      "summary": "API Test Results",
      "themeColor": color,
      "title": `🚀 API Test Report - ${status}`,
      "sections": [
        {
          "activityTitle": "Test Execution Summary",
          "activitySubtitle": new Date().toISOString(),
          "facts": [
            { "name": "Total Tests:", "value": results.total.toString() },
            { "name": "Passed:", "value": results.passed.toString() },
            { "name": "Failed:", "value": results.failed.toString() },
            { "name": "Pass Rate:", "value": `${passRate}%` },
            { "name": "Duration:", "value": `${results.duration}ms` }
          ]
        }
      ]
    };

    if (results.failed > 0) {
      const failedTests = results.testDetails
        .filter(t => !t.passed)
        .map(t => `• ${t.testName}`)
        .join('\n');

      message.sections.push({
        "activityTitle": "Failed Tests",
        "text": failedTests
      });
    }

    try {
      await axios.post(this.webhookUrl, message);
      logger.success('Teams notification sent successfully');
    } catch (error) {
      logger.error(`Failed to send Teams notification: ${error.message}`);
    }
  }
}

module.exports = TeamsNotifier;