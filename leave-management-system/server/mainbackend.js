const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./models');

const leaveRoutes = require('./routes/leaveRoutes');
const approvalRoutes = require('./routes/approvalRoutes');
const configRoutes=require("./routes/configRoutes");

dotenv.config();

const app = express();

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// login Route
app.use('/api/auth', require('./routes/authRoutes'));

app.use('/api/leaves', leaveRoutes);  

app.use('/api/approvals', approvalRoutes); 

app.use("/api/start",configRoutes)

const PORT = process.env.PORT || 5000;
db.sequelize.sync({}).then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});
