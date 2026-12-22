const fs = require('fs');
const file = 'd:/REHAN/New Honest/honest-group/megaoffer/admin/src/pages/Subagent/SubAgentGiftReport.tsx';
const content = fs.readFileSync(file, 'utf8');

const splitMarker = '/* --------------------------------------- MAIN COMPONENT --------------------------------------- */';
const splitIdx = content.indexOf(splitMarker);
const imports = content.substring(0, splitIdx);
const componentCode = content.substring(splitIdx);

// We need to safely comment out componentCode (removing existing /* */ so it doesnt break)
const commentedOut = '/* ' + componentCode.replace(/\/\*/g, '//').replace(/\*\//g, '//') + '\n*/\n\n';

let newComponent = componentCode;

// 1. Remove scheme validation
newComponent = newComponent.replace(
  'if (!filters.scheme_id) {\r\n      toast.error(\\'Please select a Scheme\\');\r\n      return;\r\n    }',
  '// Removed scheme check\r\n'
);
newComponent = newComponent.replace(
  'if (!filters.scheme_id) {\n      toast.error(\\'Please select a Scheme\\');\n      return;\n    }',
  '// Removed scheme check\n'
);

// 2. Remove scheme_id from URL params
newComponent = newComponent.replace(/\\?scheme_id=\\$\\{filters\\.scheme_id\\}&per_page=10000/g, '?per_page=10000');
newComponent = newComponent.replace(/scheme_id: filters\\.scheme_id, per_page: 10000/g, 'per_page: 10000');

fs.writeFileSync(file, imports + commentedOut + newComponent);
