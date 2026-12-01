``
<template>
  <div>
    <div
      class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2"
    >
      <div class="input-group" style="max-width: 320px">
        <span class="input-group-text bg-white border-end-0">
          <i class="bi bi-search text-muted"></i>
        </span>
        <input
          v-model="search"
          type="text"
          class="form-control border-start-0"
          placeholder="Cari nama / NIM / email..."
        />
      </div>
      <button
        class="btn btn-primary rounded-pill fw-semibold"
        @click="openCreate"
      >
        <i class="bi bi-plus-lg me-1"></i> Tambah User
      </button>
    </div>

    <div class="card border-0 shadow-sm" style="border-radius: 16px">
      <div class="table-responsive">
        <table class="table align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>NIM</th>
              <th>Nama</th>
              <th>Email</th>
              <th>Divisi</th>
              <th>Sub Divisi</th>
              <th>Angkatan</th>
              <th>Status</th>
              <th class="text-end">Aksi</th>
            </tr>
          </thead>
          <tbody v-if="loading">
            <tr>
              <td colspan="8" class="text-center py-5 text-muted">
                <div
                  class="spinner-border spinner-border-sm text-primary me-2"
                ></div>
                Memuat data user...
              </td>
            </tr>
          </tbody>
          <tbody v-else-if="filteredUsers.length === 0">
            <tr>
              <td colspan="8" class="text-center py-5 text-muted">
                Belum ada data user.
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr v-for="u in filteredUsers" :key="u.id">
              <td class="fw-semibold">{{ u.nim }}</td>
              <td>{{ u.name }}</td>
              <td class="text-muted small">{{ u.email }}</td>
              <td>{{ divisionName(u.division) }}</td>
              <td>{{ u.sub_divisi || "-" }}</td>
              <td>{{ u.angkatan || "-" }}</td>
              <td>
                <span
                  class="badge rounded-pill"
                  :class="
                    u.status === 'aktif'
                      ? 'text-bg-success'
                      : 'text-bg-secondary'
                  "
                >
                  {{ u.status === "aktif" ? "Aktif" : "Nonaktif" }}
                </span>
              </td>
              <td class="text-end">
                <button
                  class="btn btn-sm btn-outline-primary rounded-pill me-1"
                  @click="openEdit(u)"
                >
                  <i class="bi bi-pencil"></i>
                </button>
                <button
                  class="btn btn-sm btn-outline-danger rounded-pill"
                  @click="confirmDelete(u)"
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
      Catatan: field <strong>Jabatan</strong> di form masih berupa input ID
      manual karena belum ada API master data jabatan (mis.
      <code>getJabatan()</code>). Ganti jadi dropdown begitu API-nya tersedia.
    </p>

    <UserFormModal
      v-if="showModal"
      :user="editingUser"
      :divisions="divisions"
      :roles="roles"
      @close="showModal = false"
      @saved="handleSaved"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import UserFormModal from "@/components/admin/UserFormModal.vue";
import { getUsers, deleteUser } from "@/services/api";

const props = defineProps({
  divisions: { type: Array, default: () => [] },
  roles: { type: Array, default: () => [] },
});

const users = ref([]);
const loading = ref(true);
const search = ref("");
const showModal = ref(false);
const editingUser = ref(null);

const filteredUsers = computed(() => {
  if (!search.value.trim()) return users.value;
  const q = search.value.toLowerCase();
  return users.value.filter(
    (u) =>
      (u.name || "").toLowerCase().includes(q) ||
      (u.nim || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q),
  );
});

function divisionName(id) {
  const found = props.divisions.find((d) => d.id === id);
  return found ? found.name : "-";
}

async function loadUsers() {
  loading.value = true;
  try {
    users.value = await getUsers();
  } catch (err) {
    console.warn("Gagal memuat data user:", err);
    users.value = [];
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingUser.value = null;
  showModal.value = true;
}

function openEdit(user) {
  editingUser.value = user;
  showModal.value = true;
}

// Update lokal (tanpa refetch getUsers ulang) setelah create/update sukses.
function handleSaved(savedUser) {
  const idx = users.value.findIndex((u) => u.id === savedUser.id);
  if (idx !== -1) {
    users.value[idx] = savedUser;
  } else {
    users.value.unshift(savedUser);
  }
  showModal.value = false;
}

async function confirmDelete(user) {
  if (!confirm(`Hapus user "${user.name}"?`)) return;
  try {
    console.log("id nya jing");
    console.log(user.id);

    await deleteUser(user.id);
    users.value = users.value.filter((u) => u.id !== user.id);
  } catch (err) {
    console.warn("Gagal menghapus user:", err);
    alert("Gagal menghapus user. Coba lagi.");
  }
}

onMounted(loadUsers);
</script>
