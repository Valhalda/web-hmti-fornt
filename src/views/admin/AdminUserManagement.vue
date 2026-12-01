<template>
  <AdminLayout title="Kelola Divisi">
    <!-- Top Header / Bar -->
    <div
      class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3"
    >
      <div>
        <h4 class="mb-1 fw-bold">Manajemen Divisi Himpunan</h4>
        <p class="text-muted mb-0 small">
          Pilih salah satu divisi untuk mengelola anggota, agenda, proker, dan
          jadwal.
        </p>
      </div>
    </div>

    <!-- Division Cards Grid -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Memuat data divisi...</span>
      </div>
      <p class="mt-2 text-muted small">Memuat daftar divisi dari API...</p>
    </div>

    <div v-else class="row g-4 mb-4">
      <div
        class="col-12 col-md-6 col-xl-4"
        v-for="div in divisions"
        :key="div.id"
      >
        <div
          class="card border-0 shadow-sm h-100 division-card"
          style="
            border-radius: 16px;
            transition: all 0.25s ease;
            cursor: pointer;
            overflow: hidden;
          "
          @click="selectDivision(div)"
        > 
          <div class="card-body p-4 d-flex flex-column justify-content-between">
            <div>
              <div
                class="d-flex justify-content-between align-items-start mb-3"
              >
                <div
                  class="rounded-3 d-flex align-items-center justify-content-center"
                  :style="{
                    width: '48px',
                    height: '48px',
                    background: div.color_soft || div.bg || '#EFF6FF',
                    color: div.color || '#2563EB',
                    fontSize: '1.4rem',
                  }"
                >
                  <i :class="'bi ' + (div.icon || 'bi-diagram-3')"></i>
                </div>
              </div>

              <h5
                class="fw-bold mb-1"
                :style="{ color: div.color || 'var(--text-main)' }"
              >
                {{ div.name }}
              </h5>
              <p class="text-secondary small fw-semibold mb-2">
                {{ div.full_name || div.name }}
              </p>
              <p
                class="text-muted small line-clamp-2 mb-3"
                style="
                  min-height: 38px;
                  display: -webkit-box;
                  -webkit-line-clamp: 2;
                  -webkit-box-orient: vertical;
                  overflow: hidden;
                "
              >
                {{ div.description || "Tidak ada deskripsi" }}
              </p>
            </div>

            <div>
              <div
                class="p-2 rounded-3 mb-3"
                style="
                  background: rgba(0, 0, 0, 0.02);
                  border: 1px dashed rgba(0, 0, 0, 0.08);
                "
              >
                <div
                  class="d-flex justify-content-between align-items-center small text-muted"
                >
                  <span>Koordinator:</span>
                  <strong class="text-dark">{{
                    div.coordinator || "Belum ada"
                  }}</strong>
                </div>
              </div>

              <div class="row g-2 text-center small mb-3">
                <div class="col-4">
                  <div class="p-2 rounded-3 bg-light">
                    <div class="fw-bold text-primary">
                      {{ div.membersList.length }}
                    </div>
                    <div class="text-muted" style="font-size: 0.72rem">
                      Anggota
                    </div>
                  </div>
                </div>
                <div class="col-4">
                  <div class="p-2 rounded-3 bg-light">
                    <div class="fw-bold text-success">
                      {{ div.agendaList.length }}
                    </div>
                    <div class="text-muted" style="font-size: 0.72rem">
                      Agenda
                    </div>
                  </div>
                </div>
                <div class="col-4">
                  <div class="p-2 rounded-3 bg-light">
                    <div class="fw-bold text-warning">
                      {{ div.prokerList.length }}
                    </div>
                    <div class="text-muted" style="font-size: 0.72rem">
                      Proker
                    </div>
                  </div>
                </div>
              </div>

              <button
                class="btn btn-outline-primary btn-sm w-100 rounded-pill fw-semibold"
                @click.stop="selectDivision(div)"
              >
                <i class="bi bi-gear me-1"></i> Kelola Divisi Ini
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- DIVISION MANAGEMENT MODAL -->
    <DivisionManageModal
      v-if="activeDiv"
      :div="activeDiv"
      @close="activeDiv = null"
    />
  </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from "vue";
import AdminLayout from "@/components/admin/AdminLayout.vue";
import DivisionManageModal from "@/components/admin/DivisionManageModal.vue";
import { getDivisions } from "@/services/api";
import { mapDivisionItem } from "@/utils/divisionHelpers";

// Fallback dataset if API returns empty / gagal
const defaultDivisions = [
  {
    id: 1,
    name: "KWSB",
    full_name: "Ketertiban, Wewenang & Badan Pengawas",
    coordinator: "Rizki Maulana",
    icon: "bi-shield-check",
    color: "#2563EB",
    color_soft: "#EFF6FF",
    description: "Pengawasan kepatuhan terhadap AD/ART dan evaluasi kinerja.",
  },
  {
    id: 2,
    name: "Internal",
    full_name: "Hubungan Internal & Kaderisasi",
    coordinator: "Dewi Anjani",
    icon: "bi-people-fill",
    color: "#22C55E",
    color_soft: "#F0FDF4",
    description: "Mengelola hubungan antar anggota dan kaderisasi SDM.",
  },
  {
    id: 3,
    name: "Eksternal",
    full_name: "Hubungan Eksternal & Kemitraan",
    coordinator: "Hendra Wijaya",
    icon: "bi-globe2",
    color: "#F97316",
    color_soft: "#FFF7ED",
    description: "Membangun jejaring dan kerja sama dengan pihak industri.",
  },
  {
    id: 4,
    name: "Minbak",
    full_name: "Minat & Bakat / Penatausahaan",
    coordinator: "Sari Wulandari",
    icon: "bi-journal-text",
    color: "#8B5CF6",
    color_soft: "#F5F3FF",
    description: "Penatausahaan administrasi dan pengembangan minat bakat.",
  },
  {
    id: 5,
    name: "Sosma",
    full_name: "Sosial Masyarakat",
    coordinator: "Bayu Setiawan",
    icon: "bi-heart-pulse",
    color: "#EF4444",
    color_soft: "#FEF2F2",
    description: "Pengembangan sosial dan kegiatan pengabdian masyarakat.",
  },
  {
    id: 6,
    name: "Infokom",
    full_name: "Informasi & Komunikasi",
    coordinator: "Nadia Pramita",
    icon: "bi-broadcast-pin",
    color: "#06B6D4",
    color_soft: "#ECFEFF",
    description: "Informasi, publikasi, dan pengelolaan teknologi komunikasi.",
  },
  {
    id: 7,
    name: "KWU",
    full_name: "Kewirausahaan",
    coordinator: "Fajar Nugroho",
    icon: "bi-bag-check",
    color: "#EAB308",
    color_soft: "#FEFCE8",
    description: "Kewirausahaan dan pengembangan unit usaha mahasiswa.",
  },
];

const divisions = ref([]);
const loading = ref(true);
const activeDiv = ref(null);

async function loadData() {
  loading.value = true;
  try {
    const divRes = await getDivisions();
    const loadedDivisions =
      Array.isArray(divRes) && divRes.length > 0 ? divRes : defaultDivisions;
    divisions.value = loadedDivisions.map((d) => mapDivisionItem(d));
  } catch (err) {
    console.warn("Error loading divisions data:", err);
    divisions.value = defaultDivisions.map((d) => mapDivisionItem(d));
  } finally {
    loading.value = false;
  }
}

function selectDivision(div) {
  activeDiv.value = div;
}

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.division-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08) !important;
}
</style>
