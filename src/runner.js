const fs = require('fs');
const path = require('path');
const TestRunner = require('./core/TestRunner');
const Reporter = require('./reporters/Reporter');
const TeamsNotifier = require('./notifiers/TeamsNotifier');
const TelegramNotifier = require('./notifiers/TelegramNotifier');
const logger = require('./utils/logger');
require('dotenv').config({ path: path.join(process.cwd(), 'config', 'global.env') });

async function main() {
  const args = process.argv.slice(2);
  const scenarioFilter = args.find(arg => arg.startsWith('--scenario='));
  const specificScenario = scenarioFilter ? scenarioFilter.split('=')[1] : null;

  const testRunner = new TestRunner();
  const scenariosDir = path.join(__dirname, 'scenarios');

  // Load scenarios
  const scenarioFiles = fs.readdirSync(scenariosDir)
    .filter(file => file.endsWith('.scenario.js'));

  for (const file of scenarioFiles) {
    if (specificScenario && !file.includes(specificScenario)) {
      continue;
    }

    const scenario = require(path.join(scenariosDir, file));
    
    logger.info(`\n📁 Loading scenario: ${scenario.name || file}`);
    
    scenario.tests.forEach(test => {
      testRunner.addTest(test);
    });
  }

  // Run all tests
  const results = await testRunner.runAll();

  // Generate report
  const reporter = new Reporter();
  reporter.generateReport(results, 'json');
  reporter.generateReport(results, 'html');
  reporter.generateReport(results, 'txt');

  // Send notifications
  const teamsNotifier = new TeamsNotifier(process.env.TEAMS_WEBHOOK_URL);
  await teamsNotifier.sendNotification(results);

  const telegramNotifier = new TelegramNotifier(
    process.env.TELEGRAM_BOT_TOKEN,
    process.env.TELEGRAM_CHAT_ID
  );
  await telegramNotifier.sendNotification(results);

  // Exit with appropriate code
  process.exit(results.failed > 0 ? 1 : 0);
}

main().catch(error => {
  logger.error('Fatal error:', error);
  process.exit(1);
});