<template>
  <nav
    class="navbar navbar-expand-lg navbar-custom fixed-top"
    :class="{ scrolled: isScrolled }"
  >
    <div class="container">
      <router-link class="navbar-brand-custom" to="/">
        <span class="logo-badge"><i class="bi bi-calendar2-week"></i></span>
        <span>SIPMA HMJ</span>
      </router-link>
      <button
        class="navbar-toggler border-0"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navMenu"
      >
        <i class="bi bi-list fs-2"></i>
      </button>
      <div class="collapse navbar-collapse" id="navMenu">
        <ul class="navbar-nav ms-auto align-items-lg-center">
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/" exact
              >Beranda</router-link
            >
          </li>
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/divisi"
              >Divisi</router-link
            >
          </li>
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/agenda"
              >Agenda</router-link
            >
          </li>
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/proker"
              >Program Kerja</router-link
            >
          </li>
          <li class="nav-item">
            <router-link class="nav-link" active-class="active" to="/organisasi"
              >Organisasi</router-link
            >
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/#tentang">Tentang</router-link>
          </li>

          <!-- ===================================================
               GUEST: belum login
          ==================================================== -->
          <li class="nav-item" v-if="!auth.isAuthenticated">
            <router-link class="btn btn-primary btn-sm btn-login" to="/login">
              <i class="bi bi-box-arrow-in-right"></i> Masuk
            </router-link>
          </li>

          <!-- ===================================================
               LOGGED IN: My Division + (Dashboard jika admin) + User Menu
          ==================================================== -->
          <template v-else>
            <li class="nav-item">
              <router-link
                class="btn btn-outline-primary btn-sm btn-login me-lg-2"
                to="/anggota/my_division"
              >
                <i class="bi bi-grid-1x2"></i> My Division
              </router-link>
            </li>

            <li class="nav-item" v-if="auth.isAdmin">
              <router-link
                class="btn btn-primary btn-sm btn-login me-lg-2"
                to="/admin/dashboard"
              >
                <i class="bi bi-speedometer2"></i> Dashboard
              </router-link>
            </li>

            <li class="nav-item dropdown user-menu">
              <a
                class="nav-link user-toggle d-flex align-items-center gap-2"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <span class="user-avatar">
                  <i class="bi bi-person-fill"></i>
                </span>
                <span class="user-name d-none d-lg-inline">
                  {{ displayName }}
                </span>
                <i class="bi bi-chevron-down small opacity-75"></i>
              </a>

              <ul
                class="dropdown-menu dropdown-menu-end shadow-sm border-0 user-dropdown"
              >
                <li class="px-3 pt-2 pb-1">
                  <div class="fw-bold text-dark">{{ displayName }}</div>
                  <div class="small text-muted" v-if="displayRole">
                    {{ displayRole }}
                  </div>
                </li>
                <li><hr class="dropdown-divider" /></li>
                <li>
                  <router-link class="dropdown-item" to="/anggota/my_division">
                    <i class="bi bi-grid-1x2 me-2"></i> My Division
                  </router-link>
                </li>
                <li v-if="auth.isAdmin">
                  <router-link class="dropdown-item" to="/admin/dashboard">
                    <i class="bi bi-speedometer2 me-2"></i> Dashboard
                  </router-link>
                </li>
                <li><hr class="dropdown-divider" /></li>
                <li>
                  <a
                    class="dropdown-item text-danger"
                    href="#"
                    @click.prevent="handleLogout"
                  >
                    <i class="bi bi-box-arrow-right me-2"></i> Logout
                  </a>
                </li>
              </ul>
            </li>
          </template>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();
const router = useRouter();
const isScrolled = ref(false);

// Menyesuaikan ke field apapun yang tersedia di auth.user tanpa menyentuh
// logic store / API fetch-nya (hanya membaca data yang sudah ada).
const displayName = computed(() => {
  const u = auth.user || {};
  return u.name || u.nama || u.username || "Pengguna";
});

const displayRole = computed(() => {
  const u = auth.user || {};
  return u.jabatan || u.role || (auth.isAdmin ? "Admin" : "");
});

function handleScroll() {
  isScrolled.value = window.scrollY > 60;
}

async function handleLogout() {
  await auth.logout();
  router.push("/login");
}

onMounted(() => {
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<style scoped>
.user-menu {
  list-style: none;
}

.user-toggle {
  cursor: pointer;
  padding: 0.35rem 0.6rem;
  border-radius: 999px;
  transition: background 0.15s ease;
}

.user-toggle:hover {
  background: rgba(37, 99, 235, 0.08);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #eff6ff;
  color: #2563eb;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  flex-shrink: 0;
}

.user-name {
  font-weight: 600;
  font-size: 0.9rem;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-dropdown {
  min-width: 220px;
  border-radius: 14px;
  overflow: hidden;
  margin-top: 0.5rem;
}

.user-dropdown .dropdown-item {
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
}

.btn-login {
  border-radius: 999px;
  font-weight: 600;
  padding: 0.4rem 1rem;
}
</style>
