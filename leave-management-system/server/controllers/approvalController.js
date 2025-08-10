const db = require('../models');
const sendEmail = require('../utils/mailer');

const { isWeekend, getWorkingDaysBetween } = require('../utils/leaveUtils'); 

const { LeaveRequest, Approval, User, LeaveType, UserLeaveBalances } = require('../models');


// "/pending"
const getPendingLeaves = async (req, res) => {
  try {
    const pendingLeaves = await LeaveRequest.findAll({
      where: { status: 'pending' },
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email']
        },
        {
          model: LeaveType,
          attributes: ['name']
        },
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json(pendingLeaves);
  } catch (err) {
    console.error("Error fetching pending leaves:", err);
    res.status(500).json({ message: 'Failed to fetch pending leaves', error: err.message });
  }
};



// "/all"
const getAllApprovals = async (req, res) => {
  try {
    const approvals = await Approval.findAll({
      include: [
        { model: User, as: 'employee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'manager', attributes: ['id', 'name', 'email'] },
        { model: LeaveRequest }
      ]
    });

    res.status(200).json(approvals);
  } catch (error) {
    console.error('Error fetching approvals:', error);
    res.status(500).json({ error: 'Failed to fetch approvals' });
  }
};



// "/decide/:id"
const moment = require('moment');

const decideApproval = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reviewerId } = req.body;
    const managerId = req.user.userId;

    // 1. Fetch the leave request
    const leaveRequest = await LeaveRequest.findByPk(id);
    if (!leaveRequest) return res.status(404).json({ error: 'Leave request not found.' });

    // 2. Fetch user
    const user = await User.findByPk(leaveRequest.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    // 3. Update leave request status and reviewer
    leaveRequest.status = status.toLowerCase();
    leaveRequest.reviewerId = reviewerId;
    await leaveRequest.save();

    // 4. Record the approval
    await Approval.create({
      status: status.toLowerCase(),
      decisionDate: new Date(),
      remarks: '',
      employeeId: leaveRequest.userId,
      managerId,
      leaveRequestId: leaveRequest.id
    });

    // 5. Send notification email
    if (user.email) {
      await sendEmail(
        user.email,
        `Leave ${status}`,
        `Your leave from ${leaveRequest.startDate} to ${leaveRequest.endDate} has been ${status.toLowerCase()}.`
      );
    }

    // 6. If approved, update leave balance
    if (status.toLowerCase() === 'approved') {
      const start = moment(leaveRequest.startDate);
      const end = moment(leaveRequest.endDate);
      const userId = leaveRequest.userId;
      const leaveTypeId = leaveRequest.leaveTypeId;

      // Count working days (Mon–Fri only)
      let leaveDays = 0;
      const temp = start.clone();
      while (temp.isSameOrBefore(end, 'day')) {
        const day = temp.day();
        if (day !== 0 && day !== 6) leaveDays++;
        temp.add(1, 'day');
      }

      if (leaveDays <= 0) return res.status(400).json({ error: 'No working days in selected range' });

      const year = start.year();
      const month = start.month() + 1;

      const leaveType = await LeaveType.findByPk(leaveTypeId);
      const annualQuota = leaveType?.annualQuota || 12;
      const monthlyQuota = Math.floor(annualQuota / 12);

      let balanceRecord = await UserLeaveBalances.findOne({
        where: { userId, leaveTypeId, year, month },
      });

      let carriedForward = 0;
      let totalAvailable = monthlyQuota;

      if (!balanceRecord) {
        // Check previous month for carried forward
        const prev = moment(`${year}-${month}-01`).subtract(1, 'month');
        const prevYear = prev.year();
        const prevMonth = prev.month() + 1;

        const prevBalance = await UserLeaveBalances.findOne({
          where: { userId, leaveTypeId, year: prevYear, month: prevMonth },
        });

        carriedForward = prevBalance?.balance || 0;
        totalAvailable += carriedForward;

        if (leaveDays > totalAvailable) {
          return res.status(400).json({ error: 'Insufficient leave balance.' });
        }

        // Create balance record with deduction
        await UserLeaveBalances.create({
          userId,
          leaveTypeId,
          year,
          month,
          accrued: monthlyQuota,
          carriedForward,
          used: leaveDays,
          balance: totalAvailable - leaveDays,
          totalBalance: totalAvailable - leaveDays
        });

      } else {
        // Existing balance record
        totalAvailable = balanceRecord.accrued + balanceRecord.carriedForward;
        const projectedUsed = balanceRecord.used + leaveDays;

        if (projectedUsed > totalAvailable) {
          return res.status(400).json({ error: 'Insufficient leave balance.' });
        }

        // Update values correctly
        balanceRecord.used = projectedUsed;
        balanceRecord.balance = totalAvailable - projectedUsed;
        balanceRecord.totalBalance = totalAvailable - projectedUsed;
        await balanceRecord.save();
      }
    }

    return res.status(200).json({ message: 'Leave approved/rejected and balance updated' });

  } catch (error) {
    console.error('Error in decideApproval:', error);
    return res.status(500).json({ error: 'Something went wrong.' });
  }
};


module.exports = {
  decideApproval,
  getAllApprovals,
  getPendingLeaves
};


