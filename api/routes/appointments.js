/**
 * @api {get} /appointments Get all appointments
 * @apiName GetAppointments
 * @apiGroup Appointments
 */

const express = require('express');
const router = express.Router();
const db = require('../database');

// GET all
router.get('/', (req, res) => {
  db.all("SELECT * FROM appointments", [], (err, rows) => {
    res.json(rows);
  });
});

// GET by ID
router.get('/:id', (req, res) => {
  db.get("SELECT * FROM appointments WHERE id = ?", [req.params.id], (err, row) => {
    res.json(row);
  });
});

/**
 * @api {post} /appointments Create appointment
 * @apiName CreateAppointment
 * @apiGroup Appointments
 */

// POST
router.post('/', (req, res) => {
  const { first_name, last_name, date, time, treatment } = req.body;

  db.run(
    "INSERT INTO appointments (first_name, last_name, date, time, treatment) VALUES (?, ?, ?, ?, ?)",
    [first_name, last_name, date, time, treatment],
    function () {
      res.json({ id: this.lastID });
    }
  );
});

/**
 * @api {put} /appointments/:id Update appointment
 * @apiName UpdateAppointment
 * @apiGroup Appointments
 * @apiParam {Number} id Appointment ID
 */

// PUT
router.put('/:id', (req, res) => {
  const { first_name, last_name, date, time, treatment } = req.body;

  db.run(
    "UPDATE appointments SET first_name=?, last_name=?, date=?, time=?, treatment=? WHERE id=?",
    [first_name, last_name, date, time, treatment, req.params.id],
    function () {
      res.json({ updated: true });
    }
  );
});

/**
 * @api {delete} /appointments/:id Delete appointment
 * @apiName DeleteAppointment
 * @apiGroup Appointments
 * @apiParam {Number} id Appointment ID
 */

// DELETE
router.delete('/:id', (req, res) => {
  db.run("DELETE FROM appointments WHERE id=?", [req.params.id], function () {
    res.json({ deleted: true });
  });
});

module.exports = router;