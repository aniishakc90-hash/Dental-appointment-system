const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let appointments = [
  {
    id: 1,
    first_name: "Riya",
    last_name: "Sharma",
    date: "20 May",
    time: "2:00 PM",
    treatment: "Filling"
  },
  {
    id: 2,
    first_name: "Rohit",
    last_name: "Thapa",
    date: "14 May",
    time: "1:00 PM",
    treatment: "Filling"
  },
  {
    id: 3,
    first_name: "Suman",
    last_name: "Lama",
    date: "16 May",
    time: "11:30 AM",
    treatment: "Braces"
  },
  {
    id: 4,
    first_name: "Pooja",
    last_name: "Basnet",
    date: "18 May",
    time: "9:30 AM",
    treatment: "Whitening"
  },
  {
    id: 5,
    first_name: "Aarav",
    last_name: "KC",
    date: "21 May",
    time: "3:00 PM",
    treatment: "Cleaning"
  }
];

let currentId = 6;

app.get("/appointments", (req, res) => {
  res.json(appointments);
});

app.get("/appointments/:id", (req, res) => {
  const id = Number(req.params.id);
  const appointment = appointments.find((item) => item.id === id);

  if (!appointment) {
    return res.status(404).json({ message: "Appointment not found" });
  }

  res.json(appointment);
});

app.post("/appointments", (req, res) => {
  const { first_name, last_name, date, time, treatment } = req.body;

  if (!first_name || !date || !time || !treatment) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const newAppointment = {
    id: currentId++,
    first_name,
    last_name: last_name || "",
    date,
    time,
    treatment
  };

  appointments.push(newAppointment);
  res.status(201).json(newAppointment);
});

app.put("/appointments/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = appointments.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Appointment not found" });
  }

  const old = appointments[index];
  const updated = {
    ...old,
    ...req.body,
    id: old.id
  };

  appointments[index] = updated;
  res.json(updated);
});

app.delete("/appointments/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = appointments.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Appointment not found" });
  }

  appointments.splice(index, 1);
  res.json({ message: "Appointment deleted successfully" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});