<template>
  <AdminLayout title="Manajemen User & Role">
    <div
      class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3"
    >
      <div>
        <h4 class="mb-1 fw-bold">Manajemen User, Role & Permission</h4>
        <p class="text-muted mb-0 small">
          Kelola akun pengguna, serta daftar role beserta hak akses
          (permission)-nya dalam satu tempat.
        </p>
      </div>
    </div>

    <!-- Tabs -->
    <ul class="nav nav-pills mb-4 gap-2">
      <li class="nav-item" v-for="tab in tabs" :key="tab.key">
        <button
          type="button"
          class="nav-link rounded-pill fw-semibold px-3"
          :class="{ active: activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          <i :class="'bi ' + tab.icon + ' me-1'"></i>{{ tab.label }}
        </button>
      </li>
    </ul>

    <!-- Loading data awal (divisi & roles) -->
    <div v-if="loadingShared" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Memuat data awal...</span>
      </div>
      <p class="mt-2 text-muted small">Memuat data divisi & role...</p>
    </div>

    <template v-else>
      <!-- keep-alive supaya tiap tab tidak fetch ulang data saat pindah tab -->
      <keep-alive>
        <UserManagementTab
          v-if="activeTab === 'users'"
          :divisions="divisions"
          :roles="roles"
        />
        <RolesManagementTab
          v-else-if="activeTab === 'roles'"
          :roles="roles"
          :divisions="divisions"
          @roles-updated="handleRolesUpdated"
        />
      </keep-alive>
    </template>
  </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from "vue";
import AdminLayout from "@/components/admin/AdminLayout.vue";
import UserManagementTab from "@/components/admin/UserManagementTab.vue";
import RolesManagementTab from "@/components/admin/RolesManagementTab.vue";
// NOTE: `getRoles` belum ada di services/api.js kamu.
// Contoh implementasinya ada di services/api-additions.js.
import { getDivisions, getRoles } from "@/services/api";

const tabs = [
  { key: "users", label: "User", icon: "bi-people" },
  { key: "roles", label: "Roles & Permission", icon: "bi-person-badge" },
];

const activeTab = ref("users");
const divisions = ref([]);
const roles = ref([]);
const loadingShared = ref(true);

/**
 * Divisi & Roles sengaja di-load SEKALI di sini (parent), lalu di-share
 * lewat props ke semua tab yang membutuhkan (User, Roles, Roles Permission).
 * Ini supaya tidak ada pemanggilan API berulang saat user pindah-pindah tab.
 */
async function loadSharedData() {
  loadingShared.value = true;
  try {
    const [divRes, roleRes] = await Promise.allSettled([
      getDivisions(),
      getRoles(),
    ]);

    divisions.value =
      divRes.status === "fulfilled" && Array.isArray(divRes.value)
        ? divRes.value
        : [];

    console.log("divisi na ini ya");
    console.log(divisions.value);

    roles.value =
      roleRes.status === "fulfilled" && Array.isArray(roleRes.value)
        ? roleRes.value
        : [];

    if (roleRes.status === "rejected") {
      console.warn(
        "getRoles() gagal/belum tersedia di backend:",
        roleRes.reason,
      );
    }
  } catch (err) {
    console.warn("Gagal memuat data awal (divisi/roles):", err);
  } finally {
    loadingShared.value = false;
  }
}

// Update state roles secara LOKAL (tanpa refetch) tiap ada CRUD di tab
// Roles, supaya dropdown Role di tab Roles Permission langsung ikut update.
function handleRolesUpdated(updatedRoles) {
  roles.value = updatedRoles;
}

onMounted(loadSharedData);
</script>
