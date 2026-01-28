# API Test Framework

Lightweight, clean API testing framework for Node.js with Teams and Telegram notifications.

## Features

- ✅ Support for all HTTP methods (GET, POST, PUT, DELETE, OPTIONS, PATCH)
- ✅ Scenario-based test organization
- ✅ Separate environment files per scenario
- ✅ Positive and negative test cases
- ✅ Comprehensive error reporting
- ✅ Teams & Telegram notifications
- ✅ Jenkins integration
- ✅ HTML, JSON, and Text reports
- ✅ Clean, maintainable code

## Installation
```bash
npm install
```

## Configuration

1. **Global Configuration**: Edit `config/global.env`
2. **Scenario Configuration**: Create/edit files in `config/scenarios/`

## Running Tests
```bash
# Run all tests
npm test

# Run specific scenario
npm run test:scenario -- --scenario=user-login

# Run with reports
npm run test:report
```

## Project Structure
```
├── src/
│   ├── core/           # Core testing framework
│   ├── scenarios/      # Test scenarios
│   ├── reporters/      # Report generators
│   ├── notifiers/      # Notification services
│   └── utils/          # Utility functions
├── config/             # Configuration files
│   └── scenarios/      # Scenario-specific configs
└── reports/            # Generated reports
```

## Creating New Scenarios

1. Create scenario file: `src/scenarios/your-scenario.scenario.js`
2. Create config file: `config/scenarios/your-scenario.env`
3. Follow the existing scenario structure

## Jenkins Setup

1. Create new Pipeline job
2. Point to your repository
3. Jenkins will use the included Jenkinsfile
4. Reports will be published automatically

## Notifications

Configure webhooks in `config/global.env`:
- **Teams**: Set `TEAMS_WEBHOOK_URL`
- **Telegram**: Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`

## License
GNU GENERAL PUBLIC LICENSE Version 3
https://www.gnu.org/licenses/gpl-3.0.txt