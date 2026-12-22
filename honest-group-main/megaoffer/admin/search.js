const fs = require('fs');
const path = require('path');

function searchFiles(dir, keyword) {
    let results = [];
    if (!fs.existsSync(dir)) return results;
    
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
            if (file !== 'node_modules' && file !== 'build') {
                results = results.concat(searchFiles(fullPath, keyword));
            }
        } else {
            if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx') || fullPath.endsWith('.js') || fullPath.endsWith('.jsx')) {
                const content = fs.readFileSync(fullPath, 'utf8');
                if (content.toLowerCase().includes(keyword.toLowerCase())) {
                    results.push(fullPath);
                }
            }
        }
    });
    return results;
}

const res = searchFiles(path.join(__dirname, 'src'), 'customer');
console.log(res);
