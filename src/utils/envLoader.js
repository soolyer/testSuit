const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

function loadScenarioEnv(scenarioName) {
  // Load global config first
  const globalEnvPath = path.join(process.cwd(), 'config', 'global.env');
  if (fs.existsSync(globalEnvPath)) {
    dotenv.config({ path: globalEnvPath });
  }

  // Load scenario-specific config (overrides global)
  const scenarioEnvPath = path.join(
    process.cwd(), 
    'config', 
    'scenarios', 
    `${scenarioName}.env`
  );
  
  if (fs.existsSync(scenarioEnvPath)) {
    const result = dotenv.config({ path: scenarioEnvPath });
    return result.parsed || process.env;
  }

  return process.env;
}

module.exports = { loadScenarioEnv };