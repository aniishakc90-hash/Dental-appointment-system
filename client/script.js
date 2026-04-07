const API_URL = "http://localhost:3000/appointments";

let allAppointments = [];
let deleteId = null;
let toastTimer = null;

function getFullName(appt) {
  const first = appt.first_name || "";
  const last = appt.last_name || "";
  return `${first} ${last}`.trim();
}

function splitName(fullName) {
  const cleanName = String(fullName).trim().replace(/\s+/g, " ");
  const parts = cleanName.split(" ");
  return {
    first_name: parts[0] || "",
    last_name: parts.slice(1).join(" ") || ""
  };
}

function normalizeText(value) {
  return String(value || "").toLowerCase().trim();
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message, redirectPage = null, duration = 3000) {
  const toast = document.getElementById("successToast");
  const toastMessage = document.getElementById("toastMessage");

  if (!toast || !toastMessage) return;

  toastMessage.textContent = message;
  toast.classList.remove("hidden");

  if (toastTimer) clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
    if (redirectPage) {
      window.location.href = redirectPage;
    }
  }, duration);
}

function openDeleteModal(id) {
  deleteId = id;
  const modal = document.getElementById("deleteModal");
  if (modal) modal.classList.remove("hidden");
}

function closeDeleteModal() {
  deleteId = null;
  const modal = document.getElementById("deleteModal");
  if (modal) modal.classList.add("hidden");
}

function goToEdit(id) {
  window.location.href = `edit.html?id=${id}`;
}

function validateAppointmentForm(name, date, time, treatment) {
  if (!name || !date || !time || !treatment) {
    showToast("Please fill all required fields.");
    return false;
  }

  if (name.trim().length < 2) {
    showToast("Please enter a valid patient name.");
    return false;
  }

  return true;
}

async function safeFetch(url, options = {}) {
  const response = await fetch(url, options);

  if (!response.ok) {
    let errorMessage = `Request failed: ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData?.message) errorMessage = errorData.message;
      if (errorData?.error) errorMessage = errorData.error;
    } catch {}
    throw new Error(errorMessage);
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return null;
}

function renderAppointments(rows) {
  const table = document.getElementById("appointmentsTable");
  const emptyState = document.getElementById("emptyState");

  if (!table) return;

  table.innerHTML = "";

  if (!rows.length) {
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }

  if (emptyState) emptyState.classList.add("hidden");

  rows.forEach((appt) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${escapeHtml(getFullName(appt))}</td>
      <td>${escapeHtml(appt.date || "")}</td>
      <td>${escapeHtml(appt.time || "")}</td>
      <td>${escapeHtml(appt.treatment || "")}</td>
      <td>
        <div class="action-buttons">
          <button class="edit-btn" onclick="goToEdit(${appt.id})">Edit</button>
          <button class="delete-btn" onclick="openDeleteModal(${appt.id})">Delete</button>
        </div>
      </td>
    `;

    table.appendChild(row);
  });
}

async function loadAppointments() {
  const table = document.getElementById("appointmentsTable");
  if (!table) return;

  table.innerHTML = `<tr><td colspan="5" class="loading-cell">Loading appointments...</td></tr>`;

  try {
    const data = await safeFetch(API_URL);
    allAppointments = Array.isArray(data) ? data : [];
    renderAppointments(allAppointments);
  } catch (error) {
    table.innerHTML = `<tr><td colspan="5" class="error-cell">${escapeHtml(error.message)}</td></tr>`;
  }
}

async function loadSingleAppointment() {
  const editForm = document.getElementById("editForm");
  if (!editForm) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    showToast("Appointment ID missing.", "appointments.html", 2000);
    return;
  }

  try {
    const appt = await safeFetch(`${API_URL}/${id}`);

    document.getElementById("editName").value = getFullName(appt);
    document.getElementById("editDate").value = appt.date || "";
    document.getElementById("editTime").value = appt.time || "";
    document.getElementById("editTreatment").value = appt.treatment || "";

    editForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const fullName = document.getElementById("editName").value.trim();
      const date = document.getElementById("editDate").value.trim();
      const time = document.getElementById("editTime").value.trim();
      const treatment = document.getElementById("editTreatment").value.trim();

      if (!validateAppointmentForm(fullName, date, time, treatment)) return;

      const { first_name, last_name } = splitName(fullName);

      const updatedData = {
        first_name,
        last_name,
        date,
        time,
        treatment
      };

      try {
        await safeFetch(`${API_URL}/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(updatedData)
        });

        showToast("Appointment updated successfully!", "appointments.html", 3000);
      } catch (error) {
        showToast(error.message);
      }
    }, { once: true });
  } catch (error) {
    showToast(error.message, "appointments.html", 2500);
  }
}

async function loadAdminStats() {
  const totalAppointments = document.getElementById("totalAppointments");
  const todayAppointments = document.getElementById("todayAppointments");
  const totalPatients = document.getElementById("totalPatients");
  const recentTable = document.getElementById("adminRecentAppointments");

  if (!totalAppointments || !todayAppointments || !totalPatients || !recentTable) return;

  recentTable.innerHTML = `<tr><td colspan="4" class="loading-cell">Loading recent appointments...</td></tr>`;

  try {
    const data = await safeFetch(API_URL);
    const appointments = Array.isArray(data) ? data : [];

    totalAppointments.textContent = appointments.length;

    const today = new Date().toISOString().split("T")[0];
    const todayCount = appointments.filter(
      (appt) => normalizeText(appt.date) === normalizeText(today)
    ).length;
    todayAppointments.textContent = todayCount;

    const patientSet = new Set(
      appointments.map((appt) => getFullName(appt)).filter(Boolean)
    );
    totalPatients.textContent = patientSet.size;

    recentTable.innerHTML = "";

    if (!appointments.length) {
      recentTable.innerHTML = `<tr><td colspan="4" class="loading-cell">No recent appointments found.</td></tr>`;
      return;
    }

    const recentAppointments = [...appointments].slice(-5).reverse();

    recentAppointments.forEach((appt) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${escapeHtml(getFullName(appt))}</td>
        <td>${escapeHtml(appt.date || "")}</td>
        <td>${escapeHtml(appt.time || "")}</td>
        <td>${escapeHtml(appt.treatment || "")}</td>
      `;
      recentTable.appendChild(row);
    });
  } catch (error) {
    recentTable.innerHTML = `<tr><td colspan="4" class="error-cell">${escapeHtml(error.message)}</td></tr>`;
  }
}

const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
if (confirmDeleteBtn) {
  confirmDeleteBtn.addEventListener("click", async () => {
    if (!deleteId) return;

    try {
      await safeFetch(`${API_URL}/${deleteId}`, {
        method: "DELETE"
      });

      closeDeleteModal();
      showToast("Appointment deleted successfully!", null, 3000);
      await loadAppointments();
    } catch (error) {
      closeDeleteModal();
      showToast(error.message);
    }
  });
}

const addForm = document.getElementById("addForm");
if (addForm) {
  addForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fullName = document.getElementById("name").value.trim();
    const date = document.getElementById("date").value.trim();
    const time = document.getElementById("time").value.trim();
    const treatment = document.getElementById("treatment").value.trim();

    if (!validateAppointmentForm(fullName, date, time, treatment)) return;

    const { first_name, last_name } = splitName(fullName);

    const data = {
      first_name,
      last_name,
      date,
      time,
      treatment
    };

    try {
      await safeFetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });

      showToast("Appointment added successfully!", "appointments.html", 3000);
    } catch (error) {
      showToast(error.message);
    }
  });
}