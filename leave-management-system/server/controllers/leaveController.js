const { LeaveRequest, LeaveType, User, UserLeaveBalances, Approval } = require('../models');
const sendMail = require('../utils/mailer');
const { Op } = require('sequelize');

const moment = require("moment");

// mainappply leave

// "/apply"
const applyLeave = async (req, res) => {
  try {
    const { type, startDate, endDate, reason } = req.body;

const from = new Date(startDate);
const to = new Date(endDate);
if (from > to) {
  return res.status(400).json({ message: 'From date cannot be after To date' });
}


const current = new Date(from);
const weekendDates = [];

while (current <= to) {
  const day = current.getDay(); 
  if (day === 0 || day === 6) {
    weekendDates.push(new Date(current).toDateString());
  }
  current.setDate(current.getDate() + 1);
}

if (weekendDates.length > 0) {
  return res.status(400).json({
    message: "Selected dates include Saturday or Sunday.Please recheck and apply only for weekdays",
    weekends: weekendDates
  });
}

    const userId = req.user.userId;

    if (!type || !startDate || !endDate || !reason) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const leaveTypeId = type;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const daysRequested = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    const year = start.getFullYear();
    const month = start.getMonth() + 1;

    const existingBalance = await UserLeaveBalances.findOne({
      where: { userId, leaveTypeId, year, month }
    });

    if (existingBalance) {
      if (daysRequested > existingBalance.balance) {
        return res.status(400).json({ message: 'Insufficient leave balance for the selected period.' });
      }
    } else {
      if (daysRequested <= 4) {
        await UserLeaveBalances.create({
          userId,
          leaveTypeId,
          year,
          month
        });
      } else {
        return res.status(400).json({ message: 'No leave record exists and requested days exceed default allowed limit.' });
      }
    }

const overlappingLeave = await LeaveRequest.findOne({
  where: {
    userId,
    status: { [Op.in]: ['pending', 'approved'] },
    [Op.or]: [
      {
        startDate: {
          [Op.between]: [startDate, endDate],
        },
      },
      {
        endDate: {
          [Op.between]: [startDate, endDate],
        },
      },
      {
        [Op.and]: [
          { startDate: { [Op.lte]: startDate } },
          { endDate: { [Op.gte]: endDate } },
        ],
      },
    ],
  },
});

if (overlappingLeave) {
  return res.status(400).json({ message: 'Leave request overlaps with an existing leave.' });
}

    const leave = await LeaveRequest.create({
      userId,
      leaveTypeId,
      startDate,
      endDate,
      reason,
      status: 'pending'
    });

    const user = await User.findByPk(userId);
    const leaveType = await LeaveType.findByPk(leaveTypeId);

    await sendMail(
      user.email,
      'Leave Request Submitted',
      `Hi ${user.name}, your leave request from ${startDate} to ${endDate} has been submitted.`
    );

    await sendMail(
      'rishivs123@gmail.com',
      'New Leave Request Submitted',
      `User ${user.name} has applied for leave (${leaveType.name}) from ${startDate} to ${endDate}. Reason: ${reason}`
    );

    res.status(200).json({ message: 'Leave request submitted successfully', leave });
  } catch (error) {
    console.error('Apply Leave Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// "/types"
const getLeaveTypes = async (req, res) => {
  try {
    const leaveTypes = await LeaveType.findAll();
    res.json(leaveTypes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch leave types' });
  }
};


// '/history'
const getLeaveHistory = async (req, res) => {
  try {
    const user = req.user;

    let whereCondition = {};
    if (user.role === 'employee') {
      whereCondition.userId = user.userId;
    }

    const leaveHistory = await LeaveRequest.findAll({
      where: whereCondition,
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email']
        },
        {
          model: LeaveType,
          attributes: ['name']
        },
        {
          model: Approval,
          attributes: ['status', 'managerId'],
          include: [
            {
              model: User,
              as: 'manager',
              attributes: ['id', 'name', 'email']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json(leaveHistory);
  } catch (error) {
    console.error('Error fetching leave history:', error);
    res.status(500).json({ message: 'Failed to fetch leave history' });
  }
};



// '/balance'
const getUserLeaveBalanceDetails = async (req, res) => {
  try {
    const userId = req.user.userId;

    const balances = await UserLeaveBalances.findAll({
      where: { userId },
      include: [
        {
          model: LeaveType,
          attributes: ['name']
        }
      ],
      order: [['year', 'DESC'], ['month', 'DESC']]
    });

    const formatted = balances.map((bal) => ({
      type: bal.LeaveType.name,
      year: bal.year,
      month: bal.month,
      accrued: bal.accrued,
      used: bal.used,
      carriedForward: bal.carriedForward,
      balance: bal.balance,
      totalBalance: bal.totalBalance,
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching leave balances' });
  }
};


// "/balances/all"
const getAllUsersLeaveBalances = async (req, res) => {
  try {
    const balances = await UserLeaveBalances.findAll({
      include: [
        {
          model: LeaveType,
          attributes: ['name'],
        },
        {
          model: User,
          attributes: ['name', 'email'],
        },
      ],
      order: [['year', 'DESC'], ['month', 'DESC']],
    });

    const formatted = balances.map((bal) => ({
      userId:bal.userId,
      userName: bal.User.name,
      userEmail: bal.User.email,
      leaveType: bal.LeaveType.name,
      year: bal.year,
      month: bal.month,
      accrued: bal.accrued,
      used: bal.used,
      carriedForward: bal.carriedForward,
      balance: bal.balance,
      totalBalance: bal.totalBalance,
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching all leave balances' });
  }
};




// '/approved-dates'
const getUserApprovedLeaves = async (req, res) => {
  try {
    const userId = req.user.userId;

    if (!userId) {
      return res.status(400).json({ message: 'User ID missing in token' });
    }

    const approvedLeaves = await LeaveRequest.findAll({
      where: {
        userId,
        status: 'approved' 
      },
      attributes: ['startDate', 'endDate'] 
    });

    const approvedDates = [];

    approvedLeaves.forEach((leave) => {
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);

      for (
        let date = new Date(start);
        date <= end;
        date.setDate(date.getDate() + 1)
      ) {
        approvedDates.push(new Date(date).toISOString().split('T')[0]); 
      }
    });

    return res.status(200).json({ dates: approvedDates });
  } catch (error) {
    console.error('Error fetching approved leaves:', error);
    return res.status(500).json({ message: 'Failed to fetch approved leaves' });
  }
};

module.exports={ getUserApprovedLeaves,
  getAllUsersLeaveBalances,getUserLeaveBalanceDetails,getLeaveHistory,applyLeave,getLeaveTypes};

