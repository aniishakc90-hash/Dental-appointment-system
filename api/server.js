const express = require('express');
const cors = require('cors');
const appointmentsRoutes = require('./routes/appointments');
require('./database');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Dental Appointment API is running');
});

app.use('/appointments', appointmentsRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});