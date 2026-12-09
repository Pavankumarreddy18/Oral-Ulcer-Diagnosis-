const fs   = require('fs');
const path = require('path');

function generateHtmlReport(results, stats) {
  const total    = stats.passes + stats.failures;
  const passRate = total ? ((stats.passes / total) * 100).toFixed(1) : '0.0';

  const rows = results.map(r => `
    <tr class="${r.status === 'Passed' ? 'pr' : 'fr'}">
      <td>${(r.category || '').replace(/Category:\s*/i, '')}</td>
      <td>${r.title}</td>
      <td><span class="badge ${r.status === 'Passed' ? 'bp' : 'bf'}">${r.status}</span></td>
      <td>${r.duration}ms</td>
      <td class="err">${(r.error || '-').replace(/</g, '&lt;')}</td>
    </tr>`).join('');

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<title>OUDS Web E2E Execution Report</title>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<style>
*{box-sizing:border-box}
body{background:#1e1e2e;color:#cdd6f4;font-family:'Segoe UI',sans-serif;padding:24px;margin:0}
h1{text-align:center;color:#89b4fa;border-bottom:2px solid #313244;padding-bottom:12px}
.cards{display:flex;gap:16px;justify-content:center;flex-wrap:wrap;margin:24px 0}
.card{background:#313244;padding:20px 28px;border-radius:10px;text-align:center;min-width:130px;box-shadow:0 4px 12px rgba(0,0,0,.4)}
.card h2{margin:0 0 8px;font-size:.95rem;color:#a6adc8;text-transform:uppercase;letter-spacing:.05em}
.card p{margin:0;font-size:2.2rem;font-weight:700}
.g{color:#a6e3a1}.r{color:#f38ba8}.b{color:#89b4fa}.y{color:#f9e2af}
.chart-wrap{width:260px;height:260px;margin:0 auto 32px}
table{width:100%;border-collapse:collapse;border-radius:8px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,.3)}
th,td{padding:11px 14px;text-align:left;border-bottom:1px solid #45475a;font-size:.88rem}
th{background:#45475a;color:#cdd6f4;font-weight:600}
tr:hover td{background:#45475a}
.badge{padding:3px 9px;border-radius:5px;font-weight:700;font-size:.8rem}
.bp{background:rgba(166,227,161,.18);color:#a6e3a1}
.bf{background:rgba(243,139,168,.18);color:#f38ba8}
.fr td{background:rgba(243,139,168,.04)}
.err{font-size:.8rem;color:#f38ba8;white-space:pre-wrap;word-break:break-all}
</style></head><body>
<h1>🚀 OUDS Web E2E Execution Report</h1>
<div class="cards">
  <div class="card"><h2>Total</h2><p class="b">${total}</p></div>
  <div class="card"><h2>Passed</h2><p class="g">${stats.passes}</p></div>
  <div class="card"><h2>Failed</h2><p class="r">${stats.failures}</p></div>
  <div class="card"><h2>Pass Rate</h2><p class="${parseFloat(passRate) >= 90 ? 'g' : 'y'}">${passRate}%</p></div>
</div>
<div class="chart-wrap"><canvas id="ch"></canvas></div>
<table>
  <thead><tr><th>Category</th><th>Test Name</th><th>Status</th><th>Duration</th><th>Error Details</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<script>
new Chart(document.getElementById('ch').getContext('2d'),{
  type:'doughnut',
  data:{labels:['Passed','Failed'],
        datasets:[{data:[${stats.passes},${stats.failures}],
                   backgroundColor:['#a6e3a1','#f38ba8'],
                   borderColor:'#1e1e2e',borderWidth:3}]},
  options:{plugins:{legend:{position:'bottom',labels:{color:'#cdd6f4',font:{size:13}}}},cutout:'65%'}
});
</script></body></html>`;

  const dir = path.join(__dirname, '../Test_Results/HTML');
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, 'execution-report.html');
  fs.writeFileSync(out, html);
  fs.writeFileSync(path.join(dir, 'stats.json'), JSON.stringify({
    total,
    passes: stats.passes,
    failures: stats.failures,
    passRate,
  }, null, 2));
  console.log('HTML report →', out);
}

module.exports = generateHtmlReport;
