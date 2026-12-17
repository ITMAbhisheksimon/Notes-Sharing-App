const fs = require('fs'), crypto = require('crypto');
if (fs.existsSync('.env')) console.log('.env already exists');
else {
  const text = fs.readFileSync('.env.example', 'utf8')
    .replace('JWT_SECRET=', 'JWT_SECRET=' + crypto.randomBytes(48).toString('hex'));
  fs.writeFileSync('.env', text);
  console.log('.env created');
}
