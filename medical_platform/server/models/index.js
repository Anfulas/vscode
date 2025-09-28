const sequelize = require('../config/database');
const User = require('./user');
const MedicalRecord = require('./record');
const Sample = require('./sample');
const bcrypt = require('bcrypt');

(async () => {
  // 同步数据库（force: true 会重置数据库，仅用于初次测试）
  await sequelize.sync({ force: true });

  // 创建测试账号
  const users = [
    { username: 'doctor1', password: 'password123' },
    { username: 'researcher1', password: 'password456' },
    { username: 'admin', password: 'admin789' },
  ];

  for (const user of users) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    await User.findOrCreate({
      where: { username: user.username },
      defaults: { password: hashedPassword },
    });
  }

  console.log('Test users created successfully!');
})();