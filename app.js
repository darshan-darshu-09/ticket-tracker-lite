/* =========================
   CONFIG
========================= */
const API = "http://localhost:3000/tickets";

let tickets = [];
let editMode = false;


/* =========================
   DOM
========================= */
const form = document.getElementById("ticketForm");
const container = document.getElementById("ticketsContainer");
const loading = document.getElementById("loading");
const errorMsg = document.getElementById("errorMsg");

const idField = document.getElementById("ticketId");
const titleField = document.getElementById("title");
const descField = document.getElementById("description");
const categoryField = document.getElementById("category");
const priorityField = document.getElementById("priority");
const statusField = document.getElementById("status");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

/* NAV buttons */
const showAllBtn = document.getElementById("showAllBtn");
const scrollFormBtn = document.getElementById("scrollFormBtn");

const formSection = document.querySelector(".form-section");
const listSection = document.querySelector(".list-section");


/* =========================
   UTIL
========================= */

function showLoading(show = true) {
  loading.classList.toggle("hidden", !show);
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.remove("hidden");
  setTimeout(() => errorMsg.classList.add("hidden"), 3000);
}

function validate() {
  if (titleField.value.trim().length < 5) return "Title must be 5+ chars";
  if (descField.value.trim().length < 10) return "Description must be 10+ chars";
  if (!categoryField.value) return "Category required";
  return null;
}


/* =========================
   API CALLS
========================= */

async function fetchTickets() {
  showLoading(true);

  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error();

    tickets = await res.json();
    render();

  } catch {
    showError("Failed to load tickets");
  }

  showLoading(false);
}


/* =========================
   RENDER
========================= */

function render() {
  if (window.innerWidth < 600) {
    renderCards();
  } else {
    renderTable();
  }
}


function renderTable() {
  let html = `
  <table>
  <tr>
    <th>ID</th>
    <th>Title</th>
    <th>Category</th>
    <th>Priority</th>
    <th>Status</th>
    <th>CreatedAt</th>
    <th>Actions</th>
  </tr>
  `;

  tickets.forEach(t => {
    html += `
    <tr data-id="${t.id}">
      <td>${t.id}</td>
      <td>${t.title}</td>
      <td>${t.category}</td>
      <td><span class="badge priority-${t.priority}">${t.priority}</span></td>
      <td><span class="badge status-${t.status}">${t.status}</span></td>
      <td>${new Date(t.createdAt).toLocaleString()}</td>
      <td>
        <button data-action="edit">Edit</button>
        <button data-action="delete">Delete</button>
        <button data-action="next">Next Status</button>
      </td>
    </tr>`;
  });

  html += "</table>";
  container.innerHTML = html;
}


function renderCards() {
  container.innerHTML = tickets.map(t => `
    <div class="card" data-id="${t.id}">
      <h4>${t.title}</h4>
      <p>${t.description}</p>
      <p>${t.category} | ${t.priority} | ${t.status}</p>
      <button data-action="edit">Edit</button>
      <button data-action="delete">Delete</button>
      <button data-action="next">Next Status</button>
    </div>
  `).join("");
}


/* =========================
   FORM SUBMIT (CREATE/UPDATE)
========================= */

form.addEventListener("submit", async e => {
  e.preventDefault();

  const err = validate();
  if (err) return showError(err);

  const data = {
    title: titleField.value,
    description: descField.value,
    category: categoryField.value,
    priority: priorityField.value,
    status: statusField.value
  };

  try {
    showLoading(true);

    if (editMode) {
      const original = tickets.find(t => t.id == idField.value);

      await fetch(`${API}/${idField.value}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          id: original.id,
          createdAt: original.createdAt
        })
      });

    } else {
      await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          createdAt: new Date().toISOString()
        })
      });
    }

    resetForm();
    await fetchTickets();

  } catch {
    showError("Save failed");
  }

  showLoading(false);
});


/* =========================
   TABLE ACTIONS (delegation)
========================= */

container.addEventListener("click", async e => {
  const action = e.target.dataset.action;
  if (!action) return;

  const id = e.target.closest("[data-id]").dataset.id;
  const ticket = tickets.find(t => t.id == id);

  try {

    /* EDIT */
    if (action === "edit") {
      editMode = true;

      submitBtn.textContent = "Update";
      cancelBtn.classList.remove("hidden");

      idField.value = ticket.id;
      titleField.value = ticket.title;
      descField.value = ticket.description;
      categoryField.value = ticket.category;
      priorityField.value = ticket.priority;
      statusField.value = ticket.status;

      formSection.scrollIntoView({ behavior: "smooth" });
      titleField.focus();
    }

    /* DELETE */
    if (action === "delete") {
      await fetch(`${API}/${id}`, { method: "DELETE" });
      fetchTickets();
    }

    /* NEXT STATUS */
    if (action === "next") {
      const statuses = ["OPEN", "IN_PROGRESS", "CLOSED"];
      const next = statuses[(statuses.indexOf(ticket.status) + 1) % 3];

      await fetch(`${API}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next })
      });

      fetchTickets();
    }

  } catch {
    showError("Action failed");
  }
});


/* =========================
   NAV BUTTONS (FUNCTIONAL)
========================= */

showAllBtn.addEventListener("click", async () => {
  await fetchTickets();
  listSection.scrollIntoView({ behavior: "smooth" });
});

scrollFormBtn.addEventListener("click", () => {
  resetForm();
  formSection.scrollIntoView({ behavior: "smooth" });
  titleField.focus();
});


/* =========================
   RESET
========================= */

cancelBtn.addEventListener("click", resetForm);

function resetForm() {
  editMode = false;

  form.reset();
  idField.value = "";

  submitBtn.textContent = "Create";
  cancelBtn.classList.add("hidden");
}


/* =========================
   INIT
========================= */

fetchTickets();
window.addEventListener("resize", render);
