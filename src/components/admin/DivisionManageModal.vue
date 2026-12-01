<template>
  <!-- DIVISION MANAGEMENT MODAL / PANEL -->
  <div
    class="modal fade show d-block"
    tabindex="-1"
    style="background: rgba(0, 0, 0, 0.55); backdrop-filter: blur(4px)"
  >
    <div
      class="modal-dialog modal-xl modal-dialog-scrollable modal-dialog-centered"
    >
      <div
        class="modal-content border-0 shadow-lg division-modal"
        :style="{
          '--accent': div.color || '#2563EB',
          '--accent-soft': div.color_soft || '#EFF6FF',
        }"
      >
        <!-- Modal Header -->
        <div class="modal-header border-0 px-4 pt-4 pb-3 division-header">
          <div class="d-flex align-items-center gap-3">
            <div class="division-icon">
              <i :class="'bi ' + (div.icon || 'bi-diagram-3')"></i>
            </div>
            <div>
              <h5 class="modal-title fw-bold mb-0">
                Kelola Divisi: {{ div.name }}
              </h5>
              <span class="text-muted small">{{
                div.full_name || div.description
              }}</span>
            </div>
          </div>
          <div class="d-flex align-items-center gap-2">
            <span
              v-if="auth.isAdmin"
              class="badge-soft badge-soft-primary admin-badge"
            >
              <i class="bi bi-shield-check me-1"></i>Admin Access
            </span>
            <button
              class="btn btn-outline-primary btn-sm rounded-pill px-3"
              @click="$emit('edit-division', div)"
            >
              <i class="bi bi-pencil me-1"></i> Edit Deskripsi Divisi
            </button>
            <button
              type="button"
              class="btn-close"
              @click="$emit('close')"
            ></button>
          </div>
        </div>

        <!-- Tabs Header -->
        <div class="px-4 py-3 tabs-bar">
          <div class="d-flex flex-wrap gap-2">
            <button
              v-if="canManageAdmin(['event'], ['r'], props.div.id)"
              type="button"
              class="tab-pill"
              :class="{ active: activeTab === 'agenda' }"
              @click="activeTab = 'agenda'"
            >
              <i class="bi bi-calendar-event me-2"></i>Agenda
              <span class="tab-count">{{ div.agendaList.length }}</span>
            </button>

            <button
              v-if="canManageAdmin(['workprogram'], ['r'], props.div.id)"
              type="button"
              class="tab-pill"
              :class="{ active: activeTab === 'proker' }"
              @click="activeTab = 'proker'"
            >
              <i class="bi bi-journal-check me-2"></i>Program Kerja
              <span class="tab-count">{{ div.prokerList.length }}</span>
            </button>

            <button
              v-if="
                canManageAdmin(['event', 'workprogram'], ['r'], props.div.id)
              "
              type="button"
              class="tab-pill"
              :class="{ active: activeTab === 'timetable' }"
              @click="activeTab = 'timetable'"
            >
              <i class="bi bi-clock-history me-2"></i>Jadwal
              <span class="tab-count">{{ div.timetableList.length }}</span>
            </button>

            <button
              v-if="canManageAdmin(['manageDiv'], ['r'], props.div.id)"
              type="button"
              class="tab-pill"
              :class="{ active: activeTab === 'info' }"
              @click="activeTab = 'info'"
            >
              <i class="bi bi-info-circle me-2"></i>Deskripsi & Informasi
            </button>
          </div>
        </div>

        <!-- Modal Body (Tab Content) -->
        <div class="modal-body p-4" style="min-height: 380px">
          <!-- TAB: AGENDA -->
          <div v-if="activeTab === 'agenda'">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold m-0">
                <i class="bi bi-calendar2-event-fill text-success me-2"></i
                >Daftar Agenda {{ div.name }}
              </h6>
              <button
                v-if="canManageAdmin(['event'], ['c'], props.div.id)"
                class="btn btn-success btn-sm text-white rounded-pill px-3"
                @click="openAddAgenda"
              >
                <i class="bi bi-plus-lg me-1"></i> Tambah Agenda
              </button>
            </div>

            <div v-if="div.agendaList.length === 0" class="empty-state">
              <i class="bi bi-calendar-x fs-1 opacity-50"></i>
              <p class="fw-semibold mt-3 mb-1">Belum ada agenda</p>
              <p class="text-muted small mb-3">
                Tambahkan agenda pertama untuk divisi ini.
              </p>

              <button
                v-if="canManageAdmin(['event'], ['c'], props.div.id)"
                class="btn btn-success btn-sm text-white rounded-pill px-3"
                @click="openAddAgenda"
              >
                <i class="bi bi-plus-lg me-1"></i> Tambah Agenda
              </button>
            </div>

            <div v-else class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light small">
                  <tr>
                    <th>Judul Agenda</th>
                    <th>Tipe</th>
                    <th>PIC</th>
                    <th>Hak Akses</th>
                    <th>Status</th>
                    <th class="text-end">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(ag, idx) in div.agendaList" :key="ag.id || idx">
                    <td>
                      <strong>{{ ag.title }}</strong>
                      <div
                        v-if="ag.description"
                        class="small text-muted text-truncate"
                        style="max-width: 260px"
                      >
                        {{ ag.description }}
                      </div>
                    </td>
                    <td>
                      <span
                        class="badge-soft"
                        :class="
                          ag.type_event === 'meeting'
                            ? 'badge-soft-info'
                            : 'badge-soft-secondary'
                        "
                      >
                        <i
                          :class="
                            'bi ' +
                            (ag.type_event === 'meeting'
                              ? 'bi-people-fill'
                              : 'bi-calendar-event') +
                            ' me-1'
                          "
                        ></i>
                        {{ ag.type_event === "meeting" ? "Rapat" : "Agenda" }}
                      </span>
                    </td>
                    <td>
                      <small>{{ ag.pic || "-" }}</small>
                    </td>
                    <td>
                      <span
                        :class="'badge-soft ' + allowedBadgeClass(ag.allowed)"
                      >
                        {{ allowedLabel(ag.allowed) }}
                      </span>
                    </td>
                    <td>
                      <span
                        class="badge-soft"
                        :class="{
                          'badge-soft-success':
                            ag.status === 'Berlangsung' ||
                            ag.status === 'Selesai',
                          'badge-soft-primary': ag.status === 'Mendatang',
                          'badge-soft-danger': ag.status === 'Dibatalkan',
                        }"
                      >
                        {{ ag.status || "Mendatang" }}
                      </span>
                    </td>
                    <td class="text-end">
                      <button
                        v-if="canManageAdmin(['event'], ['U'], props.div.id)"
                        class="btn btn-outline-secondary btn-sm me-1 rounded-circle icon-btn"
                        @click="openEditAgenda(ag)"
                      >
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button
                        v-if="canManageAdmin(['event'], ['D'], props.div.id)"
                        class="btn btn-outline-danger btn-sm rounded-circle icon-btn"
                        @click="deleteAgendaItem(ag)"
                      >
                        <i class="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- TAB: PROKER -->
          <div v-if="activeTab === 'proker'">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold m-0">
                <i class="bi bi-journal-check text-warning me-2"></i>Daftar
                Program Kerja {{ div.name }}
              </h6>
              <button
                v-if="canManageAdmin(['workprogram'], ['c'], props.div.id)"
                class="btn btn-warning btn-sm text-dark rounded-pill px-3"
                @click="openAddProker"
              >
                <i class="bi bi-plus-lg me-1"></i> Tambah Proker
              </button>
            </div>

            <div v-if="div.prokerList.length === 0" class="empty-state">
              <i class="bi bi-journal-x fs-1 opacity-50"></i>
              <p class="fw-semibold mt-3 mb-1">Belum ada program kerja</p>
              <p class="text-muted small mb-3">
                Tambahkan program kerja pertama untuk divisi ini.
              </p>
              <button
                v-if="canManageAdmin(['workprogram'], ['c'], props.div.id)"
                class="btn btn-warning btn-sm text-dark rounded-pill px-3"
                @click="openAddProker"
              >
                <i class="bi bi-plus-lg me-1"></i> Tambah Proker
              </button>
            </div>

            <div v-else class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light small">
                  <tr>
                    <th>Nama Proker</th>
                    <th>PIC</th>
                    <th>Hak Akses</th>
                    <th>Progress</th>
                    <th>Status</th>
                    <th class="text-end">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(pr, idx) in div.prokerList" :key="pr.id || idx">
                    <td>
                      <strong>{{ pr.name }}</strong>
                    </td>
                    <td>
                      <small>{{ pr.pic || "-" }}</small>
                    </td>
                    <td>
                      <span
                        :class="'badge-soft ' + allowedBadgeClass(pr.allowed)"
                      >
                        {{ allowedLabel(pr.allowed) }}
                      </span>
                    </td>
                    <td style="width: 160px">
                      <div class="d-flex align-items-center gap-2">
                        <div class="progress flex-grow-1" style="height: 8px">
                          <div
                            class="progress-bar bg-warning"
                            role="progressbar"
                            :style="{ width: (pr.progress || 0) + '%' }"
                          ></div>
                        </div>
                        <span class="small fw-bold" style="font-size: 0.75rem"
                          >{{ pr.progress || 0 }}%</span
                        >
                      </div>
                    </td>
                    <td>
                      <span
                        class="badge-soft"
                        :class="{
                          'badge-soft-success': pr.status === 'Selesai',
                          'badge-soft-info':
                            pr.status === 'Berjalan' || pr.status === 'Proses',
                          'badge-soft-secondary':
                            pr.status === 'Perencanaan' || !pr.status,
                        }"
                      >
                        {{ pr.status || "Perencanaan" }}
                      </span>
                    </td>
                    <td class="text-end">
                      <button
                        v-if="
                          canManageAdmin(['workprogram'], ['U'], props.div.id)
                        "
                        class="btn btn-outline-secondary btn-sm me-1 rounded-circle icon-btn"
                        @click="openEditProker(pr)"
                      >
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button
                        v-if="
                          canManageAdmin(['workprogram'], ['D'], props.div.id)
                        "
                        class="btn btn-outline-danger btn-sm rounded-circle icon-btn"
                        @click="deleteProkerItem(pr)"
                      >
                        <i class="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- TAB: JADWAL (TIMETABLE) -->
          <div v-if="activeTab === 'timetable'">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h6 class="fw-bold m-0">
                  <i class="bi bi-clock-history text-info me-2"></i>Daftar
                  Jadwal
                  {{ div.name }}
                </h6>
                <span class="text-muted small">
                  Jadwal terhubung ke Agenda atau Proker yang sudah ada, tapi
                  dikelola terpisah.
                </span>
              </div>
              <button
                v-if="
                  canManageAdmin(['workprogram', 'event'], ['c'], props.div.id)
                "
                class="btn btn-info btn-sm text-dark rounded-pill px-3"
                @click="openAddTimetable"
                :disabled="
                  div.agendaList.length === 0 && div.prokerList.length === 0
                "
              >
                <i class="bi bi-plus-lg me-1"></i> Tambah Jadwal
              </button>
            </div>

            <div v-if="div.timetableList.length === 0" class="empty-state">
              <i class="bi bi-hourglass-split fs-1 opacity-50"></i>
              <p class="fw-semibold mt-3 mb-1">Belum ada jadwal</p>
              <p class="text-muted small mb-0">
                Buat jadwal untuk Agenda atau Proker yang sudah ada di divisi
                ini.
              </p>
            </div>

            <div v-else class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light small">
                  <tr>
                    <th>Sumber</th>
                    <th>Nama Kegiatan</th>
                    <th>Mulai</th>
                    <th>Selesai</th>
                    <th>Lokasi</th>
                    <th>Status</th>
                    <th>Dokumen</th>
                    <th class="text-end">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="tt in div.timetableList"
                    :key="tt.source_type + '-' + tt.id"
                  >
                    <td>
                      <span
                        class="badge-soft"
                        :class="
                          tt.source_type === 'Proker'
                            ? 'badge-soft-warning'
                            : 'badge-soft-success'
                        "
                      >
                        <i
                          :class="
                            'bi ' +
                            (tt.source_type === 'Proker'
                              ? 'bi-journal-check'
                              : 'bi-calendar-event') +
                            ' me-1'
                          "
                        ></i>
                        {{ tt.source_type }}
                      </span>
                    </td>
                    <td>
                      <strong>{{ tt.source_name }}</strong>
                    </td>
                    <td>
                      <small>{{ formatTanggalShort(tt.start_time) }}</small>
                    </td>
                    <td>
                      <small>{{
                        tt.end_time ? formatTanggalShort(tt.end_time) : "-"
                      }}</small>
                    </td>
                    <td>
                      <small>{{ tt.location || "-" }}</small>
                    </td>
                    <td>
                      <span class="badge-soft badge-soft-secondary">{{
                        tt.status || "-"
                      }}</span>
                    </td>
                    <td>
                      <button
                        class="btn btn-sm btn-outline-secondary rounded-pill px-2"
                        @click="openDocumentsPanel(tt)"
                        title="Kelola dokumen jadwal ini"
                      >
                        <i class="bi bi-paperclip me-1"></i
                        >{{ (tt.raw.documents || []).length }}
                      </button>
                    </td>
                    <td class="text-end">
                      <button
                        class="btn btn-outline-secondary btn-sm me-1 rounded-circle icon-btn"
                        @click="openEditTimetable(tt)"
                      >
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button
                        class="btn btn-outline-danger btn-sm rounded-circle icon-btn"
                        @click="deleteTimetableItem(tt)"
                      >
                        <i class="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- TAB: DESKRIPSI & INFORMASI DIVISI -->
          <div v-if="activeTab === 'info'">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold m-0">
                <i class="bi bi-info-circle-fill text-info me-2"></i>Deskripsi &
                Informasi Divisi {{ div.name }}
              </h6>
              <button
                class="btn btn-primary btn-sm rounded-pill px-3"
                @click="saveDivInfoFromTab"
              >
                <i class="bi bi-check-lg me-1"></i> Simpan Deskripsi ke API
              </button>
            </div>

            <div class="card border-0 info-card p-4 mb-3">
              <div class="mb-3">
                <label class="form-label small fw-semibold"
                  >Deskripsi Divisi</label
                >
                <textarea
                  class="form-control"
                  v-model="div.description"
                  rows="3"
                  placeholder="Masukkan deskripsi divisi..."
                ></textarea>
              </div>
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label class="form-label small fw-semibold"
                    >Visi Divisi</label
                  >
                  <textarea
                    class="form-control"
                    v-model="div.vision"
                    rows="2"
                    placeholder="Masukkan visi divisi..."
                  ></textarea>
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold"
                    >Misi Divisi</label
                  >
                  <textarea
                    class="form-control"
                    v-model="div.mission"
                    rows="2"
                    placeholder="Masukkan misi divisi..."
                  ></textarea>
                </div>
              </div>
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label small fw-semibold"
                    >Koordinator Divisi</label
                  >
                  <input
                    type="text"
                    class="form-control"
                    v-model="div.coordinator"
                  />
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-semibold"
                    >Tahun Berdiri</label
                  >
                  <input
                    type="number"
                    class="form-control"
                    v-model.number="div.established_year"
                    placeholder="2018"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="modal-footer border-0 bg-light px-4">
          <button
            type="button"
            class="btn btn-secondary rounded-pill px-4"
            @click="$emit('close')"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- SUB-MODAL FORM FOR AGENDA -->
  <FormModal
    :show="showAgendaForm"
    :title="editingAgenda ? 'Edit Agenda Divisi' : 'Tambah Agenda Divisi'"
    @close="showAgendaForm = false"
    @submit="saveAgenda"
  >
    <div
      v-if="agendaFormError"
      class="alert alert-danger border-0 rounded-3 mb-3 p-3 d-flex align-items-start gap-2"
    >
      <i
        class="bi bi-exclamation-circle-fill text-danger fs-5 flex-shrink-0"
      ></i>
      <div>
        <strong class="d-block text-dark">Formulir belum lengkap</strong>
        <span class="small text-muted">{{ agendaFormError }}</span>
      </div>
    </div>

    <div class="mb-3">
      <label class="form-label small fw-semibold">Judul Agenda / Event *</label>
      <input
        type="text"
        class="form-control"
        v-model="agendaForm.title"
        placeholder="Judul agenda"
      />
    </div>

    <div class="row g-2 mb-3">
      <div class="col-6">
        <label class="form-label small fw-semibold">Tipe Agenda *</label>
        <select class="form-select" v-model="agendaForm.type_event">
          <option value="" disabled>Pilih tipe</option>
          <!-- Value tetap 'event' / 'meeting' sesuai enum database,
               label diperjelas untuk orang awam -->
          <option value="event">Agenda (Event)</option>
          <option value="meeting">Rapat (Meeting)</option>
        </select>
      </div>
      <div class="col-6">
        <label class="form-label small fw-semibold">Hak Akses *</label>
        <select class="form-select" v-model="agendaForm.allowed">
          <option value="" disabled>Pilih hak akses</option>
          <option value="publik">Publik</option>
          <option value="anggota">Anggota</option>
          <option value="divisi">Divisi</option>
        </select>
      </div>
    </div>

    <div class="row g-2 mb-3">
      <div class="col-6">
        <label class="form-label small fw-semibold">Status *</label>
        <select class="form-select" v-model="agendaForm.status">
          <option value="Mendatang">Mendatang</option>
          <option value="Berlangsung">Berlangsung</option>
          <option value="Selesai">Selesai</option>
          <option value="Dibatalkan">Dibatalkan</option>
        </select>
      </div>
      <div class="col-6">
        <label class="form-label small fw-semibold"
          >PIC (Penanggung Jawab) *</label
        >
        <div class="input-group">
          <input
            type="text"
            class="form-control"
            v-model="agendaForm.pic"
            :list="'agenda-pic-list-' + (div ? div.id : '0')"
            placeholder="Cari atau pilih anggota..."
          />
          <button
            class="btn btn-outline-secondary dropdown-toggle"
            type="button"
            data-bs-toggle="dropdown"
          >
            Pilih
          </button>
          <ul
            class="dropdown-menu dropdown-menu-end shadow-sm border-0"
            style="max-height: 220px; overflow-y: auto"
          >
            <li v-for="m in getMemberOptions(div)" :key="m.name">
              <a
                class="dropdown-item d-flex justify-content-between align-items-center py-2"
                href="#"
                @click.prevent="agendaForm.pic = m.name"
              >
                <span class="fw-semibold">{{ m.name }}</span>
                <span class="badge bg-light text-dark border ms-2">{{
                  m.position || "Anggota"
                }}</span>
              </a>
            </li>
            <li
              v-if="getMemberOptions(div).length === 0"
              class="dropdown-item text-muted small"
            >
              Belum ada anggota
            </li>
          </ul>
        </div>
        <datalist :id="'agenda-pic-list-' + (div ? div.id : '0')">
          <option
            v-for="m in getMemberOptions(div)"
            :key="m.name"
            :value="m.name"
          >
            {{ m.position || "Anggota Divisi" }}
          </option>
        </datalist>
      </div>
    </div>

    <div class="mb-3">
      <label class="form-label small fw-semibold">Deskripsi</label>
      <textarea
        class="form-control"
        v-model="agendaForm.description"
        rows="2"
        placeholder="Deskripsi agenda (opsional)"
      ></textarea>
    </div>
  </FormModal>

  <!-- SUB-MODAL FORM FOR PROKER -->
  <FormModal
    :show="showProkerForm"
    :title="editingProker ? 'Edit Program Kerja' : 'Tambah Program Kerja'"
    @close="showProkerForm = false"
    @submit="saveProker"
  >
    <div
      v-if="prokerFormError"
      class="alert alert-danger border-0 rounded-3 mb-3 p-3 d-flex align-items-start gap-2"
    >
      <i
        class="bi bi-exclamation-circle-fill text-danger fs-5 flex-shrink-0"
      ></i>
      <div>
        <strong class="d-block text-dark">Formulir belum lengkap</strong>
        <span class="small text-muted">{{ prokerFormError }}</span>
      </div>
    </div>

    <div class="mb-3">
      <label class="form-label small fw-semibold">Nama Program Kerja *</label>
      <input
        type="text"
        class="form-control"
        v-model="prokerForm.name"
        placeholder="Nama program kerja"
      />
    </div>

    <div class="row g-2 mb-3">
      <div class="col-6">
        <label class="form-label small fw-semibold">Hak Akses *</label>
        <select class="form-select" v-model="prokerForm.allowed">
          <option value="" disabled>Pilih hak akses</option>
          <option value="publik">Publik</option>
          <option value="anggota">Anggota</option>
          <option value="divisi">Divisi</option>
        </select>
      </div>
      <div class="col-6">
        <label class="form-label small fw-semibold"
          >PIC (Penanggung Jawab) *</label
        >
        <div class="input-group">
          <input
            type="text"
            class="form-control"
            v-model="prokerForm.pic"
            :list="'proker-pic-list-' + (div ? div.id : '0')"
            placeholder="Cari atau pilih anggota..."
          />
          <button
            class="btn btn-outline-secondary dropdown-toggle"
            type="button"
            data-bs-toggle="dropdown"
          >
            Pilih
          </button>
          <ul
            class="dropdown-menu dropdown-menu-end shadow-sm border-0"
            style="max-height: 220px; overflow-y: auto"
          >
            <li v-for="m in getMemberOptions(div)" :key="m.name">
              <a
                class="dropdown-item d-flex justify-content-between align-items-center py-2"
                href="#"
                @click.prevent="prokerForm.pic = m.name"
              >
                <span class="fw-semibold">{{ m.name }}</span>
                <span class="badge bg-light text-dark border ms-2">{{
                  m.position || "Anggota"
                }}</span>
              </a>
            </li>
            <li
              v-if="getMemberOptions(div).length === 0"
              class="dropdown-item text-muted small"
            >
              Belum ada anggota
            </li>
          </ul>
        </div>
        <datalist :id="'proker-pic-list-' + (div ? div.id : '0')">
          <option
            v-for="m in getMemberOptions(div)"
            :key="m.name"
            :value="m.name"
          >
            {{ m.position || "Anggota Divisi" }}
          </option>
        </datalist>
      </div>
    </div>

    <div class="row g-2 mb-3">
      <div class="col-6">
        <label class="form-label small fw-semibold">Status *</label>
        <select class="form-select" v-model="prokerForm.status">
          <option value="Perencanaan">Perencanaan</option>
          <option value="Berjalan">Berjalan</option>
          <option value="Selesai">Selesai</option>
        </select>
      </div>
      <div class="col-6">
        <label class="form-label small fw-semibold">Progress (%) *</label>
        <input
          type="number"
          min="0"
          max="100"
          class="form-control"
          v-model.number="prokerForm.progress"
        />
      </div>
    </div>
  </FormModal>

  <!-- SUB-MODAL FORM FOR TIMETABLE (JADWAL) -->
  <FormModal
    :show="showTimetableForm"
    :title="editingTimetable ? 'Edit Jadwal' : 'Tambah Jadwal'"
    @close="showTimetableForm = false"
    @submit="saveTimetable"
  >
    <div
      v-if="timetableFormError"
      class="alert alert-danger border-0 rounded-3 mb-3 p-3 d-flex align-items-start gap-2"
    >
      <i
        class="bi bi-exclamation-circle-fill text-danger fs-5 flex-shrink-0"
      ></i>
      <div>
        <strong class="d-block text-dark">Formulir belum lengkap</strong>
        <span class="small text-muted">{{ timetableFormError }}</span>
      </div>
    </div>

    <!-- Sumber (Agenda/Proker) — value TIDAK berubah, tetap dikirim
         sebagai 'Agenda' / 'Proker' persis seperti sebelumnya agar
         add_timetable/update_timetable tidak error. -->
    <div class="row g-2 mb-3">
      <div :class="timetableForm.source_type === 'Agenda' ? 'col-6' : 'col-12'">
        <label class="form-label small fw-semibold">Sumber *</label>
        <select
          class="form-select"
          v-model="timetableForm.source_type"
          @change="onTimetableSourceTypeChange"
          :disabled="!!editingTimetable"
        >
          <option value="Agenda">Agenda / Rapat</option>
          <option value="Proker">Program Kerja</option>
        </select>
      </div>

      <!-- Jenis: filter tambahan khusus untuk grup Agenda (Event vs Meeting),
           ini murni bantuan pencarian di frontend, tidak dikirim sebagai
           source_type ke API. -->
      <div class="col-6" v-if="timetableForm.source_type === 'Agenda'">
        <label class="form-label small fw-semibold">Jenis *</label>
        <select
          class="form-select"
          v-model="timetableForm.agenda_kind"
          @change="onTimetableSourceTypeChange"
          :disabled="!!editingTimetable"
        >
          <option value="event">Agenda (Event)</option>
          <option value="meeting">Rapat (Meeting)</option>
        </select>
      </div>
    </div>

    <div class="mb-3">
      <label class="form-label small fw-semibold">{{
        timetableForm.source_type === "Proker"
          ? "Nama Proker *"
          : timetableForm.agenda_kind === "meeting"
            ? "Nama Rapat *"
            : "Nama Agenda *"
      }}</label>
      <select
        class="form-select"
        v-model="timetableForm.source_id"
        :disabled="!!editingTimetable"
      >
        <option
          v-for="opt in getFilteredSourceOptions(div, timetableForm)"
          :key="opt.id"
          :value="opt.id"
        >
          {{ opt.label }}
        </option>
      </select>
      <div
        v-if="getFilteredSourceOptions(div, timetableForm).length === 0"
        class="form-text small text-danger"
      >
        Belum ada
        {{
          timetableForm.source_type === "Proker"
            ? "program kerja"
            : timetableForm.agenda_kind === "meeting"
              ? "rapat"
              : "agenda"
        }}
        yang bisa dijadwalkan. Tambahkan dari tab terkait terlebih dahulu.
      </div>
    </div>

    <div class="row g-2 mb-3">
      <div class="col-6">
        <label class="form-label small fw-semibold">Tanggal Mulai *</label>
        <input
          type="date"
          class="form-control"
          v-model="timetableForm.start_time"
        />
      </div>
      <div class="col-6">
        <label class="form-label small fw-semibold">Tanggal Selesai</label>
        <input
          type="date"
          class="form-control"
          v-model="timetableForm.end_time"
        />
      </div>
    </div>
    <div class="mb-3">
      <label class="form-label small fw-semibold">Lokasi</label>
      <input
        type="text"
        class="form-control"
        v-model="timetableForm.location"
        placeholder="Lokasi kegiatan (opsional)"
      />
    </div>
    <div class="mb-3">
      <label class="form-label small fw-semibold">Status *</label>
      <select class="form-select" v-model="timetableForm.status">
        <option value="publik">Publik</option>
        <option value="anggota">anggota</option>
        <option value="divisi">divisi</option>
      </select>
    </div>
  </FormModal>

  <!-- PANEL / SUB-MODAL: DAFTAR DOKUMEN PER JADWAL -->
  <div
    v-if="showDocumentsPanel"
    class="modal fade show d-block"
    tabindex="-1"
    style="
      background: rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(4px);
      z-index: 1060;
    "
  >
    <div
      class="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered"
    >
      <div
        class="modal-content border-0 shadow-lg"
        style="border-radius: 20px; overflow: hidden"
      >
        <div
          class="modal-header border-0 px-4 pt-4 pb-3"
          style="background: #f8fafc"
        >
          <div>
            <h6 class="modal-title fw-bold mb-0">
              <i class="bi bi-paperclip text-secondary me-2"></i>
              Dokumen Jadwal: {{ activeTimetableForDocs?.source_name }}
            </h6>
            <span class="text-muted small">
              {{ formatTanggalShort(activeTimetableForDocs?.start_time) }} ·
              {{ activeTimetableForDocs?.location || "-" }}
            </span>
          </div>
          <div class="d-flex align-items-center gap-2">
            <button
              class="btn btn-primary btn-sm rounded-pill px-3"
              @click="openAddDocument"
            >
              <i class="bi bi-plus-lg me-1"></i> Tambah Dokumen
            </button>
            <button
              type="button"
              class="btn-close"
              @click="closeDocumentsPanel"
            ></button>
          </div>
        </div>
        <div class="modal-body p-4">
          <div
            v-if="
              !activeTimetableForDocs ||
              (activeTimetableForDocs.raw.documents || []).length === 0
            "
            class="empty-state"
          >
            <i class="bi bi-file-earmark-x fs-1 opacity-50"></i>
            <p class="fw-semibold mt-3 mb-0">
              Belum ada dokumen untuk jadwal ini.
            </p>
          </div>
          <div v-else class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light small">
                <tr>
                  <th>Nama Dokumen</th>
                  <th>Tipe</th>
                  <th>Catatan</th>
                  <th>File / Gambar</th>
                  <th class="text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="doc in activeTimetableForDocs.raw.documents"
                  :key="doc.id"
                >
                  <td>
                    <strong>{{ doc.name }}</strong>
                  </td>
                  <td>
                    <span
                      class="badge-soft"
                      :class="documentTypeBadgeClass(doc.type_documents)"
                    >
                      <i
                        :class="
                          'bi ' + documentTypeIcon(doc.type_documents) + ' me-1'
                        "
                      ></i>
                      {{ documentTypeLabel(doc.type_documents) }}
                    </span>
                  </td>
                  <td>
                    <small class="text-muted document-note-cell">{{
                      doc.note || "-"
                    }}</small>
                  </td>
                  <td>
                    <a
                      v-if="doc.type_documents !== 'note' && doc.file_path"
                      :href="doc.file_path"
                      target="_blank"
                      rel="noopener"
                      class="small text-decoration-none"
                    >
                      <i class="bi bi-box-arrow-up-right me-1"></i>Buka
                    </a>
                    <span v-else class="text-muted small">-</span>
                  </td>
                  <td class="text-end">
                    <button
                      class="btn btn-outline-secondary btn-sm me-1 rounded-circle icon-btn"
                      @click="openEditDocument(doc)"
                    >
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button
                      class="btn btn-outline-danger btn-sm rounded-circle icon-btn"
                      @click="deleteDocumentItem(doc)"
                    >
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="modal-footer border-0 bg-light px-4">
          <button
            type="button"
            class="btn btn-secondary rounded-pill px-4"
            @click="closeDocumentsPanel"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- SUB-MODAL FORM FOR DOKUMEN -->
  <FormModal
    :show="showDocumentForm"
    :title="editingDocument ? 'Edit Dokumen' : 'Tambah Dokumen'"
    @close="showDocumentForm = false"
    @submit="saveDocument"
  >
    <div
      v-if="documentFormError"
      class="alert alert-danger border-0 rounded-3 mb-3 p-3 d-flex align-items-start gap-2"
    >
      <i
        class="bi bi-exclamation-circle-fill text-danger fs-5 flex-shrink-0"
      ></i>
      <div>
        <strong class="d-block text-dark">Formulir belum lengkap</strong>
        <span class="small text-muted">{{ documentFormError }}</span>
      </div>
    </div>

    <div class="mb-3">
      <label class="form-label small fw-semibold">Nama Dokumen *</label>
      <input
        type="text"
        class="form-control"
        v-model="documentForm.name"
        placeholder="e.g. Undangan Rapat Pleno"
      />
    </div>

    <!-- Tipe dokumen disesuaikan persis dengan enum kolom type_documents
         di tabel documents: 'file', 'pict', 'note' -->
    <div class="mb-3">
      <label class="form-label small fw-semibold">Tipe Dokumen *</label>
      <select class="form-select" v-model="documentForm.type_documents">
        <option value="file">File / Dokumen</option>
        <option value="pict">Gambar / Foto</option>
        <option value="note">Catatan</option>
      </select>
    </div>

    <div class="mb-3" v-if="documentForm.type_documents !== 'note'">
      <label class="form-label small fw-semibold">
        {{
          documentForm.type_documents === "pict"
            ? "Link / Path Gambar *"
            : "Path / Nama File *"
        }}
      </label>
      <input
        type="text"
        class="form-control"
        v-model="documentForm.file_path"
        :placeholder="
          documentForm.type_documents === 'pict'
            ? 'https://... atau documents/gambar.jpg'
            : 'documents/nama-file.pdf'
        "
      />
      <div class="form-text small">
        * Untuk upload langsung dari device, sambungkan input ini ke endpoint
        upload backend Anda.
      </div>
    </div>

    <div class="mb-3">
      <label class="form-label small fw-semibold">
        Catatan
        <span v-if="documentForm.type_documents === 'note'">*</span>
        <span v-else class="text-muted fw-normal">(opsional)</span>
      </label>
      <textarea
        class="form-control document-note-textarea"
        v-model="documentForm.note"
        :rows="documentForm.type_documents === 'note' ? 7 : 2"
        :placeholder="
          documentForm.type_documents === 'note'
            ? 'Tulis isi catatan lengkap di sini...'
            : 'Catatan singkat tentang dokumen ini...'
        "
      ></textarea>
    </div>
  </FormModal>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import FormModal from "@/components/admin/FormModal.vue";
import { canManage } from "@/utils/divisionHelpers";
import { useAuthStore } from "@/stores/auth";

import {
  createEvent,
  updateEvent,
  deleteEvent,
  addWorkProgram,
  updateWorkProgram,
  deleteWorkProgram,
  updateDivision,
  formatTanggalShort,
  add_timetable,
  update_timetable,
  delete_timetable,
  // TODO: tambahkan fungsi ini di services/api.js begitu endpoint dokumen
  // sudah tersedia di backend, mengikuti pola add_timetable/update_timetable
  // yang sudah ada:
  // export async function addTimetableDocument(timetableId, payload) { ... }
  // export async function updateTimetableDocument(documentId, payload) { ... }
  // export async function deleteTimetableDocument(documentId) { ... }
  addTimetableDocument,
  updateTimetableDocument,
  deleteTimetableDocument,
} from "@/services/api";
import {
  buildTimetableList,
  getMemberOptions,
  getSourceOptions as getSourceOptionsBase,
  normalizeAgenda,
  normalizeProker,
} from "@/utils/divisionHelpers";

const props = defineProps({
  div: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(["close", "edit-division"]);

/* ── Auth / Admin override ────────────────────────────────────────────
   Admin selalu bisa mengakses & mengelola semua data di modal ini,
   di luar aturan canManage per-divisi biasa. Fungsi canManage() asli
   dari divisionHelpers TIDAK diubah — hanya dibungkus di sini. */
const auth = useAuthStore();

function canManageAdmin(permission, actions, divisionId) {
  return auth.isAdmin || canManage(permission, actions, divisionId);
}

/* ── Tabs ──────────────────────────────────────────────────────────────
   Anggota tab dihapus dari sini: manajemen anggota kini di luar cakupan
   modal ini. Tab default dipilih otomatis berdasarkan hak akses. */
const TAB_ORDER = [
  { key: "agenda", permission: ["event"] },
  { key: "proker", permission: ["workprogram"] },
  { key: "timetable", permission: ["event", "workprogram"] },
  { key: "info", permission: ["manageDiv"] },
];

const activeTab = ref("agenda");

onMounted(() => {
  const firstAllowed = TAB_ORDER.find((t) =>
    canManageAdmin(t.permission, ["r"], props.div.id),
  );
  if (firstAllowed) activeTab.value = firstAllowed.key;
});

/* ── Helpers: label & badge untuk field "allowed" (publik/anggota/divisi) */
function allowedLabel(value) {
  const map = { publik: "Publik", anggota: "Anggota", divisi: "Divisi" };
  return map[value] || "Publik";
}
function allowedBadgeClass(value) {
  const map = {
    publik: "badge-soft-primary",
    anggota: "badge-soft-warning",
    divisi: "badge-soft-info",
  };
  return map[value] || "badge-soft-secondary";
}

/* ── Tab: Info (deskripsi divisi) ─────────────────────────────────────── */
async function saveDivInfoFromTab() {
  const payload = {
    name: props.div.name,
    full_name: props.div.full_name,
    coordinator: props.div.coordinator,
    description: props.div.description,
    vision: props.div.vision,
    mission: props.div.mission,
    established_year: props.div.established_year,
  };
  try {
    await updateDivision(props.div.id, payload);
  } catch (err) {
    console.warn("Backend API updateDivision error:", err);
  }
  Object.assign(props.div, payload);
}

/* ── Tab: Agenda (Event) Management ──────────────────────────────────────
   Kolom form disesuaikan dengan tabel `event`: title, pic, type_event,
   allowed, status, description. Tidak ada start_time/end_time/location di
   sini — itu urusan tab Jadwal (timetable), bukan agenda itu sendiri.
   type_event tetap bernilai 'event' / 'meeting' persis sesuai enum di DB,
   hanya labelnya yang diperjelas menjadi Agenda / Rapat. */
const showAgendaForm = ref(false);
const editingAgenda = ref(null);
const agendaFormError = ref("");
const agendaForm = reactive({
  title: "",
  pic: "",
  type_event: "event",
  allowed: "publik",
  status: "Mendatang",
  description: "",
});

function validateAgendaForm() {
  const missing = [];
  if (!agendaForm.title.trim()) missing.push("Judul Agenda");
  if (!agendaForm.pic.trim()) missing.push("PIC");
  if (!agendaForm.type_event) missing.push("Tipe Agenda");
  if (!agendaForm.allowed) missing.push("Hak Akses");
  if (!agendaForm.status) missing.push("Status");

  if (missing.length) {
    agendaFormError.value = `Lengkapi kolom berikut: ${missing.join(", ")}.`;
    return false;
  }
  agendaFormError.value = "";
  return true;
}

function openAddAgenda() {
  editingAgenda.value = null;
  agendaFormError.value = "";
  Object.assign(agendaForm, {
    title: "",
    pic: props.div ? props.div.coordinator || "" : "",
    type_event: "event",
    allowed: "publik",
    status: "Mendatang",
    description: "",
  });
  showAgendaForm.value = true;
}

function openEditAgenda(ag) {
  editingAgenda.value = ag;
  agendaFormError.value = "";
  Object.assign(agendaForm, {
    title: ag.title || "",
    pic: ag.pic || "",
    type_event: ag.type_event || "event",
    allowed: ag.allowed || "publik",
    status: ag.status || "Mendatang",
    description: ag.description || "",
  });
  showAgendaForm.value = true;
}

async function saveAgenda() {
  if (!validateAgendaForm()) return;

  const payload = {
    title: agendaForm.title.trim(),
    pic: agendaForm.pic.trim(),
    type_event: agendaForm.type_event,
    allowed: agendaForm.allowed,
    status: agendaForm.status,
    description: agendaForm.description?.trim() || "",
    division: props.div.id,
  };

  if (editingAgenda.value) {
    try {
      if (editingAgenda.value.id) {
        await updateEvent(editingAgenda.value.id, payload);
      }

      Object.assign(editingAgenda.value, payload);
    } catch (error) {
      console.error("UPDATE EVENT:", error);
      return;
    }
  } else {
    try {
      const res = await createEvent(payload);

      console.log("CREATE EVENT RESPONSE:", res);

      const created = res?.data?.data ?? res?.data ?? res;

      if (!created?.id) {
        agendaFormError.value =
          "Event berhasil dibuat tetapi ID dari database tidak ditemukan.";
        return;
      }

      const newAgenda = normalizeAgenda({
        ...created,
        id: created.id,
        timetables: created.timetables ?? [],
      });

      props.div.agendaList.push(newAgenda);

      console.log("EVENT ID DB:", created.id);
    } catch (error) {
      console.error("CREATE EVENT ERROR:", error);
      console.error("STATUS:", error.response?.status);
      console.error("DATA:", error.response?.data);

      agendaFormError.value =
        error.response?.data?.message || "Gagal membuat event.";

      return;
    }
  }

  showAgendaForm.value = false;
}

async function deleteAgendaItem(ag) {
  if (!confirm(`Hapus agenda "${ag.title}"?`)) return;
  try {
    if (ag.id && ag.id < 1000) await deleteEvent(ag.id);
  } catch (err) {
    console.warn(err);
  }
  props.div.agendaList = props.div.agendaList.filter((item) => item !== ag);
  syncTimetableList();
}

/* ── Tab: Proker (Work Program) Management ───────────────────────────────
   Kolom form disesuaikan dengan tabel `workprogram`: name, allowed, pic,
   status, progress. Tidak ada field tanggal di sini — jadwal pelaksanaan
   dikelola lewat tab Jadwal (timetable). */
const showProkerForm = ref(false);
const editingProker = ref(null);
const prokerFormError = ref("");
const prokerForm = reactive({
  name: "",
  allowed: "publik",
  pic: "",
  status: "Perencanaan",
  progress: 0,
});

function validateProkerForm() {
  const missing = [];
  if (!prokerForm.name.trim()) missing.push("Nama Proker");
  if (!prokerForm.allowed) missing.push("Hak Akses");
  if (!prokerForm.pic.trim()) missing.push("PIC");
  if (!prokerForm.status) missing.push("Status");

  if (missing.length) {
    prokerFormError.value = `Lengkapi kolom berikut: ${missing.join(", ")}.`;
    return false;
  }
  if (
    prokerForm.progress === null ||
    prokerForm.progress === undefined ||
    prokerForm.progress < 0 ||
    prokerForm.progress > 100
  ) {
    prokerFormError.value = "Progress harus berupa angka antara 0 - 100.";
    return false;
  }
  prokerFormError.value = "";
  return true;
}

function openAddProker() {
  editingProker.value = null;
  prokerFormError.value = "";
  Object.assign(prokerForm, {
    name: "",
    allowed: "publik",
    pic: props.div ? props.div.coordinator || "" : "",
    status: "Perencanaan",
    progress: 0,
  });
  showProkerForm.value = true;
}

function openEditProker(pr) {
  editingProker.value = pr;
  prokerFormError.value = "";
  Object.assign(prokerForm, {
    name: pr.name || "",
    allowed: pr.allowed || "publik",
    pic: pr.pic || "",
    status: pr.status || "Perencanaan",
    progress: pr.progress || 0,
  });
  showProkerForm.value = true;
}

async function saveProker() {
  if (!validateProkerForm()) return;

  const payload = {
    name: prokerForm.name.trim(),
    allowed: prokerForm.allowed,
    pic: prokerForm.pic.trim(),
    status: prokerForm.status,
    progress: Number(prokerForm.progress) || 0,
  };

  if (editingProker.value) {
    try {
      if (editingProker.value.id) {
        await updateWorkProgram(editingProker.value.id, payload);
      }

      Object.assign(editingProker.value, payload);
    } catch (error) {
      console.error("UPDATE WORKPROGRAM:", error);
      console.error("STATUS:", error.response?.status);
      console.error("DATA:", error.response?.data);

      prokerFormError.value =
        error.response?.data?.message || "Gagal memperbarui program kerja.";

      return;
    }
  } else {
    try {
      const res = await addWorkProgram(props.div.id, payload);

      console.log("CREATE WORKPROGRAM RESPONSE:", res);

      // Ambil data yang benar-benar dikembalikan backend
      const created = res?.data?.data ?? res?.data ?? res;

      console.log("WORKPROGRAM CREATED:", created);

      // WAJIB dapat ID dari database
      if (!created?.id) {
        prokerFormError.value =
          "Program kerja berhasil dibuat tetapi ID dari database tidak ditemukan.";
        return;
      }

      const newProker = normalizeProker({
        ...created,
        id: created.id,
        timetables: created.timetables ?? [],
      });

      props.div.prokerList.push(newProker);

      console.log("WORKPROGRAM ID DB:", created.id);
    } catch (error) {
      console.error("CREATE WORKPROGRAM ERROR:", error);
      console.error("STATUS:", error.response?.status);
      console.error("DATA:", error.response?.data);

      prokerFormError.value =
        error.response?.data?.message || "Gagal membuat program kerja.";

      return;
    }
  }

  showProkerForm.value = false;
}

async function deleteProkerItem(pr) {
  if (!confirm(`Hapus proker "${pr.name}"?`)) return;
  try {
    if (pr.id && pr.id < 1000) await deleteWorkProgram(pr.id);
  } catch (err) {
    console.warn(err);
  }
  props.div.prokerList = props.div.prokerList.filter((item) => item !== pr);
  syncTimetableList();
}

/* ── Tab: Timetable (Jadwal) Management ──────────────────────────────────
   CRUD jadwal berdiri sendiri, tidak lagi dibuat otomatis saat Agenda atau
   Proker ditambahkan.

   PENTING soal kompatibilitas API: `timetableForm.source_type` HARUS tetap
   bernilai "Agenda" atau "Proker" persis seperti sebelumnya, karena inilah
   yang dikirim ke add_timetable/update_timetable & dipakai untuk mencari
   target list (agendaList/prokerList). Pemisahan Event vs Meeting hanya
   dilakukan lewat field tambahan `agenda_kind` yang murni dipakai untuk
   memfilter pilihan "Nama Agenda/Rapat" di frontend, dan SENGAJA dibuang
   sebelum payload dikirim ke API (lihat saveTimetable). */
function syncTimetableList() {
  props.div.timetableList = buildTimetableList(
    props.div.agendaList,
    props.div.prokerList,
  );
}

// Wrapper di atas getSourceOptions bawaan: untuk sumber "Proker" perilaku
// persis seperti sebelumnya. Untuk sumber "Agenda", daftar lebih lanjut
// disaring berdasarkan type_event ('event' / 'meeting') milik tiap agenda.
function getFilteredSourceOptions(divObj, formState) {
  if (!divObj) return [];

  if (formState.source_type === "Proker") {
    return getSourceOptionsBase(divObj, "Proker");
  }

  const baseOptions = getSourceOptionsBase(divObj, "Agenda");
  const agendaList = divObj.agendaList || [];
  const wantedKind = formState.agenda_kind === "meeting" ? "meeting" : "event";
  const allowedIds = new Set(
    agendaList
      .filter((ag) => (ag.type_event || "event") === wantedKind)
      .map((ag) => ag.id),
  );

  return baseOptions.filter((opt) => allowedIds.has(opt.id));
}

const showTimetableForm = ref(false);
const editingTimetable = ref(null);
const timetableFormError = ref("");
const timetableForm = reactive({
  source_type: "Agenda", // "Agenda" | "Proker" — jangan diubah nilainya, sesuai kontrak API
  agenda_kind: "event", // "event" | "meeting" — hanya untuk filter tampilan
  source_id: null,
  start_time: "",
  end_time: "",
  location: "",
  status: "publik",
});

function validateTimetableForm() {
  const missing = [];
  if (!timetableForm.source_type) missing.push("Sumber");
  if (!timetableForm.source_id) missing.push("Nama Agenda/Proker");
  if (!timetableForm.start_time) missing.push("Tanggal Mulai");
  if (!timetableForm.status) missing.push("Status");

  if (missing.length) {
    timetableFormError.value = `Lengkapi kolom berikut: ${missing.join(", ")}.`;
    return false;
  }
  timetableFormError.value = "";
  return true;
}

function onTimetableSourceTypeChange() {
  const opts = getFilteredSourceOptions(props.div, timetableForm);
  timetableForm.source_id = opts.length ? opts[0].id : null;
}

function openAddTimetable() {
  editingTimetable.value = null;
  timetableFormError.value = "";

  const agendaList = props.div ? props.div.agendaList : [];
  const defaultSourceType =
    props.div && agendaList.length > 0 ? "Agenda" : "Proker";
  const defaultAgendaKind = agendaList.some(
    (a) => (a.type_event || "event") === "event",
  )
    ? "event"
    : "meeting";

  Object.assign(timetableForm, {
    source_type: defaultSourceType,
    agenda_kind: defaultAgendaKind,
    source_id: null,
    start_time: "",
    end_time: "",
    location: "",
    status: "publik",
  });

  const opts = getFilteredSourceOptions(props.div, timetableForm);
  timetableForm.source_id = opts.length ? opts[0].id : null;
  showTimetableForm.value = true;
}

function openEditTimetable(tt) {
  editingTimetable.value = tt;
  timetableFormError.value = "";

  let agendaKind = "event";
  if (tt.source_type === "Agenda") {
    const relatedAgenda = (props.div.agendaList || []).find(
      (a) => a.id === tt.source_id,
    );
    agendaKind =
      relatedAgenda && relatedAgenda.type_event === "meeting"
        ? "meeting"
        : "event";
  }

  Object.assign(timetableForm, {
    source_type: tt.source_type,
    agenda_kind: agendaKind,
    source_id: tt.source_id,
    start_time: tt.start_time,
    end_time: tt.end_time,
    location: tt.location,
    status: tt.status,
  });
  showTimetableForm.value = true;
}

async function saveTimetable() {
  if (!validateTimetableForm()) return;

  const { agenda_kind, ...payload } = timetableForm;

  const targetList =
    payload.source_type === "Proker"
      ? props.div.prokerList
      : props.div.agendaList;

  const target = targetList.find((item) => item.id === payload.source_id);

  if (!target) {
    timetableFormError.value = "Pilih sumber Agenda/Proker terlebih dahulu.";
    return;
  }

  if (!target.timetables) {
    target.timetables = [];
  }

  if (editingTimetable.value) {
    try {
      const res = await update_timetable(editingTimetable.value.id, payload);

      console.log("UPDATE TIMETABLE:", res);

      Object.assign(editingTimetable.value.raw, {
        start_time: payload.start_time,
        end_time: payload.end_time,
        location: payload.location,
        status: payload.status,
      });
    } catch (error) {
      console.error("UPDATE TIMETABLE ERROR:", error);
      console.error("STATUS:", error.response?.status);
      console.error("DATA:", error.response?.data);
      return;
    }
  } else {
    try {
      // JANGAN BUAT id Date.now()
      // ID harus berasal dari database
      const res = await add_timetable(payload);

      console.log("ADD TIMETABLE RESPONSE:", res);

      // Sesuaikan dengan bentuk response API
      const created = res?.data?.data ?? res?.data ?? res;

      if (!created?.id) {
        console.error("Response timetable tidak memiliki ID:", res);

        timetableFormError.value =
          "Jadwal berhasil diproses tetapi ID timetable dari server tidak ditemukan.";

        return;
      }

      const newTimetable = {
        id: created.id,
        start_time: created.start_time ?? payload.start_time,
        end_time: created.end_time ?? payload.end_time,
        location: created.location ?? payload.location,
        status: created.status ?? payload.status,
        source_id: payload.source_id,
        source_type: payload.source_type,
        documents: created.documents ?? [],
      };

      console.log("ID TIMETABLE DARI DB:", created.id);
      console.log("TIMETABLE BARU:", newTimetable);

      target.timetables.push(newTimetable);
    } catch (error) {
      console.error("ADD TIMETABLE ERROR:", error);
      console.error("STATUS:", error.response?.status);
      console.error("DATA:", error.response?.data);
      console.error("URL:", error.config?.url);

      timetableFormError.value =
        error.response?.data?.message || "Gagal menambahkan jadwal.";

      return;
    }
  }

  syncTimetableList();
  showTimetableForm.value = false;
}

async function deleteTimetableItem(tt) {
  if (!confirm(`Hapus jadwal untuk "${tt.source_name}"?`)) return;
  const targetList =
    tt.source_type === "Proker" ? props.div.prokerList : props.div.agendaList;
  const target = targetList.find((item) => item.id === tt.source_id);
  if (target && target.timetables) {
    delete_timetable(tt.id);
    target.timetables = target.timetables.filter((t) => t.id !== tt.id);
  }
  syncTimetableList();
}

/* ── Sub-modal: Dokumen per Jadwal ────────────────────────────────────
   Setiap timetable (tt.raw) menyimpan array `documents` sesuai struktur
   dari API: { id, documentable_type, documentable_id, file_path, name,
   note, type_documents, created_at, updated_at }.

   type_documents disesuaikan persis dengan enum kolom di tabel
   `documents`: 'file' | 'pict' | 'note' (sebelumnya sempat memakai nilai
   'link' yang TIDAK ADA di enum database — itulah yang bikin select-nya
   "ngaco"). */
const showDocumentsPanel = ref(false);
const activeTimetableForDocs = ref(null);

const showDocumentForm = ref(false);
const editingDocument = ref(null);
const documentFormError = ref("");
const documentForm = reactive({
  name: "",
  type_documents: "file",
  file_path: "",
  note: "",
});

function documentTypeLabel(type) {
  const map = { file: "File", pict: "Gambar", note: "Catatan" };
  return map[type] || "File";
}
function documentTypeBadgeClass(type) {
  const map = {
    file: "badge-soft-primary",
    pict: "badge-soft-info",
    note: "badge-soft-warning",
  };
  return map[type] || "badge-soft-primary";
}
function documentTypeIcon(type) {
  const map = { file: "bi-file-earmark", pict: "bi-image", note: "bi-sticky" };
  return map[type] || "bi-file-earmark";
}

function validateDocumentForm() {
  const missing = [];
  if (!documentForm.name.trim()) missing.push("Nama Dokumen");
  if (!documentForm.type_documents) missing.push("Tipe Dokumen");

  if (documentForm.type_documents === "note") {
    if (!documentForm.note.trim()) missing.push("Isi Catatan");
  } else if (!documentForm.file_path.trim()) {
    missing.push(
      documentForm.type_documents === "pict"
        ? "Link/Path Gambar"
        : "Path / Nama File",
    );
  }

  if (missing.length) {
    documentFormError.value = `Lengkapi kolom berikut: ${missing.join(", ")}.`;
    return false;
  }
  documentFormError.value = "";
  return true;
}

function openDocumentsPanel(tt) {
  if (!tt.raw.documents) tt.raw.documents = [];
  activeTimetableForDocs.value = tt;
  showDocumentsPanel.value = true;
}

function closeDocumentsPanel() {
  showDocumentsPanel.value = false;
  activeTimetableForDocs.value = null;
}

function openAddDocument() {
  editingDocument.value = null;
  documentFormError.value = "";
  Object.assign(documentForm, {
    name: "",
    type_documents: "file",
    file_path: "",
    note: "",
  });
  showDocumentForm.value = true;
}

function openEditDocument(doc) {
  editingDocument.value = doc;
  documentFormError.value = "";
  Object.assign(documentForm, {
    name: doc.name,
    type_documents: doc.type_documents || "file",
    file_path: doc.file_path || "",
    note: doc.note || "",
  });
  showDocumentForm.value = true;
}

async function saveDocument() {
  if (!validateDocumentForm()) return;
  if (!activeTimetableForDocs.value) return;

  const tt = activeTimetableForDocs.value;
  if (!tt.raw.documents) tt.raw.documents = [];
  const payload = {
    name: documentForm.name.trim(),
    type_documents: documentForm.type_documents,
    file_path:
      documentForm.type_documents === "note"
        ? ""
        : documentForm.file_path.trim(),
    note: documentForm.note?.trim() || "",
  };

  if (editingDocument.value) {
    try {
      if (editingDocument.value.id && editingDocument.value.id < 1000) {
        await updateTimetableDocument(editingDocument.value.id, payload);
      }
    } catch (err) {
      console.warn(err);
    }
    Object.assign(editingDocument.value, payload);
  } else {
    let newId = null;
    try {
      const res = await addTimetableDocument(tt.id, payload);
      if (res && res.data && res.data.id) newId = res.data.id;
    } catch (err) {
      console.log("DATA BACKEND:", err.response?.data);
      console.log("MESSAGE:", err.response?.data?.message);
    }
    if (!newId) newId = Date.now();
    tt.raw.documents.push({
      id: newId,
      documentable_type: "App\\Models\\timetable",
      documentable_id: tt.id,
      ...payload,
    });
  }
  showDocumentForm.value = false;
}

async function deleteDocumentItem(doc) {
  if (!activeTimetableForDocs.value) return;
  if (!confirm(`Hapus dokumen "${doc.name}"?`)) return;
  const tt = activeTimetableForDocs.value;
  try {
    if (doc.id && doc.id < 1000) await deleteTimetableDocument(doc.id);
  } catch (err) {
    console.log("DATA BACKEND:", err.response?.data);
    console.log("MESSAGE:", err.response?.data?.message);
  }
  tt.raw.documents = tt.raw.documents.filter((d) => d !== doc);
}
</script>

<style scoped>
/* ── Accent tokens, driven by the division's own color ─────────────────── */
.division-modal {
  border-radius: 20px;
  overflow: hidden;
}

.division-header {
  background: var(--accent-soft);
}

.division-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent);
  color: #fff;
  font-size: 1.3rem;
}

.admin-badge {
  font-size: 0.72rem;
}

/* ── Tabs ────────────────────────────────────────────────────────────── */
.tabs-bar {
  background: #f8fafc;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.tab-pill {
  border: none;
  border-radius: 999px;
  padding: 0.55rem 1.1rem;
  font-weight: 600;
  font-size: 0.9rem;
  color: #64748b;
  background: transparent;
  display: inline-flex;
  align-items: center;
  transition:
    background 0.15s ease,
    color 0.15s ease,
    box-shadow 0.15s ease;
}

.tab-pill:hover:not(.active) {
  background: #fff;
  color: var(--accent);
}

.tab-pill.active {
  background: var(--accent);
  color: #fff;
  box-shadow: 0 6px 14px -6px var(--accent);
}

.tab-count {
  margin-left: 0.4rem;
  background: rgba(255, 255, 255, 0.35);
  border-radius: 999px;
  padding: 0.05rem 0.5rem;
  font-size: 0.72rem;
}

.tab-pill:not(.active) .tab-count {
  background: rgba(0, 0, 0, 0.06);
  color: #475569;
}

/* ── Shared form control styling (applies to slotted inputs too) ───────── */
.form-control,
.form-select,
.input-group .form-control {
  border-radius: 12px;
}

.input-group > .form-control:first-child {
  border-radius: 12px 0 0 12px;
}

.input-group > .btn:last-child {
  border-radius: 0 12px 12px 0;
}

.info-card {
  background: rgba(0, 0, 0, 0.02);
  border-radius: 16px;
}

/* ── Textarea catatan dokumen, dibuat lebih nyaman untuk mengetik ──────── */
.document-note-textarea {
  font-size: 0.92rem;
  line-height: 1.6;
  padding: 0.85rem 1rem;
  resize: vertical;
  min-height: 60px;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.document-note-textarea:focus {
  border-color: var(--accent, #2563eb);
  box-shadow: 0 0 0 0.2rem rgba(37, 99, 235, 0.12);
}

.document-note-cell {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  max-width: 220px;
}

/* ── Empty states ────────────────────────────────────────────────────── */
.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  border-radius: 16px;
  background: #f8fafc;
  border: 1px dashed rgba(0, 0, 0, 0.08);
  color: #64748b;
}

/* ── Soft badges (replaces harsh solid Bootstrap colors) ────────────────── */
.badge-soft {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 0.28rem 0.65rem;
  font-size: 0.75rem;
  font-weight: 600;
}
.badge-soft-primary {
  background: #eff6ff;
  color: #2563eb;
}
.badge-soft-success {
  background: #f0fdf4;
  color: #15803d;
}
.badge-soft-warning {
  background: #fefce8;
  color: #a16207;
}
.badge-soft-danger {
  background: #fef2f2;
  color: #b91c1c;
}
.badge-soft-info {
  background: #ecfeff;
  color: #0e7490;
}
.badge-soft-secondary {
  background: #f1f5f9;
  color: #475569;
}

/* ── Table row / icon button polish ─────────────────────────────────────── */
.table-hover > tbody > tr:hover {
  background: rgba(0, 0, 0, 0.015);
}

.icon-btn {
  width: 30px;
  height: 30px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
