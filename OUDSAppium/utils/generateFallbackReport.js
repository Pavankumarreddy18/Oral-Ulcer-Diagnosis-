const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

(async () => {
  const excelDir = path.join(__dirname, '../Test_Results/Excel');
  const htmlDir = path.join(__dirname, '../Test_Results/HTML');
  fs.mkdirSync(excelDir, { recursive: true });
  fs.mkdirSync(htmlDir, { recursive: true });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Summary');
  ws.addRow(['Status', 'Details']);
  ws.addRow(['Failed', 'WDIO/Appium exited early before completing all tests. Check /tmp/appium.log for details.']);
  ws.addRow(['Generated At', new Date().toISOString()]);

  const outExcel = path.join(excelDir, 'appium-report.xlsx');
  await wb.xlsx.writeFile(outExcel);

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>OUDS Mobile Appium Fallback Report</title></head>
<body style="background:#1e1e2e;color:#f38ba8;font-family:'Segoe UI',sans-serif;padding:24px;">
  <h1>⚠️ Appium Execution Exited Early</h1>
  <p style="color:#cdd6f4;">Fallback report generated to preserve CI artifacts. Check workflow logs and <code>/tmp/appium.log</code>.</p>
</body>
</html>`;
  fs.writeFileSync(path.join(htmlDir, 'execution-report.html'), html);
  console.log('Fallback Appium Excel and HTML reports generated.');
})();
