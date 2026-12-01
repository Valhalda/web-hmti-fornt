<template>
  <PublicNavbar />

  <header class="page-header">
    <div class="hero-shape shape-1" style="top: 10%; right: 5%"></div>
    <div class="hero-shape shape-2" style="bottom: 10%; left: 5%"></div>
    <div class="container">
      <h1 data-aos="fade-up">Agenda & Kalender Kegiatan</h1>
      <p data-aos="fade-up" data-aos-delay="100">
        Lihat jadwal kegiatan, program kerja, dan agenda himpunan mahasiswa
        secara interaktif.
      </p>
      <div class="breadcrumb-custom" data-aos="fade-up" data-aos-delay="200">
        <router-link to="/">Beranda</router-link>
        <span
          ><i class="bi bi-chevron-right" style="font-size: 0.7rem"></i
        ></span>
        <span>Agenda</span>
      </div>
    </div>
  </header>

  <section class="section-padding">
    <div class="container">
      <div class="text-center section-heading mb-4" data-aos="fade-up">
        <span class="eyebrow">Jadwal & Agenda</span>
        <h2>Kalender & Agenda Himpunan</h2>
        <p>
          Pantau seluruh kegiatan yang sedang berlangsung dan yang akan datang
          melalui tampilan kalender interaktif.
        </p>

        <!-- View Mode Switcher -->
      </div>
      <!-- ==================== VIEW MODE 1: CALENDAR VIEW ==================== -->
      <Calendar
        title="Kalender Agenda & Proker Himpunan"
        subtitle="Seluruh agenda dan program kerja himpunan"
        :items="loaded_timetable"
        :divisions="divisions"
      />
    </div>
  </section>
  <div v-if="loading" class="text-center py-5">
    <div class="spinner-border text-primary" role="status">
      <span class="visually-hidden">Memuat data divisi...</span>
    </div>
    <p class="mt-2 text-muted small">Memuat daftar divisi dari API...</p>
  </div>
  <!-- CTA Section -->
  <section class="cta-section">
    <div class="container">
      <div class="cta-card" data-aos="zoom-in">
        <h2>Ingin Mengelola Kegiatan & Agenda?</h2>
        <p>
          Masuk ke dashboard admin untuk menambah, mengubah, dan memantau
          seluruh agenda himpunan.
        </p>
        <router-link to="/login" class="btn btn-light btn-lg"
          ><i class="bi bi-box-arrow-in-right me-2"></i> Masuk
          Dashboard</router-link
        >
      </div>
    </div>
  </section>

  <!-- ==================== DAY OVERVIEW MODAL ==================== -->

  <PublicFooter />
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import PublicNavbar from "@/components/public/PublicNavbar.vue";
import PublicFooter from "@/components/public/PublicFooter.vue";
import Calendar from "@/components/calendar/calendar.vue";
import { get_timetable } from "@/services/api";
const loaded_timetable = ref([]);
console.log(get_timetable.value);
const loading = ref(true);
async function loadData() {
  loading.value = true;
  try {
    const kalender = await get_timetable();
    loaded_timetable.value =
      Array.isArray(kalender.data) && kalender.data.length > 0
        ? kalender.data
        : calendarItems;
    console.log("timetable nya");
    console.log(loaded_timetable.value);
  } catch (err) {
    console.warn("Error loading divisions data:", err);
    loaded_timetable.value = calendarItems;
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadData();

  console.log(loaded_timetable);
});

const calendarItems = [
  {
    id: 1,
    type: "agenda",
    title: "Rapat Himpunan",
    division: "Internal",
    dateStr: "2026-08-22",
    startDate: "2026-08-22",
    endDate: "2026-08-22",
    pic: "Ketua Himpunan",
    location: "Ruang Rapat",
  },

  {
    id: 2,
    type: "proker",
    title: "Workshop UI/UX",
    division: "Infokom",
    dateStr: "2026-08-25",
    startDate: "2026-08-25",
    endDate: "2026-08-27",
    pic: "Divisi Infokom",
    location: "Lab 2",
    progress: 50,
  },
  {
    id: 3,
    type: "proker",
    title: "mmk",
    division: "Infokom",
    dateStr: "2026-08-25",
    startDate: "2026-08-25",
    endDate: "2026-08-27",
    pic: "Divisi Infokom",
    location: "Lab 2",
    progress: 50,
  },
];

const divisions = [
  {
    name: "Internal",
    color: "#22C55E",
    bg: "#F0FDF4",
  },

  {
    name: "Infokom",
    color: "#06B6D4",
    bg: "#ECFEFF",
  },

  {
    name: "KWU",
    color: "#EAB308",
    bg: "#FEFCE8",
  },
];
</script>
