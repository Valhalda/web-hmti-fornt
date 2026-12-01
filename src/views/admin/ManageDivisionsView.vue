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
      <div class="d-flex gap-2">
        <button
          class="btn btn-primary btn-sm rounded-pill px-3"
          @click="openCreateDiv"
        >
          <i class="bi bi-plus-lg me-1"></i> Tambah Divisi
        </button>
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
                <div class="dropdown" @click.stop>
                  <button
                    class="btn btn-link text-muted p-1 text-decoration-none"
                    data-bs-toggle="dropdown"
                  >
                    <i class="bi bi-three-dots-vertical"></i>
                  </button>
                  <ul
                    class="dropdown-menu dropdown-menu-end shadow-sm border-0"
                  >
                    <li>
                      <a
                        class="dropdown-item py-2"
                        href="#"
                        @click.prevent="openEditDiv(div)"
                        ><i class="bi bi-pencil me-2"></i>Edit Divisi</a
                      >
                    </li>
                    <li>
                      <a
                        class="dropdown-item py-2 text-danger"
                        href="#"
                        @click.prevent="openDeleteDiv(div)"
                        ><i class="bi bi-trash me-2"></i>Hapus Divisi</a
                      >
                    </li>
                  </ul>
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

    <!-- DIVISION MANAGEMENT MODAL (extracted -> lihat DivisionManageModal.vue) -->
    <DivisionManageModal
      v-if="activeDiv"
      :div="activeDiv"
      @close="activeDiv = null"
      @edit-division="openEditDiv"
    />

    <!-- FORM MODAL FOR CREATE/EDIT TOP LEVEL DIVISION -->
    <FormModal
      :show="showDivForm"
      :title="editingDiv ? 'Edit Divisi' : 'Tambah Divisi Baru'"
      @close="showDivForm = false"
      @submit="saveDiv"
    >
      <div class="mb-3">
        <label class="form-label small fw-semibold"
          >Nama Divisi (Singkatan)</label
        >
        <input
          type="text"
          class="form-control"
          v-model="divForm.name"
          required
          style="border-radius: 12px"
          placeholder="e.g. KWSB, Infokom"
        />
      </div>
      <div class="mb-3">
        <label class="form-label small fw-semibold">Nama Lengkap Divisi</label>
        <input
          type="text"
          class="form-control"
          v-model="divForm.full_name"
          style="border-radius: 12px"
          placeholder="e.g. Informasi dan Komunikasi"
        />
      </div>
      <div class="mb-3">
        <label class="form-label small fw-semibold">Tahun Berdiri</label>
        <input
          type="number"
          class="form-control"
          v-model.number="divForm.established_year"
          placeholder="2018"
          style="border-radius: 12px"
        />
      </div>
      <div class="mb-3">
        <label class="form-label small fw-semibold">Deskripsi Divisi</label>
        <textarea
          class="form-control"
          v-model="divForm.description"
          rows="3"
          style="border-radius: 12px"
          placeholder="Deskripsi peran dan tugas divisi..."
        ></textarea>
      </div>
      <div class="row g-2 mb-3">
        <div class="col-6">
          <label class="form-label small fw-semibold">Visi Divisi</label>
          <textarea
            class="form-control"
            v-model="divForm.vision"
            rows="2"
            style="border-radius: 12px"
          ></textarea>
        </div>
        <div class="col-6">
          <label class="form-label small fw-semibold">Misi Divisi</label>
          <textarea
            class="form-control"
            v-model="divForm.mission"
            rows="2"
            style="border-radius: 12px"
          ></textarea>
        </div>
      </div>
    </FormModal>

    <ConfirmDialog
      :show="showDelete"
      @confirm="confirmDelete"
      @cancel="showDelete = false"
    />
  </AdminLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import AdminLayout from "@/components/admin/AdminLayout.vue";
import FormModal from "@/components/admin/FormModal.vue";
import ConfirmDialog from "@/components/admin/ConfirmDialog.vue";
import DivisionManageModal from "@/components/admin/DivisionManageModal.vue";
import {
  getDivisions,
  createDivision,
  updateDivision,
  deleteDivision,
} from "@/services/api";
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

/* ── Load data: SATU kali panggil getDivisions() saja ──────────────────────
   Response API sekarang sudah nested lengkap: setiap division punya
   `members`, `work_programs` (dengan `timetables`, dan `timetables.documents`),
   dan `event` (dengan `timetables`). Normalisasi ada di
   @/utils/divisionHelpers agar bisa dipakai ulang oleh DivisionManageModal. */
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

  console.log(activeDiv);
}

onMounted(() => {
  loadData();
});

/* ── Top Level Division CRUD (tidak diubah) ─────────────────────────────── */
const showDivForm = ref(false);
const editingDiv = ref(null);
const divForm = reactive({
  name: "",
  full_name: "",
  description: "",
  vision: "",
  mission: "",
  established_year: "",
});
const showDelete = ref(false);
const deletingDiv = ref(null);

function openCreateDiv() {
  editingDiv.value = null;
  Object.assign(divForm, {
    name: "",
    full_name: "",
    description: "",
    vision: "",
    mission: "",
    established_year: "",
  });
  showDivForm.value = true;
}

function openEditDiv(div) {
  editingDiv.value = div;
  Object.assign(divForm, {
    name: div.name,
    full_name: div.full_name || div.name,
    description: div.description || "",
    vision: div.vision || "",
    mission: div.mission || "",
    established_year: div.established_year || "",
  });
  showDivForm.value = true;
}

function openDeleteDiv(div) {
  deletingDiv.value = div;
  showDelete.value = true;
}

async function saveDiv() {
  const payload = { ...divForm };
  if (editingDiv.value) {
    try {
      await updateDivision(editingDiv.value.id, payload);
    } catch (err) {
      console.warn("Backend API updateDivision error:", err);
    }
    const idx = divisions.value.findIndex((d) => d.id === editingDiv.value.id);
    if (idx >= 0) {
      Object.assign(divisions.value[idx], payload);
    }
    if (activeDiv.value && activeDiv.value.id === editingDiv.value.id) {
      Object.assign(activeDiv.value, payload);
    }
  } else {
    try {
      const res = await createDivision(payload);
      if (res && res.id) payload.id = res.id;
    } catch (err) {
      console.warn(err);
    }
    if (!payload.id) payload.id = Date.now();
    divisions.value.push(
      mapDivisionItem({
        ...payload,
        color: "#2563EB",
        color_soft: "#EFF6FF",
        icon: "bi-diagram-3",
      }),
    );
  }
  showDivForm.value = false;
}

async function confirmDelete() {
  if (deletingDiv.value) {
    try {
      await deleteDivision(deletingDiv.value.id);
    } catch (err) {
      console.warn(err);
    }
    divisions.value = divisions.value.filter(
      (d) => d.id !== deletingDiv.value.id,
    );
  }
  showDelete.value = false;
}
</script>

<style scoped>
.division-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08) !important;
}
</style>
