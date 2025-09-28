const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./user');

const MedicalRecord = sequelize.define('MedicalRecord', {
  patientId: { type: DataTypes.STRING, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
});

MedicalRecord.belongsTo(User, { as: 'creator' });

module.exports = MedicalRecord;