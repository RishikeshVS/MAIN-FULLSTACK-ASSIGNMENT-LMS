const express = require("express");
const router = express.Router();
const mainmaincontroller = require("../controllers/approvalController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

router.get("/all", authenticate, authorize(["manager"]), mainmaincontroller.getAllApprovals);

router.get("/pending", authenticate, authorize(["manager"]), mainmaincontroller.getPendingLeaves);

router.post("/decide/:id", authenticate, authorize(["manager"]), mainmaincontroller.decideApproval);

module.exports = router;
