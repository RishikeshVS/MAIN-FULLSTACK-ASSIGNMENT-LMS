module.exports = (sequelize, DataTypes) => {
  const LeaveType = sequelize.define('LeaveType', {
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    defaultQuota: {
      type: DataTypes.INTEGER,
      defaultValue: 10
    }
  });

  return LeaveType;
};
