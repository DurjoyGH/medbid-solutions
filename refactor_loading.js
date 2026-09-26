const fs = require('fs');
const files = [
  'accounts.js', 'audit-logs.js', 'contact.js', 'customers.js', 
  'discounts.js', 'homepage.js', 'orders.js', 'policies.js', 
  'read-into.js', 'returns.js', 'settings.js', 'size-guides.js'
];

for (const file of files) {
  const filepath = './pages/admin/' + file;
  let code = fs.readFileSync(filepath, 'utf8');

  if (!code.includes('AdminLoading')) {
    code = code.replace(/import \{([\s\S]*?)\} from '@\/components\/admin\/AdminShared';/, (match, p1) => {
      if (p1.includes('AdminLoading')) return match;
      return `import {${p1}, AdminLoading } from '@/components/admin/AdminShared';`;
    });
  }

  if (file === 'customers.js' || file === 'discounts.js' || file === 'returns.js') {
    code = code.replace(/\{isLoading \? \([\s\S]*?\) : \(/, '{isLoading ? <AdminLoading /> : (');
  } else if (file === 'orders.js') {
    code = code.replace(/if \(isLoading\) \{[\s\S]*?\}/, 'if (isLoading) return <AdminLoading />;');
  } else if (file === 'settings.js') {
    code = code.replace(/if \(isLoading\) return null;/, 'if (isLoading) return <AdminLoading />;');
  } else {
    code = code.replace(/\n  return \(/, '\n  if (isLoading) return <AdminLoading />;\n\n  return (');
  }

  fs.writeFileSync(filepath, code);
}
console.log("Done");
