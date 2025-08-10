module.exports = (sequelize, DataTypes) => {
  const UserLeaveBalances = sequelize.define('UserLeaveBalances', {
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    leaveTypeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'LeaveTypes',
        key: 'id'
      }
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    month: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    accrued: {
      type: DataTypes.INTEGER,
      defaultValue: 4 // fixed 
    },
    used: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    carriedForward: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    balance: {
      type: DataTypes.INTEGER,
      defaultValue: 4 // balance = accrued + carriedForward - used
    },
    totalBalance: {
      type: DataTypes.INTEGER,
      defaultValue: 4 // this includes all past carried + current
    }
  }, {
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['userId', 'leaveTypeId', 'year', 'month']
      }
    ]
  });

  return UserLeaveBalances;
};
