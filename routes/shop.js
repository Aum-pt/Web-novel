// routes/shop.js
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const router = express.Router();

// เปิด connection ไปที่ database users.db
const db = new sqlite3.Database("./users.db", (err) => {
  if (err) console.error("❌ เปิด database ไม่ได้:", err.message);
  else console.log("✅ เชื่อมต่อ database สำเร็จ");
});

// ==================== สร้างตาราง ====================
// users table
db.run(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  age INTEGER NOT NULL,
  purchased_books TEXT
)`);

// books table (ตัวอย่าง)
db.run(`CREATE TABLE IF NOT EXISTS books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  price REAL NOT NULL
)`);

// ==================== REGISTER ====================
router.post("/register", (req, res) => {
  const { username, email, password, age } = req.body;
  const ageInt = parseInt(age);
  if (!username || !email || !password || isNaN(ageInt) || ageInt <= 0) {
    return res.json({ success: false, message: "กรุณากรอกข้อมูลให้ครบและถูกต้อง" });
  }

  db.get("SELECT * FROM users WHERE email = ?", [email], (err, row) => {
    if (row) return res.json({ success: false, message: "อีเมลนี้ถูกใช้งานแล้ว" });

    db.run(
      "INSERT INTO users (username, email, password, age) VALUES (?, ?, ?, ?)",
      [username, email, password, ageInt],
      function(err) {
        if (err) return res.json({ success: false, message: err.message });
        res.json({ success: true, message: "สมัครสมาชิกสำเร็จ", userId: this.lastID });
      }
    );
  });
});

// ==================== LOGIN ====================
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  db.get("SELECT * FROM users WHERE email = ? AND password = ?", [email, password], (err, row) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    if (!row) return res.status(401).json({ success: false, message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });

    res.json({
      success: true,
      message: "เข้าสู่ระบบสำเร็จ",
      user: { id: row.id, username: row.username, email: row.email, age: row.age }
    });
  });
});

// ==================== ซื้อหนังสือ ====================
router.post("/buy/:bookId", (req, res) => {
  const { userId } = req.body; // ต้องส่ง userId จาก frontend
  const bookId = req.params.bookId;

  if (!userId) return res.status(401).json({ success: false, message: "กรุณาเข้าสู่ระบบก่อน" });

  db.get("SELECT purchased_books FROM users WHERE id = ?", [userId], (err, row) => {
    if (err || !row) return res.status(500).json({ success: false, message: "ไม่พบบัญชีผู้ใช้" });

    let purchased = row.purchased_books ? row.purchased_books.split(",") : [];

    if (purchased.includes(bookId)) {
      return res.json({ success: false, message: "คุณซื้อเล่มนี้แล้ว" });
    }

    purchased.push(bookId);

    db.run(
      "UPDATE users SET purchased_books = ? WHERE id = ?",
      [purchased.join(","), userId],
      function(err2) {
        if (err2) return res.status(500).json({ success: false, message: err2.message });
        res.json({ success: true, message: "ซื้อหนังสือสำเร็จ" });
      }
    );
  });
});

// ==================== ตรวจสอบการอ่าน ====================
router.get("/read/:userId/:bookId", (req, res) => {
  const { userId, bookId } = req.params;

  db.get("SELECT purchased_books FROM users WHERE id = ?", [userId], (err, row) => {
    if (err || !row) return res.status(500).json({ success: false, message: "ไม่พบบัญชีผู้ใช้" });

    let purchased = row.purchased_books ? row.purchased_books.split(",") : [];

    if (purchased.includes(bookId)) {
      res.json({ success: true, message: `อ่านหนังสือเล่ม ${bookId} ได้แล้ว` });
    } else {
      res.status(403).json({ success: false, message: "คุณยังไม่ได้ซื้อหนังสือเล่มนี้" });
    }
  });
});

// ==================== ตรวจสอบอายุผู้ใช้ ====================
router.get("/check-age/:userId", (req, res) => {
  const userId = parseInt(req.params.userId, 10);
  if (isNaN(userId)) {
    return res.status(400).json({ success: false, message: "userId ไม่ถูกต้อง" });
  }

  db.get("SELECT age FROM users WHERE id = ?", [userId], (err, row) => {
    if (err) {
      console.error("DB error on check-age:", err);
      return res.status(500).json({ success: false, message: "เกิดข้อผิดพลาดในเซิร์ฟเวอร์" });
    }
    if (!row) {
      return res.status(404).json({ success: false, message: "ไม่พบบัญชีผู้ใช้" });
    }

    const age = row.age;
    return res.json({ over18: age >= 18, age });
  });
});

// ==================== ดูหนังสือทั้งหมด ====================
router.get("/books", (req, res) => {
  db.all("SELECT * FROM books", [], (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, books: rows });
  });
});

module.exports = router;
