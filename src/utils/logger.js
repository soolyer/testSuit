const chalk = require('chalk');

class Logger {
  info(message, ...args) {
    console.log(chalk.blue('ℹ️ '), message, ...args);
  }

  success(message, ...args) {
    console.log(chalk.green('✅'), message, ...args);
  }

  error(message, ...args) {
    console.log(chalk.red('❌'), message, ...args);
  }

  warn(message, ...args) {
    console.log(chalk.yellow('⚠️ '), message, ...args);
  }

  debug(message, ...args) {
    if (process.env.DEBUG === 'true') {
      console.log(chalk.gray('🔍'), message, ...args);
    }
  }
}

module.exports = new Logger();