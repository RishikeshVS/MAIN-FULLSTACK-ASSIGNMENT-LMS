const express = require('express');
const router = express.Router();

const configController1=require("../controllers/configContoller");

router.post('/send-temp-password', configController1.sendTempPassword);
router.post('/verify-temp-password', configController1.verifyTempPassword);
router.post('/final-register', configController1.finalRegister);

module.exports = router;
