<template>
  <div class="calendar-wrapper">
    <!-- =========================================================
         HEADER
    ========================================================== -->
    <div
      class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3"
    >
      <div>
        <h4 class="mb-1 fw-bold">
          {{ title }}
        </h4>

        <p v-if="subtitle" class="text-muted mb-0 small">
          {{ subtitle }}
        </p>
      </div>

      <div class="d-flex gap-2">
        <!-- Highlight Free -->
        <button
          v-if="showFreeButton"
          class="btn btn-sm rounded-pill px-3 fw-semibold"
          :class="
            showFreeHighlight ? 'btn-success text-white' : 'btn-outline-success'
          "
          @click="showFreeHighlight = !showFreeHighlight"
        >
          <i class="bi bi-magic me-1"></i>

          Highlight Tanggal Free
        </button>

        <!-- Custom Header Slot -->
        <slot name="header-actions"></slot>
      </div>
    </div>

    <!-- =========================================================
         CONTROL BAR
    ========================================================== -->
    <div class="card border-0 shadow-sm rounded-4 mb-4">
      <div
        class="card-body p-3 d-flex flex-wrap justify-content-between align-items-center gap-3"
      >
        <!-- MONTH NAVIGATION -->
        <div class="d-flex align-items-center gap-2">
          <button
            class="btn btn-light btn-sm rounded-circle calendar-nav-btn"
            @click="changeMonth(-1)"
          >
            <i class="bi bi-chevron-left"></i>
          </button>

          <h5 class="mb-0 fw-bold px-2 text-primary calendar-month-title">
            {{ monthNames[currentMonth] }}
            {{ currentYear }}
          </h5>

          <button
            class="btn btn-light btn-sm rounded-circle calendar-nav-btn"
            @click="changeMonth(1)"
          >
            <i class="bi bi-chevron-right"></i>
          </button>

          <button
            class="btn btn-soft-primary btn-sm rounded-pill px-3 ms-2"
            @click="goToToday"
          >
            Hari Ini
          </button>
        </div>

        <!-- FILTER -->
        <div
          v-if="showFilters"
          class="d-flex flex-wrap align-items-center gap-2"
        >
          <!-- TYPE -->
          <div class="btn-group btn-group-sm rounded-pill p-1 bg-light">
            <button
              class="btn rounded-pill border-0 px-3 fw-semibold"
              :class="
                filterType === 'all'
                  ? 'btn-white shadow-sm text-primary'
                  : 'text-muted'
              "
              @click="filterType = 'all'"
            >
              Semua
            </button>

            <button
              class="btn rounded-pill border-0 px-3 fw-semibold"
              :class="
                filterType === 'agenda'
                  ? 'btn-white shadow-sm text-primary'
                  : 'text-muted'
              "
              @click="filterType = 'agenda'"
              title="Agenda mencakup Event maupun Rapat (Meeting)"
            >
              <i class="bi bi-calendar-event me-1"></i>
              Agenda
            </button>

            <button
              class="btn rounded-pill border-0 px-3 fw-semibold"
              :class="
                filterType === 'proker'
                  ? 'btn-white shadow-sm text-warning'
                  : 'text-muted'
              "
              @click="filterType = 'proker'"
            >
              <i class="bi bi-journal-check me-1"></i>
              Proker
            </button>
          </div>

          <!-- DIVISION -->
          <select
            v-if="divisions.length"
            v-model="filterDivision"
            class="form-select form-select-sm rounded-pill"
            style="width: 150px"
          >
            <option value="all">Semua Divisi</option>

            <option
              v-for="division in divisions"
              :key="division.name"
              :value="division.name"
            >
              {{ division.name }}
            </option>
          </select>
        </div>

        <!-- STATISTICS -->
        <div v-if="showStats" class="d-flex gap-3 text-center">
          <div class="px-3 py-1 rounded-3 bg-light">
            <div class="fw-bold text-primary">
              {{ currentMonthAgendaCount }}
            </div>

            <div class="text-muted stat-label">Agenda Bulan Ini</div>
          </div>

          <div class="px-3 py-1 rounded-3 bg-light">
            <div class="fw-bold text-warning">
              {{ currentMonthProkerCount }}
            </div>

            <div class="text-muted stat-label">Proker Bulan Ini</div>
          </div>

          <div class="px-3 py-1 rounded-3 bg-light">
            <div class="fw-bold text-success">
              {{ freeDaysCount }}
            </div>

            <div class="text-muted stat-label">Hari Free</div>
          </div>
        </div>
      </div>
    </div>

    <!-- =========================================================
         LEGEND: Jenis Kegiatan + Warna Divisi
         (agar orang awam paham arti Agenda / Rapat / Proker)
    ========================================================== -->
    <div v-if="showLegend" class="mb-3 px-2">
      <div class="d-flex flex-wrap gap-2 align-items-center mb-2">
        <span class="small text-muted me-1 fw-semibold">
          <i class="bi bi-tags me-1"></i>
          Jenis Kegiatan:
        </span>

        <span
          class="badge rounded-pill px-3 py-1"
          style="background: #dbeafe; color: #1d4ed8; border: 1px solid #1d4ed8"
          title="Agenda: kegiatan / acara umum"
        >
          <i class="bi bi-calendar-event me-1"></i>
          Agenda <span class="legend-sub">(Event)</span>
        </span>

        <span
          class="badge rounded-pill px-3 py-1"
          style="background: #ede9fe; color: #6d28d9; border: 1px solid #6d28d9"
          title="Rapat: pertemuan / meeting"
        >
          <i class="bi bi-people-fill me-1"></i>
          Rapat <span class="legend-sub">(Meeting)</span>
        </span>

        <span
          class="badge rounded-pill px-3 py-1"
          style="background: #fef3c7; color: #92400e; border: 1px solid #92400e"
          title="Program Kerja divisi"
        >
          <i class="bi bi-journal-check me-1"></i>
          Program Kerja
        </span>

        <span
          class="badge rounded-pill px-3 py-1 bg-success-subtle text-success border border-success"
        >
          <i class="bi bi-check-circle-fill me-1"></i>
          FREE
        </span>
      </div>

      <div
        v-if="divisions.length"
        class="d-flex flex-wrap gap-2 align-items-center"
      >
        <span class="small text-muted me-1 fw-semibold">
          <i class="bi bi-palette me-1"></i>
          Warna Divisi:
        </span>

        <span
          v-for="division in divisions"
          :key="division.name"
          class="badge rounded-pill px-3 py-1"
          :style="{
            background: division.bg || '#EFF6FF',
            color: division.color || '#2563EB',
            border: '1px solid ' + (division.color || '#2563EB'),
          }"
        >
          {{ division.name }}
        </span>
      </div>
    </div>

    <!-- =========================================================
         LOADING
    ========================================================== -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>

      <p class="mt-2 text-muted small">Memuat kalender...</p>
    </div>

    <!-- =========================================================
         CALENDAR
    ========================================================== -->
    <div v-else class="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
      <!-- DAYS HEADER -->
      <div
        class="grid-header bg-light border-bottom text-center fw-bold py-2 text-secondary small"
      >
        <div>Minggu</div>
        <div>Senin</div>
        <div>Selasa</div>
        <div>Rabu</div>
        <div>Kamis</div>
        <div>Jumat</div>
        <div>Sabtu</div>
      </div>

      <!-- CALENDAR CELLS -->
      <div class="calendar-grid">
        <div
          v-for="(cell, index) in calendarCells"
          :key="index"
          class="calendar-cell p-2 d-flex flex-column"
          :class="{
            'other-month': !cell.inCurrentMonth,
            'is-today': cell.isToday,
            'is-highlighted-free':
              cell.isFree && showFreeHighlight && cell.inCurrentMonth,
          }"
          @click="onCellClick(cell)"
        >
          <!-- DAY NUMBER -->
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span
              class="day-number fw-bold"
              :class="{
                'text-primary': cell.isToday,
                'text-muted': !cell.inCurrentMonth,
              }"
            >
              {{ cell.day }}
            </span>

            <!-- FREE -->
            <span
              v-if="cell.inCurrentMonth && cell.items.length === 0"
              class="free-badge"
            >
              <i class="bi bi-check-circle-fill me-1"></i>
              FREE
            </span>

            <!-- CONFLICT -->
            <span
              v-else-if="cell.inCurrentMonth && cell.hasConflict"
              class="badge bg-danger rounded-pill px-2"
              style="font-size: 0.65rem"
            >
              ⚠️ Bentrok
            </span>
          </div>

          <!-- EVENTS -->
          <div class="cell-events flex-grow-1 overflow-auto">
            <div
              v-for="item in cell.items"
              :key="item.type + '-' + item.id"
              class="event-badge mb-1 px-2 py-1 rounded-2 text-truncate"
              :style="{
                background: getDivisionStyle(item.division).bg,

                color: getDivisionStyle(item.division).color,

                borderLeft: '3px solid ' + getItemMeta(item).accent,
              }"
              :title="`[${getItemMeta(item).label}] ${item.division}: ${item.title}`"
            >
              <i :class="'bi ' + getItemMeta(item).icon + ' me-1'"></i>

              <strong style="font-size: 0.7rem"> {{ item.division }}: </strong>

              <span style="font-size: 0.75rem">
                {{ item.title }}
              </span>

              <span class="type-tag ms-1">
                {{ getItemMeta(item).shortLabel }}
              </span>

              <!-- DOCUMENT INDICATOR -->
              <i
                v-if="item.documents && item.documents.length"
                class="bi bi-paperclip ms-1"
                style="font-size: 0.65rem"
                title="Ada dokumen terlampir"
              ></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- =========================================================
         DETAIL MODAL
    ========================================================== -->
    <div
      v-if="selectedCell"
      class="modal fade show d-block"
      tabindex="-1"
      style="background: rgba(0, 0, 0, 0.5); backdrop-filter: blur(4px)"
    >
      <div
        class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable"
      >
        <div
          class="modal-content border-0 shadow-lg"
          style="border-radius: 20px"
        >
          <!-- HEADER -->
          <div class="modal-header border-0 px-4 pt-4 pb-2">
            <h5 class="modal-title fw-bold text-truncate">
              <i class="bi bi-calendar-event me-2 text-primary"></i>

              {{ formatTanggalFull(selectedCell.dateStr) }}
            </h5>

            <button
              type="button"
              class="btn-close"
              @click="selectedCell = null"
            ></button>
          </div>

          <!-- BODY -->
          <div class="modal-body p-4 modal-body-scroll">
            <!-- FREE -->
            <div
              v-if="selectedCell.items.length === 0"
              class="text-center py-5 bg-light rounded-4"
            >
              <i class="bi bi-calendar-check text-success fs-1"></i>

              <h6 class="fw-bold mt-2 text-success">
                Tanggal Ini Bebas Agenda & Proker!
              </h6>

              <p class="text-muted small mb-0">
                Tidak ada kegiatan yang terjadwal pada tanggal ini.
              </p>
            </div>

            <!-- CONFLICT -->
            <div
              v-if="selectedCell.hasConflict"
              class="alert alert-warning border-0 shadow-sm rounded-3 mb-3"
            >
              <strong> ⚠️ Peringatan Tanggal Bentrok </strong>

              <div class="small text-muted mt-1">
                Terdapat beberapa kegiatan dari divisi berbeda pada tanggal yang
                sama.
              </div>
            </div>

            <!-- ITEMS -->
            <div v-if="selectedCell.items.length">
              <h6 class="fw-bold mb-3 text-muted small text-uppercase">
                Agenda & Proker Terjadwal ({{ selectedCell.items.length }})
              </h6>

              <div
                v-for="item in selectedCell.items"
                :key="item.type + '-' + item.id"
                class="p-3 mb-3 rounded-4 border shadow-sm item-card"
                :style="{
                  background: getDivisionStyle(item.division).bg,
                }"
              >
                <div
                  class="d-flex justify-content-between align-items-start gap-3 flex-wrap"
                >
                  <div class="flex-grow-1 item-card-body">
                    <!-- BADGES -->
                    <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
                      <span
                        class="badge rounded-pill"
                        :style="{
                          background: getDivisionStyle(item.division).color,
                          color: '#fff',
                        }"
                      >
                        {{ item.division }}
                      </span>

                      <span
                        class="badge rounded-pill"
                        :style="{
                          background: getItemMeta(item).accent,
                          color: '#fff',
                        }"
                      >
                        <i
                          :class="'bi ' + getItemMeta(item).icon + ' me-1'"
                        ></i>
                        {{ getItemMeta(item).label }}
                      </span>
                    </div>

                    <!-- TITLE -->
                    <h5 class="fw-bold mb-2 text-dark item-title">
                      {{ item.title }}
                    </h5>

                    <!-- INFO -->
                    <div class="d-flex flex-wrap gap-3 small text-muted">
                      <span>
                        <i class="bi bi-person me-1"></i>
                        PIC:
                        <strong>
                          {{ item.pic || "-" }}
                        </strong>
                      </span>

                      <span v-if="item.location">
                        <i class="bi bi-geo-alt me-1"></i>
                        Lokasi:
                        <strong>
                          {{ item.location }}
                        </strong>
                      </span>

                      <span v-if="item.progress !== undefined">
                        <i class="bi bi-bar-chart me-1"></i>
                        Progress:
                        <strong> {{ item.progress }}% </strong>
                      </span>
                    </div>

                    <!-- DESCRIPTION -->
                    <p
                      v-if="item.description"
                      class="small text-muted mb-0 mt-2 item-description"
                    >
                      {{ item.description }}
                    </p>

                    <!-- =========================================================
                         DOCUMENTS
                    ========================================================== -->
                    <div
                      v-if="item.documents && item.documents.length"
                      class="mt-3 pt-3 border-top"
                    >
                      <h6 class="fw-bold small text-muted text-uppercase mb-2">
                        <i class="bi bi-paperclip me-1"></i>
                        Dokumen Terkait ({{ item.documents.length }})
                      </h6>

                      <div
                        v-for="doc in item.documents"
                        :key="doc.id"
                        class="d-flex align-items-start gap-2 mb-2 p-2 rounded-3 bg-white border document-row"
                      >
                        <i
                          :class="documentIcon(doc.type_documents)"
                          class="mt-1 flex-shrink-0"
                        ></i>

                        <div class="flex-grow-1 min-w-0">
                          <!-- CLICKABLE LINK IF FILE EXISTS -->
                          <a
                            v-if="doc.file_path"
                            :href="resolveFileUrl(doc.file_path)"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="fw-semibold text-decoration-none d-block document-link"
                            :title="doc.file_path"
                          >
                            {{ doc.name }}
                            <i class="bi bi-box-arrow-up-right ms-1 small"></i>
                          </a>

                          <!-- PLAIN TEXT IF NO FILE -->
                          <span
                            v-else
                            class="fw-semibold d-block text-dark document-name"
                          >
                            {{ doc.name }}
                          </span>

                          <!-- NOTE, ONLY SHOWN IF FILLED -->
                          <p
                            v-if="doc.note"
                            class="small text-muted mb-0 mt-1 document-note"
                          >
                            {{ doc.note }}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- CUSTOM ACTION -->
                  <slot name="item-action" :item="item"></slot>
                </div>
              </div>
            </div>
          </div>

          <!-- FOOTER -->
          <div class="modal-footer border-0 bg-light px-4">
            <slot
              name="modal-footer"
              :date="selectedCell.dateStr"
              :items="selectedCell.items"
            ></slot>

            <button
              type="button"
              class="btn btn-secondary rounded-pill px-4"
              @click="selectedCell = null"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";

/*
|--------------------------------------------------------------------------
| PROPS
|--------------------------------------------------------------------------
*/

const props = defineProps({
  title: {
    type: String,
    default: "Kalender Agenda",
  },

  subtitle: {
    type: String,
    default: "",
  },

  /*
   * Data kalender dari API / parent
   *
   * Format:
   *
   * {
   *   id: 1,
   *   type: 'agenda',
   *   type_event: 'event' | 'meeting', // hanya berlaku jika type === 'agenda'
   *   title: 'Rapat',
   *   division: 'Internal',
   *   dateStr: '2026-08-22',
   *   startDate: '2026-08-22',
   *   endDate: '2026-08-22',
   *   pic: 'Galih',
   *   location: 'Ruang A',
   *   description: '...',
   *   documents: [
   *     {
   *       id: 1,
   *       name: 'Undangan Rapat',
   *       note: '...'          // opsional, jika kosong tidak ditampilkan
   *       type_documents: 'file' | 'note' | 'pict',
   *       file_path: 'documents/xxx.pdf' // jika ada -> jadi link klik
   *     }
   *   ]
   * }
   */
  items: {
    type: Array,
    default: () => [],
  },

  /*
   * Daftar divisi
   *
   * Format:
   * { name: 'Internal', color: '#22C55E', bg: '#F0FDF4' }
   */
  divisions: {
    type: Array,
    default: () => [],
  },

  loading: {
    type: Boolean,
    default: false,
  },

  showFilters: {
    type: Boolean,
    default: true,
  },

  showStats: {
    type: Boolean,
    default: true,
  },

  showLegend: {
    type: Boolean,
    default: true,
  },

  showFreeButton: {
    type: Boolean,
    default: true,
  },

  /*
   * Prefix URL untuk file_path dokumen, jika file_path yang dikirim
   * backend masih berupa path relatif (bukan URL lengkap).
   * Contoh: "https://api.example.com/storage/"
   */
  fileBaseUrl: {
    type: String,
    default: "",
  },
});

/*
|--------------------------------------------------------------------------
| EVENTS
|--------------------------------------------------------------------------
*/

const emit = defineEmits(["date-click", "item-click", "month-change"]);

/*
|--------------------------------------------------------------------------
| STATE
|--------------------------------------------------------------------------
*/

const monthNames = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const today = new Date();

const currentYear = ref(today.getFullYear());

const currentMonth = ref(today.getMonth());

const filterType = ref("all");

const filterDivision = ref("all");

const showFreeHighlight = ref(false);

const selectedCell = ref(null);

/*
|--------------------------------------------------------------------------
| DATE HELPER
|--------------------------------------------------------------------------
*/

function normalizeDateStr(date) {
  if (!date) {
    return "";
  }

  const str = String(date);

  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.substring(0, 10);
  }

  const parsed = new Date(date);

  if (isNaN(parsed.getTime())) {
    return "";
  }

  return (
    `${parsed.getFullYear()}-` +
    `${String(parsed.getMonth() + 1).padStart(2, "0")}-` +
    `${String(parsed.getDate()).padStart(2, "0")}`
  );
}

/*
|--------------------------------------------------------------------------
| DIVISION STYLE
|--------------------------------------------------------------------------
*/

function getDivisionStyle(name) {
  const division = props.divisions.find(
    (item) => item.name?.toLowerCase() === String(name).toLowerCase(),
  );

  return {
    color: division?.color || "#2563EB",

    bg: division?.bg || "#EFF6FF",
  };
}

/*
|--------------------------------------------------------------------------
| ITEM TYPE META (untuk memberi keterangan awam: Agenda / Rapat / Proker)
|--------------------------------------------------------------------------
*/

function getItemMeta(item) {
  if (item.type === "proker") {
    return {
      label: "Program Kerja",
      shortLabel: "Proker",
      icon: "bi-journal-check",
      accent: "#D97706",
    };
  }

  if (item.type_event === "meeting") {
    return {
      label: "Rapat (Meeting)",
      shortLabel: "Rapat",
      icon: "bi-people-fill",
      accent: "#7C3AED",
    };
  }

  return {
    label: "Agenda (Event)",
    shortLabel: "Agenda",
    icon: "bi-calendar-event",
    accent: getDivisionStyle(item.division).color,
  };
}

/*
|--------------------------------------------------------------------------
| DOCUMENT HELPERS
|--------------------------------------------------------------------------
*/

function documentIcon(type) {
  switch (type) {
    case "pict":
      return "bi bi-image text-info";

    case "note":
      return "bi bi-sticky text-warning";

    case "file":
    default:
      return "bi bi-file-earmark-text text-primary";
  }
}

function resolveFileUrl(path) {
  if (!path) {
    return null;
  }

  // Sudah URL lengkap (http/https), pakai apa adanya
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  if (!props.fileBaseUrl) {
    return `${path}`;
  } else {
    return `${props.fileBaseUrl}${path}`;
  }
}

/*
|--------------------------------------------------------------------------
| GET ITEMS BY DATE
|--------------------------------------------------------------------------
*/

function getItemsOnDate(dateStr) {
  return props.items.filter((item) => {
    /*
     * TYPE FILTER
     */
    if (filterType.value !== "all" && item.type !== filterType.value) {
      return false;
    }

    /*
     * DIVISION FILTER
     */
    if (
      filterDivision.value !== "all" &&
      item.division?.toLowerCase() !== filterDivision.value.toLowerCase()
    ) {
      return false;
    }

    /*
     * DATE RANGE
     */
    if (item.startDate && item.endDate) {
      const start = normalizeDateStr(item.startDate);

      const end = normalizeDateStr(item.endDate);

      return start <= dateStr && dateStr <= end;
    }

    /*
     * SINGLE DATE
     */
    return normalizeDateStr(item.dateStr) === dateStr;
  });
}

/*
|--------------------------------------------------------------------------
| CONFLICT
|--------------------------------------------------------------------------
*/

function checkConflict(items) {
  if (items.length < 2) {
    return false;
  }

  const divisions = new Set(items.map((item) => item.division));

  return divisions.size > 1;
}

/*
|--------------------------------------------------------------------------
| CALENDAR CELL
|--------------------------------------------------------------------------
*/

function createCell(day, dateStr, inCurrentMonth, todayStr) {
  const items = getItemsOnDate(dateStr);

  return {
    day,

    dateStr,

    inCurrentMonth,

    isToday: dateStr === todayStr,

    items,

    isFree: items.length === 0,

    hasConflict: checkConflict(items),
  };
}

/*
|--------------------------------------------------------------------------
| CREATE CALENDAR
|--------------------------------------------------------------------------
*/

const calendarCells = computed(() => {
  const year = currentYear.value;

  const month = currentMonth.value;

  const cells = [];

  const firstDay = new Date(year, month, 1).getDay();

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const todayStr = normalizeDateStr(new Date());

  /*
   * PREVIOUS MONTH
   */

  for (let i = firstDay - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;

    const prevMonth = month === 0 ? 11 : month - 1;

    const prevYear = month === 0 ? year - 1 : year;

    const dateStr = `${prevYear}-${String(prevMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    cells.push(createCell(day, dateStr, false, todayStr));
  }

  /*
   * CURRENT MONTH
   */

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    cells.push(createCell(day, dateStr, true, todayStr));
  }

  /*
   * NEXT MONTH
   */

  const remaining = 42 - cells.length;

  const nextMonth = month === 11 ? 0 : month + 1;

  const nextYear = month === 11 ? year + 1 : year;

  for (let day = 1; day <= remaining; day++) {
    const dateStr = `${nextYear}-${String(nextMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    cells.push(createCell(day, dateStr, false, todayStr));
  }

  return cells;
});

/*
|--------------------------------------------------------------------------
| MONTH NAVIGATION
|--------------------------------------------------------------------------
*/

function changeMonth(delta) {
  const date = new Date(currentYear.value, currentMonth.value + delta, 1);

  currentYear.value = date.getFullYear();

  currentMonth.value = date.getMonth();

  emit("month-change", {
    year: currentYear.value,
    month: currentMonth.value,
  });
}

function goToToday() {
  const date = new Date();

  currentYear.value = date.getFullYear();

  currentMonth.value = date.getMonth();

  emit("month-change", {
    year: currentYear.value,
    month: currentMonth.value,
  });
}

/*
|--------------------------------------------------------------------------
| CELL CLICK
|--------------------------------------------------------------------------
*/

function onCellClick(cell) {
  if (!cell.inCurrentMonth) {
    return;
  }

  selectedCell.value = cell;

  emit("date-click", cell);
}

/*
|--------------------------------------------------------------------------
| FORMAT DATE
|--------------------------------------------------------------------------
*/

function formatTanggalFull(dateStr) {
  if (!dateStr) {
    return "";
  }

  const date = new Date(`${dateStr}T00:00:00`);

  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/*
|--------------------------------------------------------------------------
| STATISTICS
|--------------------------------------------------------------------------
*/

const currentMonthItems = computed(() => {
  return calendarCells.value
    .filter((cell) => cell.inCurrentMonth)
    .flatMap((cell) => cell.items);
});

const currentMonthAgendaCount = computed(() => {
  return currentMonthItems.value.filter((item) => item.type === "agenda")
    .length;
});

const currentMonthProkerCount = computed(() => {
  return currentMonthItems.value.filter((item) => item.type === "proker")
    .length;
});

const freeDaysCount = computed(() => {
  return calendarCells.value.filter(
    (cell) => cell.inCurrentMonth && cell.items.length === 0,
  ).length;
});
</script>

<style scoped>
.calendar-grid {
  display: grid;

  grid-template-columns: repeat(7, 1fr);

  gap: 1px;

  background: var(--border, #e2e8f0);
}

.grid-header {
  display: grid;

  grid-template-columns: repeat(7, 1fr);
}

.calendar-cell {
  background: #fff;

  min-height: 115px;

  cursor: pointer;

  transition: background 0.2s ease;
}

.calendar-cell:hover {
  background: #f8fafc;
}

.calendar-cell.other-month {
  background: #fafafa;

  opacity: 0.5;
}

.calendar-cell.is-today {
  background: #eff6ff !important;
}

.calendar-cell.is-highlighted-free {
  background: #f0fdf4 !important;

  border: 1.5px dashed #22c55e;
}

.free-badge {
  font-size: 0.65rem;

  font-weight: 700;

  color: #16a34a;

  background: #dcfce7;

  padding: 2px 6px;

  border-radius: 10px;
}

.event-badge {
  line-height: 1.2;

  cursor: pointer;

  transition: transform 0.15s ease;
}

.event-badge:hover {
  transform: scale(1.02);
}

.type-tag {
  font-size: 0.6rem;
  font-style: italic;
  opacity: 0.75;
}

.legend-sub {
  font-weight: 400;
  opacity: 0.8;
}

.calendar-nav-btn {
  width: 36px;

  height: 36px;
}

.calendar-month-title {
  min-width: 180px;

  text-align: center;
}

.btn-white {
  background: #fff;
}

.stat-label {
  font-size: 0.72rem;
}

/* ── Fix: modal body membesar tak terkendali saat teks panjang ────────── */
.modal-body-scroll {
  max-height: 65vh;
  overflow-y: auto;
}

.item-card {
  overflow: hidden;
}

.item-card-body {
  min-width: 0; /* penting agar flex child bisa menyusut & wrap, bukan overflow */
}

.item-title,
.item-description {
  overflow-wrap: break-word;
  word-break: break-word;
}

.min-w-0 {
  min-width: 0;
}

.document-row {
  transition: background 0.15s ease;
}

.document-link,
.document-name {
  color: #2563eb;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}

.document-name {
  color: #1f2937;
}

.document-note {
  overflow-wrap: break-word;
  word-break: break-word;
}

.document-link:hover {
  text-decoration: underline !important;
}

@media (max-width: 768px) {
  .calendar-cell {
    min-height: 90px;

    padding: 6px !important;
  }

  .calendar-month-title {
    min-width: 130px;

    font-size: 0.9rem;
  }

  .free-badge {
    display: none;
  }

  .event-badge {
    font-size: 0.65rem;
  }

  .document-link,
  .document-name {
    white-space: normal;
    word-break: break-word;
  }
}
</style>
