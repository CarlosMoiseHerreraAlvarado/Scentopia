
function requireRole(rolesPermitidos = []) {
  try {
  
    const s = typeof getSession === "function"
      ? getSession()
      : JSON.parse(localStorage.getItem("session") || "null");

    const ok = s && rolesPermitidos.includes(s.role);
    if (!ok) {
      sessionStorage.setItem("toastMsg", "Acceso denegado: solo administradores.");
      sessionStorage.setItem("toastType", "danger");
      location.replace("index.html");
    }
  } catch {
    location.replace("index.html");
  }
}
