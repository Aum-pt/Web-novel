// ===== เลือกปุ่มและ modal =====
const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");

const loginModal = document.getElementById("loginModal");
const registerModal = document.getElementById("registerModal");

// ===== เปิด modal =====
loginBtn.onclick = () => loginModal.style.display = "flex";
registerBtn.onclick = () => registerModal.style.display = "flex";

// ===== ปิด modal =====
function closeModal(id) {
  document.getElementById(id).style.display = "none";
}

// ===== กดนอก popup แล้วปิด =====
window.onclick = function(event) {
  if (event.target.classList.contains("modal")) {
    event.target.style.display = "none";
  }
}

// ===== ฟังก์ชันสมัครสมาชิก =====
function handleRegister() {
  const username = document.getElementById("registerUsername").value;
  const email = document.getElementById("registerEmail").value;
  const password = document.getElementById("registerPassword").value;
  const confirmPassword = document.getElementById("registerConfirm").value;
  const age = document.getElementById("registerAge").value; // ✅ ดึงค่าอายุ

  if (!username || !email || !password || !confirmPassword || !age) {
    return alert("กรุณากรอกข้อมูลให้ครบถ้วน");
  }

  if (password !== confirmPassword) {
    return alert("รหัสผ่านไม่ตรงกัน");
  }

  fetch("/api/shop/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password, age: parseInt(age) })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        alert("สมัครสมาชิกสำเร็จ! โปรดเข้าสู่ระบบ");
        closeModal("registerModal");
        loginModal.style.display = "flex";
      } else {
        alert("สมัครไม่สำเร็จ: " + data.message);
      }
    })
    .catch(err => console.error("Register Error:", err));
}

// ===== ฟังก์ชันเข้าสู่ระบบ =====
function handleLogin() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  if (!email || !password) {
    return alert("กรุณากรอก Email และ Password");
  }

  fetch("/api/shop/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        alert("เข้าสู่ระบบสำเร็จ!");
        localStorage.setItem("user", JSON.stringify(data.user));
        window.location.href = "/home";
      } else {
        alert("เข้าสู่ระบบไม่สำเร็จ: " + data.message);
      }
    })
    .catch(err => console.error("Login Error:", err));
}