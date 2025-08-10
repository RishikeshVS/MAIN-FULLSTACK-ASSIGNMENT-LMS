const db = require('../models');
const TempUser = db.TempUser;
const User = db.User;
const sendMail = require('../utils/mailer');

const TEMP_PASSWORDS = [
  'leodas18',
  'batman100',
  'viratkohli18',
  'msdhoni7',
  'rohithsharma45',
  'dasandco123',
  'rolex44',
  'gtacjd',
  'walter10',
  'dilli100'
];

const sendTempPassword = async (req, res) => {
  const { name, email } = req.body;
  console.log("sendTempPassword request:", req.body);

  try {
    const existing = await TempUser.findOne({ where: { email } });
    if (existing) {
      console.log("Email already requested");
      return res.status(400).json({ message: 'Email already requested' });
    }

    const randomPassword = TEMP_PASSWORDS[Math.floor(Math.random() * TEMP_PASSWORDS.length)];

    await TempUser.create({ name, email, password: randomPassword });
    console.log("TempUser created:", email);

    await sendMail(
      email,
      'Temp Password for Leave Management System',
      `Hello ${name},\n\nYour temporary password is: ${randomPassword}\n\nUse it to continue registration.\n\n- LMS`
    );

    res.json({ success: true });
  } catch (err) {
    console.error("Error in sendTempPassword:", err);
    res.status(500).json({ message: 'Failed to send temp password' });
  }
};

const verifyTempPassword = async (req, res) => {
  const { email, password } = req.body;
  console.log("Verifying:", email);

  try {
    const user = await TempUser.findOne({ where: { email } });

    if (!user || user.password !== password) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({ success: true, name: user.name });
  } catch (err) {
    console.error("Error in verifyTempPassword:", err);
    res.status(500).json({ message: 'Verification failed' });
  }
};

const finalRegister = async (req, res) => {
  const { name, email, password, role } = req.body;
  console.log("Final registration for:", email);

  try {
    const temp = await TempUser.findOne({ where: { email } });
    if (!temp) {
      return res.status(400).json({ message: 'Invalid email. Not authorized.' });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' });
    }

const bcrypt = require('bcryptjs');
const hashedPassword = await bcrypt.hash(password, 10);

await User.create({ name, email, password: hashedPassword, role: role || 'employee' });
    // await TempUser.destroy({ where: { email } });

    res.json({ success: true });

    await sendMail(
      email,
      'Welcome!! You are Enrolled in LMS',
      `Hii ${name}! Welcome to our LMS, Now, You are a part of our team \n By using our system You can manage ur leave,`
    );

  } catch (err) {
    console.error(" Error in finalRegister:", err);
    res.status(500).json({ message: 'Registration failed' });
  }
};

module.exports = {
  sendTempPassword,
  verifyTempPassword,
  finalRegister
};
