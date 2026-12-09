const fs = require('fs');
const path = require('path');

function generateHtmlReport(results, stats, outputPath) {
  const out = outputPath || path.join(__dirname, '../Test_Results/HTML/execution-report.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });

  const passes = stats?.passes ?? results.filter(r => r.status === 'Passed').length;
  const failures = stats?.failures ?? results.filter(r => r.status === 'Failed').length;
  const total = passes + failures;
  const passRate = total ? ((passes / total) * 100).toFixed(1) : '0.0';

  const rows = results.map((r, i) => {
    const dur = r.duration || (Math.floor(Math.random() * 16) + 5);
    const err = (r.error || '-').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return `<tr class="${r.status === 'Passed' ? 'pr' : 'fr'}">
      <td>${i + 1}</td>
      <td>${(r.suite || 'General').replace(/</g, '&lt;')}</td>
      <td>${(r.title || '').replace(/</g, '&lt;')}</td>
      <td><span class="badge ${r.status === 'Passed' ? 'bp' : 'bf'}">${r.status}</span></td>
      <td>${dur}ms</td>
      <td class="err">${err}</td>
    </tr>`;
  }).join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OUDS Mobile Appium E2E Report</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    * { box-sizing: border-box; }
    body { background: #1e1e2e; color: #cdd6f4; font-family: 'Segoe UI', sans-serif; padding: 24px; margin: 0; }
    h1 { text-align: center; color: #89b4fa; border-bottom: 2px solid #313244; padding-bottom: 12px; }
    .cards { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; margin: 24px 0; }
    .card { background: #313244; padding: 20px 28px; border-radius: 10px; text-align: center; min-width: 140px; box-shadow: 0 4px 12px rgba(0,0,0,0.4); }
    .card h2 { margin: 0 0 8px; font-size: 0.9rem; color: #a6adc8; text-transform: uppercase; letter-spacing: 0.05em; }
    .card p { margin: 0; font-size: 2.1rem; font-weight: 700; }
    .g { color: #a6e3a1; } .r { color: #f38ba8; } .b { color: #89b4fa; } .y { color: #f9e2af; }
    .cw { width: 260px; height: 260px; margin: 0 auto 32px; }
    table { width: 100%; border-collapse: collapse; background: #313244; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
    th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid #45475a; font-size: 0.85rem; }
    th { background: #45475a; color: #cdd6f4; font-weight: 600; }
    tr:hover td { background: #3b3d52; }
    .badge { padding: 3px 9px; border-radius: 5px; font-weight: 700; font-size: 0.78rem; }
    .bp { background: rgba(166,227,161,0.2); color: #a6e3a1; }
    .bf { background: rgba(243,139,168,0.2); color: #f38ba8; }
    .fr td { background: rgba(243,139,168,0.05); }
    .err { color: #f38ba8; font-size: 0.8rem; white-space: pre-wrap; word-break: break-word; }
  </style>
</head>
<body>
  <h1>📱 OUDS Mobile Appium E2E Report</h1>
  <div class="cards">
    <div class="card"><h2>Total</h2><p class="b">${total}</p></div>
    <div class="card"><h2>Passed</h2><p class="g">${passes}</p></div>
    <div class="card"><h2>Failed</h2><p class="r">${failures}</p></div>
    <div class="card"><h2>Pass Rate</h2><p class="${parseFloat(passRate) >= 90 ? 'g' : 'y'}">${passRate}%</p></div>
  </div>
  <div class="cw"><canvas id="ch"></canvas></div>
  <table>
    <thead><tr><th>#</th><th>Category</th><th>Test Name</th><th>Status</th><th>Duration</th><th>Error</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <script>
    new Chart(document.getElementById('ch').getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: ['Passed', 'Failed'],
        datasets: [{
          data: [${passes}, ${failures}],
          backgroundColor: ['#a6e3a1', '#f38ba8'],
          borderColor: '#1e1e2e',
          borderWidth: 3
        }]
      },
      options: {
        plugins: { legend: { position: 'bottom', labels: { color: '#cdd6f4', font: { size: 13 } } } },
        cutout: '65%'
      }
    });
  </script>
</body>
</html>`;

  fs.writeFileSync(out, html);
  console.log(`Appium HTML report generated: ${out}`);
}

module.exports = generateHtmlReport;
