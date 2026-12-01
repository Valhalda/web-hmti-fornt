<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <p class="text-muted small mb-0">
        Daftar role beserta hak akses (permission)-nya. Klik
        <i class="bi bi-chevron-down mx-1"></i>
        pada sebuah role untuk melihat & mengelola permission-nya.
      </p>
      <button
        class="btn btn-primary rounded-pill fw-semibold"
        @click="openCreateRole"
      >
        <i class="bi bi-plus-lg me-1"></i> Tambah Role
      </button>
    </div>

    <div class="card border-0 shadow-sm" style="border-radius: 16px">
      <div class="table-responsive">
        <table class="table align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th style="width: 40px"></th>
              <th>Nama Role</th>
              <th>Tipe</th>
              <th class="text-end">Aksi</th>
            </tr>
          </thead>
          <tbody v-if="localRoles.length === 0">
            <tr>
              <td colspan="4" class="text-center py-5 text-muted">
                Belum ada data role.
              </td>
            </tr>
          </tbody>
          <template v-else v-for="r in localRoles" :key="r.id">
            <tr
              class="role-row"
              :class="{ 'role-row-open': expandedRoleId === r.id }"
              role="button"
              @click="toggleExpand(r.id)"
            >
              <td>
                <i
                  class="bi bi-chevron-right chevron-icon"
                  :class="{ 'chevron-open': expandedRoleId === r.id }"
                ></i>
              </td>
              <td class="fw-semibold">{{ r.name }}</td>
              <td>
                <span
                  class="badge rounded-pill"
                  :class="
                    r.is_admin ? 'text-bg-danger' : 'text-bg-light text-dark'
                  "
                >
                  {{ r.is_admin ? "Admin" : "Non-Admin" }}
                </span>
              </td>
              <td class="text-end" @click.stop>
                <button
                  class="btn btn-sm btn-outline-primary rounded-pill me-1"
                  @click="openEditRole(r)"
                >
                  <i class="bi bi-pencil"></i>
                </button>
                <button
                  class="btn btn-sm btn-outline-danger rounded-pill"
                  @click="confirmDeleteRole(r)"
                >
                  <i class="bi bi-trash"></i>
                </button>
              </td>
            </tr>

            <!-- Slide-down detail: permission milik role ini -->
            <tr class="role-detail-row">
              <td colspan="4" class="p-0 border-0">
                <div
                  class="role-expand-grid"
                  :class="{ 'is-open': expandedRoleId === r.id }"
                >
                  <div class="role-expand-inner">
                    <div class="role-permission-panel p-3">
                      <div
                        class="d-flex justify-content-between align-items-center mb-2"
                      >
                        <p class="text-muted small mb-0">
                          <i class="bi bi-shield-lock me-1"></i>
                          Permission untuk role
                          <strong>{{ r.name }}</strong>
                        </p>
                        <button
                          class="btn btn-sm btn-primary rounded-pill fw-semibold"
                          @click="openCreatePermission(r.id)"
                        >
                          <i class="bi bi-plus-lg me-1"></i> Tambah Permission
                        </button>
                      </div>

                      <div
                        v-if="loadingPermissions"
                        class="text-center py-4 text-muted small"
                      >
                        <div
                          class="spinner-border spinner-border-sm text-primary me-2"
                        ></div>
                        Memuat data permission...
                      </div>

                      <div
                        v-else-if="permissionsForRole(r.id).length === 0"
                        class="text-center py-4 text-muted small"
                      >
                        Belum ada permission untuk role ini.
                      </div>

                      <div v-else class="table-responsive">
                        <table
                          class="table table-sm align-middle mb-0 bg-white"
                        >
                          <thead>
                            <tr>
                              <th>Management</th>
                              <th>Jenis</th>
                              <th>Assign Divisi</th>
                              <th>Actions</th>
                              <th class="text-end">Aksi</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="p in permissionsForRole(r.id)"
                              :key="p.id"
                            >
                              <td class="text-capitalize">
                                {{ p.management }}
                              </td>
                              <td>
                                <span
                                  class="badge rounded-pill text-bg-light text-dark text-capitalize"
                                  >{{ p.jenis }}</span
                                >
                              </td>
                              <td>
                                <span
                                  v-if="
                                    p.jenis === 'costum' && p.permissionable_id
                                  "
                                >
                                  {{ divisionName(p.permissionable_id) }}
                                </span>
                                <span v-else class="text-muted">-</span>
                              </td>
                              <td>
                                <span
                                  v-for="a in actionList(p.actions)"
                                  :key="a"
                                  class="badge rounded-pill text-bg-primary-subtle text-primary-emphasis me-1"
                                  >{{ a }}</span
                                >
                              </td>
                              <td class="text-end">
                                <button
                                  class="btn btn-sm btn-outline-primary rounded-pill me-1"
                                  @click="openEditPermission(p)"
                                >
                                  <i class="bi bi-pencil"></i>
                                </button>
                                <button
                                  class="btn btn-sm btn-outline-danger rounded-pill"
                                  @click="confirmDeletePermission(p)"
                                >
                                  <i class="bi bi-trash"></i>
                                </button>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </template>
        </table>
      </div>
    </div>

    <p class="text-muted small mt-2">
      <i class="bi bi-info-circle me-1"></i>
      Catatan: function <code>getRoles</code>, <code>createRole</code>,
      <code>updateRole</code>, <code>deleteRole</code>,
      <code>getRolePermissions</code>, <code>createRolePermission</code>,
      <code>updateRolePermission</code>, <code>deleteRolePermission</code>
      <strong>belum ada</strong> di <code>services/api.js</code>. Contoh
      implementasinya sudah disiapkan di
      <code>services/api-additions.js</code> — tinggal disesuaikan dengan
      endpoint backend aslinya. Data Divisi di tab ini pakai data yang sama
      dengan tab User (tidak fetch ulang).
    </p>

    <RoleFormModal
      v-if="showRoleModal"
      :role="editingRole"
      @close="showRoleModal = false"
      @saved="handleRoleSaved"
    />

    <RolePermissionFormModal
      v-if="showPermissionModal"
      :permission="editingPermission"
      :roles="roles"
      :divisions="divisions"
      :default-role-id="permissionRoleContext"
      @close="showPermissionModal = false"
      @saved="handlePermissionSaved"
    />
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import RoleFormModal from "@/components/admin/RoleFormModal.vue";
import RolePermissionFormModal from "@/components/admin/RolePermissionFormModal.vue";
import {
  deleteRole,
  getRolePermissions,
  deleteRolePermission,
} from "@/services/api";

const props = defineProps({
  roles: { type: Array, default: () => [] },
  divisions: { type: Array, default: () => [] },
});
const emit = defineEmits(["roles-updated"]);

// ---------- Roles (data sudah di-load sekali di parent) ----------
const localRoles = ref([...props.roles]);
const showRoleModal = ref(false);
const editingRole = ref(null);

watch(
  () => props.roles,
  (val) => (localRoles.value = [...val]),
);

function openCreateRole() {
  editingRole.value = null;
  showRoleModal.value = true;
}
function openEditRole(role) {
  editingRole.value = role;
  showRoleModal.value = true;
}

function handleRoleSaved(savedRole) {
  const idx = localRoles.value.findIndex((r) => r.id === savedRole.id);
  if (idx !== -1) localRoles.value[idx] = savedRole;
  else localRoles.value.unshift(savedRole);
  showRoleModal.value = false;
  emit("roles-updated", localRoles.value);
}

async function confirmDeleteRole(role) {
  if (
    !confirm(
      `Hapus role "${role.name}"? Semua permission di role ini juga sebaiknya dihapus.`,
    )
  )
    return;
  try {
    await deleteRole(role.id);
    localRoles.value = localRoles.value.filter((r) => r.id !== role.id);
    if (expandedRoleId.value === role.id) expandedRoleId.value = null;
    emit("roles-updated", localRoles.value);
  } catch (err) {
    console.warn("Gagal menghapus role:", err);
    alert("Gagal menghapus role. Coba lagi.");
  }
}

// ---------- Expand / slide-down per role ----------
const expandedRoleId = ref(null);
function toggleExpand(roleId) {
  expandedRoleId.value = expandedRoleId.value === roleId ? null : roleId;
}

// ---------- Permissions (di-load sekali untuk semua role) ----------
const permissions = ref([]);
const loadingPermissions = ref(true);
const showPermissionModal = ref(false);
const editingPermission = ref(null);
const permissionRoleContext = ref(null);

function permissionsForRole(roleId) {
  return permissions.value.filter((p) => p.role_id === roleId);
}
function divisionName(id) {
  const found = props.divisions.find((d) => d.id === id);
  return found ? found.name : `#${id}`;
}
function actionList(actionsStr) {
  if (!actionsStr) return [];
  // Asumsi format tersimpan sebagai string dipisah koma, mis: "C,R,U,D"
  // (kolom `actions` varchar(20) di DB). Sesuaikan kalau formatnya beda.
  return String(actionsStr)
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);
}

async function loadPermissions() {
  loadingPermissions.value = true;
  try {
    permissions.value = await getRolePermissions();
  } catch (err) {
    console.warn("Gagal memuat data role permission:", err);
    permissions.value = [];
  } finally {
    loadingPermissions.value = false;
  }
}

function openCreatePermission(roleId) {
  editingPermission.value = null;
  permissionRoleContext.value = roleId;
  showPermissionModal.value = true;
}
function openEditPermission(p) {
  editingPermission.value = p;
  permissionRoleContext.value = p.role_id;
  showPermissionModal.value = true;
}

function handlePermissionSaved(saved) {
  const idx = permissions.value.findIndex((p) => p.id === saved.id);
  if (idx !== -1) permissions.value[idx] = saved;
  else permissions.value.unshift(saved);
  showPermissionModal.value = false;
  // Pastikan role terkait tetap terbuka supaya user lihat hasilnya
  expandedRoleId.value = saved.role_id;
}

async function confirmDeletePermission(p) {
  if (!confirm("Hapus permission ini?")) return;
  try {
    await deleteRolePermission(p.id);
    permissions.value = permissions.value.filter((x) => x.id !== p.id);
  } catch (err) {
    console.warn("Gagal menghapus permission:", err);
    alert("Gagal menghapus permission. Coba lagi.");
  }
}

onMounted(loadPermissions);
</script>

<style scoped>
.role-row {
  cursor: pointer;
  transition: background-color 0.15s ease;
}
.role-row:hover {
  background-color: rgba(13, 110, 253, 0.04);
}
.role-row-open {
  background-color: rgba(13, 110, 253, 0.06);
}
.chevron-icon {
  transition: transform 0.25s ease;
  color: #6c757d;
}
.chevron-open {
  transform: rotate(90deg);
  color: #0d6efd;
}

/* Slide-down animation menggunakan grid-template-rows trick,
   supaya bisa animasi height:auto tanpa JS. */
.role-detail-row td {
  padding: 0 !important;
}
.role-expand-grid {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.28s ease;
}
.role-expand-grid.is-open {
  grid-template-rows: 1fr;
}
.role-expand-inner {
  overflow: hidden;
}
.role-permission-panel {
  background-color: #f8f9fb;
  border-top: 1px dashed #e2e5eb;
  border-bottom: 1px dashed #e2e5eb;
}
</style>
