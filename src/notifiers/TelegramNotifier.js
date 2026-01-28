const TelegramBot = require('node-telegram-bot-api');
const logger = require('../utils/logger');

class TelegramNotifier {
  constructor(botToken, chatId) {
    this.botToken = botToken;
    this.chatId = chatId;
    
    if (botToken && chatId) {
      this.bot = new TelegramBot(botToken);
    }
  }

  async sendNotification(results) {
    if (!this.bot || !this.chatId) {
      logger.warn('Telegram bot not configured');
      return;
    }

    const passRate = ((results.passed / results.total) * 100).toFixed(2);
    const emoji = results.failed === 0 ? '✅' : '❌';

    let message = `${emoji} *API Test Report*\n\n`;
    message += `📊 *Summary:*\n`;
    message += `• Total Tests: ${results.total}\n`;
    message += `• Passed: ${results.passed} ✅\n`;
    message += `• Failed: ${results.failed} ❌\n`;
    message += `• Pass Rate: ${passRate}%\n`;
    message += `• Duration: ${results.duration}ms\n`;
    message += `• Time: ${new Date().toISOString()}\n`;

    if (results.failed > 0) {
      message += `\n⚠️ *Failed Tests:*\n`;
      const failedTests = results.testDetails
        .filter(t => !t.passed)
        .slice(0, 5); // Limit to 5 to avoid message size limits

      failedTests.forEach(test => {
        message += `• ${test.testName}\n`;
      });

      if (results.failed > 5) {
        message += `\n...and ${results.failed - 5} more`;
      }
    }

    try {
      await this.bot.sendMessage(this.chatId, message, { parse_mode: 'Markdown' });
      logger.success('Telegram notification sent successfully');
    } catch (error) {
      logger.error(`Failed to send Telegram notification: ${error.message}`);
    }
  }
}

module.exports = TelegramNotifier;