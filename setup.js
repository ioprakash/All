const bcrypt = require('bcryptjs');

// Generate password hashes for demo users
const users = ['super', 'admin', 'user', 'guest'];

users.forEach(async (username) => {
  const hash = await bcrypt.hash(username, 10);
  console.log(`${username}: ${hash}`);
});
