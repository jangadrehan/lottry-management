const fs = require('fs');
const content = fs.readFileSync('c:/honest-group/megaoffer/admin/src/pages/DashboardEcommerce/index.tsx', 'utf8');
const lines = content.split('\n');
lines.forEach((line, i) => {
    if (line.toLowerCase().includes('subscriptions')) {
        console.log(`${i+1}: ${line.trim()}`);
    }
});
