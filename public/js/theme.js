// theme.js
function applyTheme(theme) {
  const toggleBtn = document.getElementById("darkmode-toggle");
  if (theme === "dark") {
    document.body.classList.add("dark");
    if (toggleBtn) toggleBtn.innerHTML = '<i class="fa-regular fa-sun"></i>';
  } else {
    document.body.classList.remove("dark");
    if (toggleBtn) toggleBtn.innerHTML = '<i class="fa-regular fa-moon"></i>';
  }
}
const savedTheme = localStorage.getItem("theme") || "light";
applyTheme(savedTheme);
document.addEventListener("click", function (e) {
  if (e.target.closest("#darkmode-toggle")) {
    const currentTheme = document.body.classList.contains("dark") ? "dark" : "light";
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", newTheme);
    applyTheme(newTheme);
  }
});
