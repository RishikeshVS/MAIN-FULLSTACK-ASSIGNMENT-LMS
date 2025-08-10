const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { authenticate , authorize } = require('../middleware/authMiddleware');

router.get('/types', authenticate, leaveController.getLeaveTypes);

router.post('/apply', authenticate, leaveController.applyLeave);

router.get('/history', authenticate, leaveController.getLeaveHistory);

router.get('/balance', authenticate, leaveController.getUserLeaveBalanceDetails);

router.get('/balances/all', authenticate, authorize(['manager']), leaveController.getAllUsersLeaveBalances);

router.get('/approved-dates', authenticate, leaveController.getUserApprovedLeaves);


module.exports = router;
