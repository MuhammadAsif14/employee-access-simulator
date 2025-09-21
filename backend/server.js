const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// Room Rules
const rooms = {
  ServerRoom: { minAccess: 2, open: "09:00", close: "11:00", cooldown: 15 },
  Vault: { minAccess: 3, open: "09:00", close: "10:00", cooldown: 30 },
  "R&D Lab": { minAccess: 1, open: "08:00", close: "12:00", cooldown: 10 },
};

// Convert "HH:MM" to minutes
function timeToMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

// Track last access
const lastAccess = {};

app.post("/simulate", (req, res) => {
  const employees = req.body;
  const results = employees.map((emp) => {
    const room = rooms[emp.room];
    const reqTime = timeToMinutes(emp.request_time);
    let reason = "";
    let status = "Denied";

    if (!room) {
      reason = "Room not found";
    } else if (emp.access_level < room.minAccess) {
      reason = "Denied: Below required level";
    } else if (reqTime < timeToMinutes(room.open) || reqTime > timeToMinutes(room.close)) {
      reason = "Denied: Outside room hours";
    } else {
      const key = `${emp.id}-${emp.room}`;
      if (lastAccess[key] && reqTime - lastAccess[key] < room.cooldown) {
        reason = `Denied: Cooldown (${room.cooldown} mins)`;
      } else {
        status = "Granted";
        reason = `Access granted to ${emp.room}`;
        lastAccess[key] = reqTime;
      }
    }

    return { ...emp, status, reason };
  });

  res.json(results);
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
