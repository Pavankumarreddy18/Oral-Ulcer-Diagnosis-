const fs = require('fs');

function generateSummary(results, stats) {
  const passes = stats?.passes ?? results.filter(r => r.status === 'Passed').length;
  const failures = stats?.failures ?? results.filter(r => r.status === 'Failed').length;
  const total = passes + failures;
  const passRate = total ? ((passes / total) * 100).toFixed(1) : '0.0';

  const md = `## 📱 Mobile Appium E2E Test Summary

| Metric | Value |
|---|---|
| **Total Assertions** | ${total} |
| **Passed** | ${passes} |
| **Failed** | ${failures} |
| **Pass Rate** | ${passRate}% |
`;

  console.log(md);
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile) {
    fs.appendFileSync(summaryFile, md + '\n');
    console.log('Appended Appium summary to GITHUB_STEP_SUMMARY');
  }
}

module.exports = generateSummary;
