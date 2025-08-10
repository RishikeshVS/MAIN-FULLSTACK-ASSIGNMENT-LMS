module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
  type: DataTypes.INTEGER,
  autoIncrement: true,
  primaryKey: true
},
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('employee', 'manager'),
      defaultValue: 'employee'
    },
    totalAnnualLeave: {
      type: DataTypes.INTEGER,
      defaultValue: 20
    },
    leaveUsed: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    }
  }, {
  timestamps: true,  
});

  return User;
};
