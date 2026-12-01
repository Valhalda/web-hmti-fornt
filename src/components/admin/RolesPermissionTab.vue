<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <p class="text-muted small mb-0">
        Assign hak akses (permission) untuk setiap role terhadap menu tertentu.
      </p>
      <button
        class="btn btn-primary rounded-pill fw-semibold"
        @click="openCreate"
        :disabled="roles.length === 0"
      >
        <i class="bi bi-plus-lg me-1"></i> Tambah Permission
      </button>
    </div>

    <p v-if="roles.length === 0" class="text-warning small">
      <i class="bi bi-exclamation-triangle me-1"></i>
      Belum ada data role. Tambahkan role terlebih dahulu di tab "Roles".
    </p>

    <div class="card border-0 shadow-sm" style="border-radius: 16px">
      <div class="table-responsive">
        <table class="table align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>Role</th>
              <th>Management</th>
              <th>Jenis</th>
              <th>Assign Divisi</th>
              <th>Actions</th>
              <th class="text-end">Aksi</th>
            </tr>
          </thead>
          <tbody v-if="loading">
            <tr>
              <td colspan="6" class="text-center py-5 text-muted">
                <div
                  class="spinner-border spinner-border-sm text-primary me-2"
                ></div>
                Memuat data permission...
              </td>
            </tr>
          </tbody>
          <tbody v-else-if="permissions.length === 0">
            <tr>
              <td colspan="6" class="text-center py-5 text-muted">
                Belum ada data permission.
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr v-for="p in permissions" :key="p.id">
              <td class="fw-semibold">{{ roleName(p.role_id) }}</td>
              <td class="text-capitalize">{{ p.management }}</td>
              <td>
                <span
                  class="badge rounded-pill text-bg-light text-dark text-capitalize"
                  >{{ p.jenis }}</span
                >
              </td>
              <td>
                <span v-if="p.jenis === 'costum' && p.permissionable_id">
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
                  @click="openEdit(p)"
                >
                  <i class="bi bi-pencil"></i>
                </button>
                <button
                  class="btn btn-sm btn-outline-danger rounded-pill"
                  @click="confirmDelete(p)"
                >
                  <i class="bi bi-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <p class="text-muted small mt-2">
      <i class="bi bi-info-circle me-1"></i>
      Catatan: function <code>getRolePermissions</code>,
      <code>createRolePermission</code>, <code>updateRolePermission</code>,
      <code>deleteRolePermission</code> <strong>belum ada</strong> di
      <code>services/api.js</code>. Contoh implementasi ada di
      <code>services/api-additions.js</code>, sesuaikan endpoint-nya dengan
      backend. Data Divisi & Roles di tab ini pakai data yang sama dengan tab
      User / Roles (tidak fetch ulang).
    </p>

    <RolePermissionFormModal
      v-if="showModal"
      :permission="editingPermission"
      :roles="roles"
      :divisions="divisions"
      @close="showModal = false"
      @saved="handleSaved"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import RolePermissionFormModal from "@/components/admin/RolePermissionFormModal.vue";
// NOTE: getRolePermissions & deleteRolePermission belum ada di
// services/api.js. Contoh implementasi ada di services/api-additions.js.
import { getRolePermissions, deleteRolePermission } from "@/services/api";

const props = defineProps({
  roles: { type: Array, default: () => [] },
  divisions: { type: Array, default: () => [] },
});

const permissions = ref([]);
const loading = ref(true);
const showModal = ref(false);
const editingPermission = ref(null);

function roleName(id) {
  const found = props.roles.find((r) => r.id === id);
  return found ? found.name : `#${id}`;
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
  loading.value = true;
  try {
    permissions.value = await getRolePermissions();
  } catch (err) {
    console.warn("Gagal memuat data role permission:", err);
    permissions.value = [];
  } finally {
    loading.value = false;
  }

  console.log("permision nya ini ya");
  console.log(permissions.value);
}

function openCreate() {
  editingPermission.value = null;
  showModal.value = true;
}
function openEdit(p) {
  editingPermission.value = p;
  showModal.value = true;
}

function handleSaved(saved) {
  const idx = permissions.value.findIndex((p) => p.id === saved.id);
  if (idx !== -1) permissions.value[idx] = saved;
  else permissions.value.unshift(saved);
  showModal.value = false;
}

async function confirmDelete(p) {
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
