const Sequelize=require("sequelize");
const sequelize=require("../config/db");

const db={};

db.Sequelize=Sequelize;
db.sequelize=sequelize;

db.User=require("./user")(sequelize,Sequelize);
db.LeaveType=require("./leaveType")(sequelize,Sequelize);
db.LeaveRequest=require("./leaveRequest")(sequelize,Sequelize);
db.Approval=require("./approval")(sequelize,Sequelize);
db.UserLeaveBalances=require("./userLeaveBalances")(sequelize,Sequelize);
db.TempUser=require("./tempUser")(sequelize,Sequelize);

// user to leavereq(user id)
db.User.hasMany(db.LeaveRequest,{foreignKey:"userId"});
db.LeaveRequest.belongsTo(db.User,{foreignKey:"userId"});

// leavetype to leavereq(leavetype id)
db.LeaveType.hasMany(db.LeaveRequest,{foreignKey:"leaveTypeId"});
db.LeaveRequest.belongsTo(db.LeaveType,{foreignKey:"leaveTypeId"});

// userleavebalances has (userid from user model) and (leaveTypeId from leaveType model) 
db.UserLeaveBalances.belongsTo(db.User,{foreignKey:"userId"});
db.UserLeaveBalances.belongsTo(db.LeaveType,{foreignKey:"leaveTypeId"});

// user model to approval model (userid)

//User as employee (who applied for leave)
db.User.hasMany(db.Approval,{foreignKey:"employeeId",as:"employeeApprovals"});
db.Approval.belongsTo(db.User,{foreignKey:"employeeId",as:"employee"});

//User as manager (who approves)
db.User.hasMany(db.Approval,{foreignKey:"managerId",as:"managerApprovals"});
db.Approval.belongsTo(db.User,{foreignKey:"managerId",as:"manager"});

// leaverequest to approval (leaveRequestId)
db.LeaveRequest.hasOne(db.Approval,{foreignKey:"leaveRequestId"});
db.Approval.belongsTo(db.LeaveRequest,{foreignKey:"leaveRequestId"});

module.exports=db;
