const express = require('express');
const router = express.Router();
const User = require('../models/user');
const MedicalRecord = require('../models/record');
const Sample = require('../models/sample');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const SECRET_KEY = 'your-secret-key'; // 替换为安全的密钥

// 注册
router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.create({ username, password });
  res.json({ message: 'User registered', userId: user.id });
});

// 登录
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ where: { username } });
  if (user && await bcrypt.compare(password, user.password)) {
    const token = jwt.sign({ id: user.id }, SECRET_KEY);
    res.json({ token });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// 获取所有病历
router.get('/records', async (req, res) => {
  const records = await MedicalRecord.findAll({ include: ['creator'] });
  res.json(records);
});

// 获取单个病历
router.get('/records/:id', async (req, res) => {
  const record = await MedicalRecord.findByPk(req.params.id, { include: ['creator'] });
  res.json(record);
});

// 创建病历
router.post('/records', async (req, res) => {
  const { patientId, content } = req.body;
  const record = await MedicalRecord.create({ patientId, content, creatorId: 1 }); // 假设用户ID为1
  res.json(record);
});

// 获取所有样本
router.get('/samples', async (req, res) => {
  const samples = await Sample.findAll({ include: ['record'] });
  res.json(samples);
});

// 获取单个样本
router.get('/samples/:id', async (req, res) => {
  const sample = await Sample.findByPk(req.params.id, { include: ['record'] });
  res.json(sample);
});

// 创建样本
router.post('/samples', async (req, res) => {
  const { sampleId, location, recordId } = req.body;
  const sample = await Sample.create({ sampleId, location, recordId });
  res.json(sample);
});

module.exports = router;