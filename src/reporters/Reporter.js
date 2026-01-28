const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

class Reporter {
  constructor() {
    this.reportsDir = path.join(process.cwd(), 'reports');
    this.ensureReportsDir();
  }

  ensureReportsDir() {
    if (!fs.existsSync(this.reportsDir)) {
      fs.mkdirSync(this.reportsDir, { recursive: true });
    }
  }

  generateReport(results, format = 'json') {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `test-report-${timestamp}.${format}`;
    const filepath = path.join(this.reportsDir, filename);

    let content;

    switch (format) {
      case 'json':
        content = this.generateJSON(results);
        break;
      case 'html':
        content = this.generateHTML(results);
        break;
      case 'txt':
        content = this.generateText(results);
        break;
      default:
        content = this.generateJSON(results);
    }

    fs.writeFileSync(filepath, content);
    logger.success(`✅ Report generated: ${filepath}`);
    
    return filepath;
  }

  generateJSON(results) {
    return JSON.stringify(results, null, 2);
  }

  generateText(results) {
    let text = '='.repeat(80) + '\n';
    text += 'API TEST REPORT\n';
    text += '='.repeat(80) + '\n\n';
    text += `Generated: ${new Date().toISOString()}\n`;
    text += `Total Tests: ${results.total}\n`;
    text += `Passed: ${results.passed}\n`;
    text += `Failed: ${results.failed}\n`;
    text += `Duration: ${results.duration}ms\n`;
    text += `Pass Rate: ${((results.passed / results.total) * 100).toFixed(2)}%\n\n`;
    text += '='.repeat(80) + '\n';
    text += 'TEST DETAILS\n';
    text += '='.repeat(80) + '\n\n';

    results.testDetails.forEach((test, index) => {
      text += `${index + 1}. ${test.testName}\n`;
      text += `   Status: ${test.passed ? 'PASSED ✅' : 'FAILED ❌'}\n`;
      text += `   Duration: ${test.duration}ms\n`;
      
      if (!test.passed && test.errors.length > 0) {
        text += `   Errors:\n`;
        test.errors.forEach(err => {
          text += `      - ${err}\n`;
        });
      }
      text += '\n';
    });

    return text;
  }

  generateHTML(results) {
    const passRate = ((results.passed / results.total) * 100).toFixed(2);
    
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>API Test Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; }
        .header h1 { margin-bottom: 10px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; padding: 30px; }
        .stat-card { background: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea; }
        .stat-card h3 { color: #666; font-size: 14px; margin-bottom: 10px; }
        .stat-card .value { font-size: 32px; font-weight: bold; color: #333; }
        .passed .value { color: #28a745; }
        .failed .value { color: #dc3545; }
        .tests { padding: 0 30px 30px; }
        .test-item { background: #f8f9fa; margin-bottom: 15px; border-radius: 8px; overflow: hidden; }
        .test-header { padding: 15px 20px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; }
        .test-header.passed { border-left: 4px solid #28a745; }
        .test-header.failed { border-left: 4px solid #dc3545; }
        .test-name { font-weight: 600; }
        .badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: bold; }
        .badge.passed { background: #28a745; color: white; }
        .badge.failed { background: #dc3545; color: white; }
        .test-details { padding: 0 20px 15px; display: none; }
        .test-details.show { display: block; }
        .error-list { background: #fff3cd; border-left: 3px solid #ffc107; padding: 15px; margin-top: 10px; border-radius: 4px; }
        .error-list li { margin-left: 20px; margin-bottom: 5px; color: #856404; }
        .meta { color: #666; font-size: 14px; margin-top: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 API Test Report</h1>
            <p>Generated: ${new Date().toISOString()}</p>
        </div>
        
        <div class="summary">
            <div class="stat-card">
                <h3>TOTAL TESTS</h3>
                <div class="value">${results.total}</div>
            </div>
            <div class="stat-card passed">
                <h3>PASSED</h3>
                <div class="value">${results.passed}</div>
            </div>
            <div class="stat-card failed">
                <h3>FAILED</h3>
                <div class="value">${results.failed}</div>
            </div>
            <div class="stat-card">
                <h3>PASS RATE</h3>
                <div class="value">${passRate}%</div>
            </div>
            <div class="stat-card">
                <h3>DURATION</h3>
                <div class="value">${results.duration}<small>ms</small></div>
            </div>
        </div>
        
        <div class="tests">
            <h2 style="margin-bottom: 20px;">Test Details</h2>
            ${results.testDetails.map((test, index) => `
                <div class="test-item">
                    <div class="test-header ${test.passed ? 'passed' : 'failed'}" onclick="toggleDetails(${index})">
                        <div class="test-name">${test.testName}</div>
                        <span class="badge ${test.passed ? 'passed' : 'failed'}">
                            ${test.passed ? '✅ PASSED' : '❌ FAILED'}
                        </span>
                    </div>
                    <div class="test-details" id="details-${index}">
                        <div class="meta">
                            Duration: ${test.duration}ms | Time: ${test.timestamp}
                        </div>
                        ${!test.passed && test.errors.length > 0 ? `
                            <div class="error-list">
                                <strong>Errors:</strong>
                                <ul>
                                    ${test.errors.map(err => `<li>${err}</li>`).join('')}
                                </ul>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `).join('')}
        </div>
    </div>
    
    <script>
        function toggleDetails(index) {
            const details = document.getElementById('details-' + index);
            details.classList.toggle('show');
        }
    </script>
</body>
</html>
    `;
  }
}

module.exports = Reporter;