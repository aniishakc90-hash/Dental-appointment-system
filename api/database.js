const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'dental.db'));

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT,
      last_name TEXT,
      date TEXT,
      time TEXT,
      treatment TEXT
    )
  `);

  db.get("SELECT COUNT(*) as count FROM appointments", (err, row) => {
    if (row.count === 0) {
      const stmt = db.prepare(`
        INSERT INTO appointments (first_name, last_name, date, time, treatment)
        VALUES (?, ?, ?, ?, ?)
      `);

      const data = [
        ['Anisha','Khatri','12 May','10:00 AM','Cleaning'],
        ['Riya','Sharma','20 May','2:00 PM','Checkup'],
        ['Rohit','Thapa','14 May','1:00 PM','Filling'],
        ['Suman','Lama','16 May','11:30 AM','Braces'],
        ['Pooja','Basnet','18 May','9:30 AM','Whitening'],
        ['Aarav','KC','21 May','3:00 PM','Cleaning'],
        ['Sneha','Gurung','22 May','12:00 PM','Checkup'],
        ['Bibek','Karki','23 May','4:00 PM','Extraction'],
        ['Asmita','Bista','24 May','10:30 AM','Filling'],
        ['Nabin','Adhikari','25 May','1:30 PM','Root Canal'],
        ['Roshan','Oli','26 May','2:15 PM','Cleaning'],
        ['Elina','Subedi','27 May','9:45 AM','Checkup'],
        ['Kiran','Shrestha','28 May','11:00 AM','Whitening'],
        ['Mina','Tamang','29 May','3:30 PM','Braces'],
        ['Dipesh','Yadav','30 May','12:45 PM','Extraction'],
        ['Nisha','Koirala','31 May','10:15 AM','Filling'],
        ['Amit','Shah','1 Jun','1:15 PM','Cleaning'],
        ['Rajesh','Joshi','2 Jun','2:45 PM','Checkup'],
        ['Poojan','Basnet','3 Jun','9:00 AM','Whitening'],
        ['Sita','Magar','4 Jun','4:15 PM','Root Canal']
      ];

      data.forEach(item => stmt.run(item));
      stmt.finalize();
    }
  });
});

module.exports = db;