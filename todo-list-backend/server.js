const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  console.log(req.method, req.url, "auth=", req.headers.authorization);
  next();
});

const users = [
  {
    userId: 1,
    username: "joe",
    name: "Joe User",
    password: "1234",
  },
  {
    userId: 2,
    username: "art",
    name: "Art User",
    password: "1234",
  },
  {
    userId: 3,
    username: "toy",
    name: "Toy User",
    password: "1234",
  },
];

let nextUserId = 4;

const rooms = [
  {
    roomId: 1,
    roomName: "Demo Room(Joe)",
    createdByUserId: 1,
    createdAt: new Date().toISOString(),
  },
];

const roomMembers = [
  { roomId: 1, userId: 1, access: "LEAD", joinedAt: new Date().toISOString() },
  { roomId: 1, userId: 2, access: "CO_LEAD", joinedAt: new Date().toISOString() },
  { roomId: 1, userId: 3, access: "VIEW", joinedAt: new Date().toISOString() },
];

let nextRoomId = 2;

const tasks = [
  {
    taskId: 1,
    roomId: 1,
    taskName: "Setup backend API",
    status: "PENDING",
    createdByUserId: 1,
    assignedToUserId: 2,
    createdAt: new Date().toISOString(),
    dueDate: null,
    updatedAt: new Date().toISOString(),
  },
  {
    taskId: 2,
    roomId: 1,
    taskName: "Connect React to API",
    status: "IN_PROGRESS",
    createdByUserId: 2,
    assignedToUserId: 1,
    createdAt: new Date().toISOString(),
    dueDate: null,
    updatedAt: new Date().toISOString(),
  },
  {
    taskId: 3,
    roomId: 1,
    taskName: "Fix UI + error states",
    status: "COMPLETE",
    createdByUserId: 1,
    assignedToUserId: null,
    createdAt: new Date().toISOString(),
    dueDate: null,
    updatedAt: new Date().toISOString(),
  },
];

let nextTaskId = 4;


const sessions = new Map();

function createToken() {
    return crypto.randomBytes(24).toString("hex");
}

function nowISO() {
    return new Date().toISOString();
}

function toAccess(access) {
    const ok = ["LEAD", "CO_LEAD", "VIEW"];
    return ok.includes(access) ? access : null;
}

function toStatus(status) {
    const ok = ["PENDING", "IN_PROGRESS", "COMPLETE"];
    return ok.includes(status) ? status : null;
}

function requireAuth(req, res, next) {
    const header = req.headers.authorization || "";
    const [type, token] = header.split(" ");

    //console.log("AUTH HEADER:", req.headers.authorization);

    if (type !== "Bearer" || !token) {
        
        return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }

    const userId = sessions.get(token);
    if (!userId) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }

    const user = users.find((u) => u.userId === userId);
    if (!user) {
        return res.status(401).json({ error: "User not found" })
    }

    req.user = user;
    req.token = token;
    next();
}

function getMember(roomId, userId) {
    return roomMembers.find((m) => m.roomId === roomId && m.userId === userId);
}

function requireRoomMember(req, res, next) {
    const roomId = Number(req.params.roomId);
    if (!Number.isFinite(roomId)) {
        return res.status(400).json({ error: "Invalid roomId" });
    }

    const room = rooms.find((r) => r.roomId === roomId)
    if (!room) {
        return res.status(404).json({ error: "Room not found" });
    }

    const member = getMember(roomId, req.user.userId);
    if (!member) {
        return res.status(403).json({ error: "Access Denied" })
    }

    req.room = room;
    req.member = member;
    next();
}

function requireTaskWrite(req, res, next) {
    const access = req.member.access;
    //console.log("Access: " + req.member.access)
    if (access === "LEAD" || access === "CO_LEAD") {
       return next();
    }
    return res.status(403).json({ error: "Insufficient permission (requires LEAD or CO_LEAD)" });
}

app.get("/", (req, res) => {
    res.json({ ok: true, message: "Todo Rooms API is now runnning" });
});

//register
app.post("/auth/register", (req, res) => {
    try {
        const { username, name, password } = req.body || {};
        if (!username || !name || !password) {
            return res.status(400).json({ error: "username, name, password are required" });
        }

        const exists = users.some((u) => u.username === username);
        if (exists) {
            return res.status(409).json({ error: "username already exists" });
        }

        const user = {
            userId: nextUserId++,
            username: String(username),
            name: String(name),
            password: String(password),
        };
        users.push(user);

        return res.status(201).json({
            message: "Registered",
            user: { userId: user.userId, username: user.username, name: user.name }
        });

    } catch (err) {
        return res.status(500).json({ error: "Server error", detail: String(err?.message || err) });
    }
})

//login
app.post("/auth/login", (req, res) => {
    try {
        const { username, password } = req.body || {};
        if (!username || !password) {
            return res.status(400).json({ error: "username and password are required" });
        }

        const user = users.find((u) => u.username === username);
        if (!user || user.password !== password) {
            return res.status(401).json({ error: "Invalid username or password" });
        }

        const token = createToken();
        sessions.set(token, user.userId);

        return res.status(200).json({
            message: "Logged in",
            token,
            user: { userId: user.userId, username: user.username, name: user.name }
        });

    } catch (err) {
        return res.status(500).json({ error: "Server error", detail: String(err?.message || err) });
    }
})

//logout
app.post("/auth/logout", requireAuth, (req, res) => {
    try {
        sessions.delete(req.token);
        return res.status(200).json({
            message: "Logged out"
        });
    } catch (err) {
        return res.status(500).json({ error: "Server error", detail: String(err?.message || err) });
    }
})


//get room
app.get("/rooms", requireAuth, (req, res) => {
  try {
    const members = Array.isArray(roomMembers) ? roomMembers : [];
    const roomList = Array.isArray(rooms) ? rooms : [];

    const myRoomIds = members
      .filter((m) => m.userId === req.user.userId)
      .map((m) => m.roomId);

    const myRooms = roomList
      .filter((r) => myRoomIds.includes(r.roomId))
      .map((r) => {
        const me = members.find((m) => m.roomId === r.roomId && m.userId === req.user.userId);
        return { ...r, myAccess: me?.access || "VIEW" };
      });

    return res.status(200).json({ rooms: myRooms });
  } catch (err) {
    console.error("GET /rooms error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

//create room
app.post("/rooms", requireAuth, (req, res) => {
    try {
        const { roomName } = req.body || {};
        if (!roomName) {
            return res.status(400).json({ error: "roomName is required" });
        }

        const room = {
            roomId: nextRoomId++,
            roomName: String(roomName),
            createdByUserId: req.user.userId,
            createdAt: nowISO()
        };
        rooms.push(room);

        roomMembers.push({
            roomId: room.roomId,
            userId: req.user.userId,
            access: "LEAD",
            joinedAt: nowISO()
        });

        return res.status(201).json({ message: "Room created", room });

    } catch (err) {
        return res.status(500).json({ error: "Server error", detail: String(err?.message || err) });
    }
})

//add member to the room
app.post("/rooms/:roomId/members", requireAuth, requireRoomMember, (req, res) => {
    try {
        if (req.member.access !== "LEAD") {
            return res.status(403).json({ error: "Only LEAD can add members" });
        }

        const { username, access } = req.body || {};
        if (!username || !access) {
            return res.status(400).json({ error: "username and access are required" });
        }

        const accessValue = toAccess(String(access));
        if (!accessValue) {
            return res.status(400).json({ error: "Invalid access. Use LEAD, CO_LEAD, VIEW" });
        }

        const user = users.find((u) => u.username === username);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const exists = getMember(req.room.roomId, user.userId);
        if (exists) {
            return res.status(409).json({ error: "User is already a member of this room" });
        }

        roomMembers.push({
            roomId: req.room.roomId,
            userId: user.userId,
            access: accessValue,
            joinedAt: nowISO(),
        });

        return res.status(201).json({
            message: "Member added",
            roomId: req.room.roomId,
            userId: user.userId, access: accessValue
        });

    } catch (err) {
        return res.status(500).json({ error: "Server error", detail: String(err?.message || err) });
    }
})

//get all task
app.get("/rooms/:roomId/tasks", requireAuth, requireRoomMember, (req, res) => {
    try {
        const roomId = req.room.roomId;
        const list = tasks.filter((t) => t.roomId === roomId);
        return res.status(200).json({ tasks: list });
    } catch (err) {
        return res.status(500).json({ error: "Server error", detail: String(err?.message || err) });
    }
})

//create task
app.post("/rooms/:roomId/tasks", requireAuth, requireRoomMember, requireTaskWrite, (req, res) => {
    try {
        const { taskName, dueDate, assignedToUserId } = req.body || {};
        if (!taskName) {
            return res.status(400).json({ error: "Task name is required" });
        }

        let assigned = null;
        if (assignedToUserId !== undefined && assignedToUserId !== null) {
            const uid = Number(assignedToUserId);
            if (!Number.isFinite(uid)) {
                return res.status(400).json({ error: "assignedToUserId must be a number" });
            }
            const mem = getMember(req.room.roomId, uid);
            if (!mem) {
                return res.status(400).json({ error: "This user must be a member of this room" });
            }
            assigned = uid;
        }

        const task = {
            taskId: nextTaskId++,
            roomId: req.room.roomId,
            taskName: String(taskName),
            status: "PENDING",
            createdByUserId: req.user.userId,
            assignedToUserId: assigned,
            createdAt: nowISO(),
            dueDate: dueDate ? new Date(dueDate).toISOString() : null,
            updatedAt: nowISO(),
        };

        tasks.push(task);
        return res.status(201).json({ message: "Task created", task });

    } catch (err) {
        return res.status(500).json({ error: "Server error", detail: String(err?.message || err) });
    }
})

//update task
app.put("/rooms/:roomId/tasks/:taskId", requireAuth, requireRoomMember, requireTaskWrite, (req, res) => {
    try {
        const roomId = req.room.roomId;
        const taskId = Number(req.params.taskId);
        if (!Number.isFinite(taskId)) {
            return res.status(400).json({ error: "Invalid taskId" });
        }

        const task = tasks.find((t) => t.roomId === roomId && t.taskId === taskId);
        if (!task) {
            return res.status(404).json({ error: "Task not found" });
        }

        const { taskName, dueDate, assignedToUserId, status } = req.body || {};
        if (taskName !== undefined) {
            task.taskName = String(taskName);
        }
        if (dueDate !== undefined) {
            task.dueDate = dueDate ? new Date(dueDate).toISOString() : null;
        }
        if (assignedToUserId !== undefined) {
            if (assignedToUserId === null) {
                task.assignedToUserId = null;
            } else {
                const uid = Number(assignedToUserId);
                if (!Number.isFinite(uid)) {
                    return res.status(400).json({ error: "assignedToUserId must be a number" });
                }
                const mem = getMember(roomId, uid);
                if (!mem) {
                    return res.status(400).json({ error: "This user must be a member of this room" });
                }
                task.assignedToUserId = uid;
            }
        }
        if (status !== undefined) {
            const st = toStatus(String(status));
            if (!st) {
                return res.status(400).json({ error: "Invalid status." });
            }
            task.status = st;
        }
        task.updatedAt = nowISO();
        return res.status(200).json({ message: "Task updated", task });

    } catch (err) {
        return res.status(500).json({ error: "Server error", detail: String(err?.message || err) });
    }
})

//delete task
app.delete("/rooms/:roomId/tasks/:taskId", requireAuth, requireRoomMember, requireTaskWrite, (req, res) => {
    try {
        const roomId = req.room.roomId;
        const taskId = Number(req.params.taskId);
        if (!Number.isFinite(taskId)) {
            return res.status(400).json({ error: "Invalid taskId" });
        }

        const idx = tasks.findIndex((t) => t.roomId === roomId && t.taskId === taskId)
        if(idx === -1){
            return res.status(404).json({ error: "Task not found" });
        }
        tasks.splice(idx, 1)
        return res.status(200).json({ message: "Task deleted" });

    } catch (err) {
        return res.status(500).json({ error: "Server error", detail: String(err?.message || err) });
    }
})

//show member in room
app.get("/rooms/:roomId/members", requireAuth, requireRoomMember, (req, res) => {
  try {
    const roomId = req.room.roomId;

    const members = roomMembers
      .filter((m) => m.roomId === roomId)
      .map((m) => {
        const u = users.find((x) => x.userId === m.userId);
        return {
          userId: m.userId,
          username: u ? u.username : null,
          name: u ? u.name : null,
          access: m.access,
          joinedAt: m.joinedAt,
        };
      });

    return res.status(200).json({
      myAccess: req.member.access,
      members,
    });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});


const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`)
})

