const fs = require('fs');
const globFiles = [
  'accounts.js', 'audit-logs.js', 'contact.js', 'customers.js', 
  'discounts.js', 'homepage.js', 'orders.js', 'policies.js', 
  'read-into.js', 'returns.js', 'settings.js', 'size-guides.js'
];

for (const file of globFiles) {
  const filepath = './pages/admin/' + file;
  let code = fs.readFileSync(filepath, 'utf8');

  // Fix the malformed syntax
  code = code.replace(/,\n, AdminLoading \} from/g, ',\n  AdminLoading\n} from');

  fs.writeFileSync(filepath, code);
}
console.log("Syntax fixed");
