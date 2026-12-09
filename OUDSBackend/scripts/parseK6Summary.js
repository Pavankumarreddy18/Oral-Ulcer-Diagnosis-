const fs   = require('fs');
const path = require('path');

const summaryPath = path.resolve('summary.json');

if (!fs.existsSync(summaryPath)) {
  console.warn('summary.json not found – server may be offline in CI. Skipping metric parse.');
  process.exit(0);
}

let raw;
try { raw = JSON.parse(fs.readFileSync(summaryPath, 'utf8').replace(/^\uFEFF/, '')); }
catch (e) { console.error('Cannot parse summary.json:', e.message); process.exit(0); }

/** Defensive getter: handles both {values:{key:v}} and flat {key:v} schemas */
function getMetricValue(metricObj, key) {
  if (!metricObj) return 'N/A';
  if (metricObj.values && metricObj.values[key] !== undefined) return metricObj.values[key];
  if (metricObj[key] !== undefined) return metricObj[key];
  return 'N/A';
}

const m   = raw.metrics || {};
const fmt = (v, dec = 2) => (typeof v === 'number' ? v.toFixed(dec) : String(v));

const throughput = fmt(getMetricValue(m['http_reqs'],          'rate'));
const totalReqs  = getMetricValue(m['http_reqs'],               'count');
const avgDur     = fmt(getMetricValue(m['http_req_duration'],   'avg'));
const minDur     = fmt(getMetricValue(m['http_req_duration'],   'min'));
const maxDur     = fmt(getMetricValue(m['http_req_duration'],   'max'));
const p95Dur     = fmt(getMetricValue(m['http_req_duration'],   'p(95)'));
const failRate   = fmt((getMetricValue(m['http_req_failed'],    'rate') || 0) * 100);
const checkRate  = fmt((getMetricValue(m['checks'],             'rate') || 0) * 100);

const md = `## 📊 k6 Load Test Results

| Metric | Value |
|---|---|
| **Virtual Users** | 100 |
| **Duration** | 1 minute |
| **Total Requests** | ${totalReqs} |
| **Throughput (RPS)** | ${throughput} req/s |
| **Avg Response Time** | ${avgDur} ms |
| **Min Response Time** | ${minDur} ms |
| **Max Response Time** | ${maxDur} ms |
| **P95 Response Time** | ${p95Dur} ms |
| **Request Failure Rate** | ${failRate}% |
| **Assertions Pass Rate** | ${checkRate}% |

> Thresholds enforced: failure rate < 5% · p95 latency < 1500ms
`;

console.log(md);
const gss = process.env.GITHUB_STEP_SUMMARY;
if (gss) { fs.appendFileSync(gss, md); console.log('Written to GITHUB_STEP_SUMMARY'); }
