import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});
// const user = JSON.parse(localStorage.getItem("sipma_user") || "[]");
const user = JSON.parse(localStorage.getItem("sipma_user") || "[]");
console.log("nyokot ti permision di index");
console.log(user);

/* ── Interceptor: attach token ────────────────────────────────────────── */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sipma_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/* ── Interceptor: handle 401 ──────────────────────────────────────────── */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("sipma_token");
      localStorage.removeItem("sipma_user");
      localStorage.removeItem("permissions");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

/* ============================ Auth ============================ */

export async function loginUser(credentials) {
  const { data } = await api.post("/login", credentials);
  return data;
}

export async function registerUser(payload) {
  const { data } = await api.post("/register", payload);
  return data;
}

export async function logoutUser() {
  const { data } = await api.post("/logout");
  return data;
}

export async function getMe() {
  const { data } = await api.get("/me");
  return data;
}

export async function refreshToken() {
  const { data } = await api.post("/refresh");
  return data;
}

/* ============================ Dashboard ============================ */

export async function getDashboardStats() {
  const { data } = await api.get("/dashboard/stats");
  return data;
}

export async function get_timetable(params = {}) {
  const user = JSON.parse(localStorage.getItem("sipma_user") || "null");

  const { data } = await api.get("/add_timetable_index", {
    params: {
      ...params,
      id_user: user?.id ?? null,
    },
  });

  return data;
}

/* ============================ Events ============================ */

export async function getEvents() {
  const { data } = await api.get("/events");
  return Array.isArray(data) ? data : data.data || [];
}

export async function getEventById(id) {
  const { data } = await api.get(`/events/${id}`);
  return data;
}

export async function createEvent(payload) {
  const { data } = await api.post("/events", payload);
  return data;
}

export async function updateEvent(id, payload) {
  const { data } = await api.put(`/events/${id}`, payload);
  return data;
}

export async function deleteEvent(id) {
  const { data } = await api.delete(`/events/${id}`);
  return data;
}

export async function updateEventStatus(id, status) {
  const { data } = await api.patch(`/events/${id}/status`, { status });
  return data;
}

export async function checkEventConflict(payload) {
  const { data } = await api.post("/events/check-conflict", payload);
  return data;
}

/* ============================ Divisions ============================ */

export async function getDivisions(params = {}) {
  const user = JSON.parse(localStorage.getItem("sipma_user") || "null");

  console.log("USER TERBARU DI getDivisions:", user);
  console.log("ID USER:", user?.id);

  const { data } = await api.get("/divisions", {
    params: {
      ...params,
      id_user: user?.id ?? null,
    },
  });

  return Array.isArray(data) ? data : data.data || [];
}

export async function getDivisionById(id) {
  const { data } = await api.get(`/divisions/${id}`);
  return data;
}

export async function my_division() {
  const { data } = await api.get("/my_division");
  return data;
}
export async function createDivision(payload) {
  const { data } = await api.post("/divisions", payload);
  return data;
}

export async function updateDivision(id, payload) {
  const { data } = await api.put(`/divisions/${id}`, payload);
  return data;
}

export async function deleteDivision(id) {
  const { data } = await api.delete(`/divisions/${id}`);
  return data;
}

export async function addWorkProgram(divisionId, payload) {
  const { data } = await api.post(
    `/divisions/${divisionId}/work-programs`,
    payload,
  );
  return data;
}

export async function updateWorkProgram(id, payload) {
  const { data } = await api.put(`/work-programs/${id}`, payload);
  return data;
}
export async function add_timetable(payload) {
  const { data } = await api.post(`/add_timetable`, payload);
  return data;
}

export async function update_timetable(id, payload) {
  const { data } = await api.post(`/update_timetable/${id}`, payload);
  return data;
}
export async function delete_timetable(id) {
  const { data } = await api.post(`/delete_timetable/${id}`);
  return data;
}
export async function deleteWorkProgram(id) {
  const { data } = await api.delete(`/work-programs/${id}`);
  return data;
}
export async function addTimetableDocument(timetableId, payload) {
  const { data } = await api.post(
    `/add_documents_to_timeables/${timetableId}`,
    payload,
  );
  return data;
}
export async function updateTimetableDocument(documentId, payload) {
  const { data } = await api.post(
    `/update_documents_to_timeables/${documentId}`,
    payload,
  );
  return data;
}
export async function deleteTimetableDocument(documentId) {
  const { data } = await api.post(
    `/delete_documents_to_timeables/${documentId}`,
  );
  return data;
}

export async function addDivisionMember(divisionId, payload) {
  const { data } = await api.post(`/divisions/${divisionId}/members`, payload);
  return data;
}

export async function updateDivisionMember(id, payload) {
  const { data } = await api.put(`/division-members/${id}`, payload);
  return data;
}

export async function deleteDivisionMember(id) {
  const { data } = await api.delete(`/division-members/${id}`);
  return data;
}

export async function addGallery(divisionId, payload) {
  const { data } = await api.post(
    `/divisions/${divisionId}/galleries`,
    payload,
  );
  return data;
}

/* ============================ Work Programs (Public) ============================ */

export async function getWorkPrograms(params = {}) {
  const user = JSON.parse(localStorage.getItem("sipma_user") || "null");

  const { data } = await api.get("/work-programs", {
    params: {
      ...params,
      id_user: user?.id ?? null,
    },
  });
  return Array.isArray(data) ? data : data.data || [];
}

export async function getWorkProgramById(id) {
  const { data } = await api.get(`/work-programs/${id}`);
  return data;
}

export async function getWorkProgramsByDivision(divisionId, params = {}) {
  const { data } = await api.get(`/divisions/${divisionId}/work-programs`, {
    params,
  });
  return Array.isArray(data) ? data : data.data || [];
}

/* ============================ Users (Admin) ============================ */

export async function getUsers() {
  const { data } = await api.get("/users");
  return Array.isArray(data) ? data : data.data || [];
}

export async function getUserById(id) {
  const { data } = await api.get(`/users/${id}`);
  return data;
}

export async function createUser(payload) {
  const { data } = await api.post("/users", payload);
  return data;
}

export async function updateUser(id, payload) {
  const { data } = await api.put(`/users/${id}`, payload);
  return data;
}

export async function deleteUser(id) {
  const { data } = await api.post(`/users/${id}`);
  console.log("id nya di api");
  console.log(id);

  return data;
}

/* ============================ Helpers ============================ */

export function formatTanggal(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTanggalShort(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ------------------------------------------------------------------
// CATATAN PENTING
// Function-function di bawah ini BELUM ADA di services/api.js yang
// sudah kamu kirim. Ini CONTOH implementasi, mengikuti pola penulisan
// yang sama persis (pakai instance `api` yang sudah ada interceptor
// token & auto-redirect saat 401), supaya frontend "siap" begitu
// endpoint backend-nya jadi.
//
// Endpoint URL di bawah ini masih ASUMSI (menebak pola dari endpoint
// yang sudah ada, mis. /divisions, /users) — sesuaikan dengan route
// asli yang nanti dibuat di Laravel.
//
// Cara pakai: copy isi function yang dibutuhkan ke dalam
// src/services/api.js (taruh di bagian bawah, sebelum bagian
// "Helpers"), lalu hapus file ini.
// ------------------------------------------------------------------

/* ============================ Roles ============================ */
// Asumsi endpoint: GET/POST /roles, GET/PUT/DELETE /roles/{id}

export async function getRoles() {
  const { data } = await api.get("/roles");
  return Array.isArray(data) ? data : data.data || [];
}

export async function getRoleById(id) {
  const { data } = await api.get(`/roles/${id}`);
  return data;
}

export async function createRole(payload) {
  // payload: { name: string, is_admin: boolean }
  const { data } = await api.post("/roles", payload);
  return data;
}

export async function updateRole(id, payload) {
  const { data } = await api.put(`/roles/${id}`, payload);
  return data;
}

export async function deleteRole(id) {
  const { data } = await api.delete(`/roles/${id}`);
  return data;
}

/* ============================ Roles Permission ============================ */
// Asumsi endpoint: GET/POST /role-permissions, GET/PUT/DELETE /role-permissions/{id}
// Ganti nama endpoint kalau backend pakai nama lain
// (mis. /roles-permission, /permissions, /role-permission, dll).

export async function getRolePermissions() {
  const { data } = await api.get("/role-permissions");
  return Array.isArray(data) ? data : data.data || [];
}

export async function getRolePermissionsByRole(roleId) {
  const { data } = await api.get(`/roles/${roleId}/permissions`);
  return Array.isArray(data) ? data : data.data || [];
}

export async function createRolePermission(payload) {
  // payload: {
  //   management: "workprograms" | "event",
  //   jenis: "division" | "costum",
  //   role_id: number,
  //   permissionable_type: string|null,  // diisi HANYA kalau jenis === "costum"
  //   permissionable_id: number|null,    // diisi HANYA kalau jenis === "costum"
  //   actions: string,   // "C,R,U,D" -> kolom `actions` di DB varchar(20),
  //                      // dipisah koma. Sesuaikan formatnya kalau backend
  //                      // ternyata mau format lain (mis. JSON array).
  // }
  const { data } = await api.post("/role-permissions", payload);
  return data;
}

export async function updateRolePermission(id, payload) {
  const { data } = await api.put(`/role-permissions/${id}`, payload);
  return data;
}

export async function deleteRolePermission(id) {
  const { data } = await api.delete(`/role-permissions/${id}`);
  return data;
}

/* ============================ Jabatan (Master Data) ============================ */
// CATATAN: tabel `jabatan` belum dijelaskan strukturnya sama sekali —
// di tabel User cuma ada kolom FK `jabatan` (bigint). Begitu ada
// tabel + endpoint-nya, tinggal tambah function seperti pola di atas,
// misalnya:
//
// export async function getJabatan() {
//   const { data } = await api.get("/jabatan");
//   return Array.isArray(data) ? data : data.data || [];
// }
//
// lalu ganti input manual "Jabatan (ID)" di UserFormModal.vue jadi
// <select> seperti divisi.

export default api;
