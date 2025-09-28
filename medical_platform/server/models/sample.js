const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const MedicalRecord = require('./record');

const Sample = sequelize.define('Sample', {
  sampleId: { type: DataTypes.STRING, allowNull: false },
  location: { type: DataTypes.STRING, allowNull: false },
});

Sample.belongsTo(MedicalRecord, { as: 'record' });

module.exports = Sample;