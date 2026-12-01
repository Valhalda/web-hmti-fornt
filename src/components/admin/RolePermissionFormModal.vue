<template>
  <div class="modal-backdrop-custom" @click.self="$emit('close')">
    <div class="modal-box card border-0 shadow-lg">
      <div class="card-body p-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0">
            {{ isEdit ? "Edit Permission" : "Tambah Permission" }}
          </h5>
          <button class="btn-close" @click="$emit('close')"></button>
        </div>

        <form @submit.prevent="submitForm">
          <div class="mb-3">
            <label class="form-label small fw-semibold">Role</label>
            <select v-model="form.role_id" class="form-select" required>
              <option :value="null" disabled>Pilih role</option>
              <option v-for="r in roles" :key="r.id" :value="r.id">
                {{ r.name }}
              </option>
            </select>
          </div>

          <div class="mb-3">
            <label class="form-label small fw-semibold"
              >Management (Menu)</label
            >
            <select v-model="form.management" class="form-select" required>
              <option value="" disabled>Pilih menu</option>
              <option value="workprogram">Work Programs</option>
              <option value="event">Event</option>
            </select>
          </div>

          <div class="mb-3">
            <label class="form-label small fw-semibold">Jenis</label>
            <select v-model="form.jenis" class="form-select" required>
              <option value="" disabled>Pilih jenis</option>
              <option value="division">Division</option>
              <option value="costum">Costum</option>
            </select>
            <div class="form-text">
              <span v-if="form.jenis === 'division'">
                Jenis "division" tidak butuh assign tambahan.
              </span>
              <span v-else-if="form.jenis === 'costum'">
                Jenis "costum" perlu di-assign ke divisi tertentu di bawah.
              </span>
            </div>
          </div>

          <!-- Muncul HANYA kalau jenis = costum -->
          <div class="mb-3" v-if="form.jenis === 'costum'">
            <label class="form-label small fw-semibold">Assign ke Divisi</label>
            <select
              v-model="form.permissionable_id"
              class="form-select"
              required
            >
              <option :value="null" disabled>Pilih divisi</option>
              <option v-for="d in divisions" :key="d.id" :value="d.id">
                {{ d.name }}
              </option>
            </select>
            <div class="form-text">
              Data divisi diambil dari data yang sama dengan tab User (tidak
              fetch ulang ke API).
            </div>
          </div>

          <div class="mb-1">
            <label class="form-label small fw-semibold d-block">Actions</label>
            <div class="d-flex gap-4 flex-wrap action-switch-group">
              <div
                class="form-check form-switch ps-0"
                v-for="opt in actionOptions"
                :key="opt.value"
              >
                <label class="action-switch-label" :for="'action-' + opt.value">
                  <input
                    :id="'action-' + opt.value"
                    class="form-check-input"
                    type="checkbox"
                    role="switch"
                    :value="opt.value"
                    v-model="selectedActions"
                  />
                  <span>{{ opt.label }}</span>
                </label>
              </div>
            </div>
            <div class="form-text" v-if="selectedActions.length === 0">
              Pilih minimal satu action.
            </div>
          </div>

          <div class="d-flex justify-content-end gap-2 mt-4">
            <button
              type="button"
              class="btn btn-outline-secondary rounded-pill"
              @click="$emit('close')"
            >
              Batal
            </button>
            <button
              type="submit"
              class="btn btn-primary rounded-pill fw-semibold"
              :disabled="saving || selectedActions.length === 0"
            >
              <span
                v-if="saving"
                class="spinner-border spinner-border-sm me-1"
              ></span>
              {{ isEdit ? "Simpan Perubahan" : "Tambah Permission" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
// NOTE: createRolePermission & updateRolePermission belum ada di
// services/api.js. Contoh implementasi ada di services/api-additions.js.
import { createRolePermission, updateRolePermission } from "@/services/api";

const props = defineProps({
  permission: { type: Object, default: null },
  roles: { type: Array, default: () => [] },
  divisions: { type: Array, default: () => [] },
  // Role aktif saat modal dibuka dari dalam slide-down sebuah role,
  // supaya dropdown Role otomatis ke-set (tapi tetap bisa diganti user).
  defaultRoleId: { type: [Number, String], default: null },
});
const emit = defineEmits(["close", "saved"]);

const isEdit = computed(() => !!props.permission);
const saving = ref(false);

const actionOptions = [
  { value: "C", label: "Create" },
  { value: "R", label: "Read" },
  { value: "U", label: "Update" },
  { value: "D", label: "Delete" },
];

const form = reactive({
  role_id: props.permission?.role_id ?? props.defaultRoleId ?? null,
  management: props.permission?.management || "",
  jenis: props.permission?.jenis || "",
  permissionable_id: props.permission?.permissionable_id ?? null,
});

// Kolom `actions` di DB adalah varchar(20) → di form dipecah jadi array
// (di-render sebagai toggle switch), lalu di-gabung lagi jadi string
// ("C,R,U,D") saat submit.
const selectedActions = ref(
  props.permission?.actions
    ? String(props.permission.actions)
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean)
    : [],
);

async function submitForm() {
  saving.value = true;
  try {
    const payload = {
      role_id: form.role_id,
      management: form.management,
      jenis: form.jenis,
      // permissionable_type/id HANYA diisi kalau jenis = "costum".
      // Kalau jenis = "division", sengaja dikosongkan (lihat catatan
      // di services/api-additions.js soal asumsi ini).
      permissionable_type: form.jenis === "costum" ? "Division" : null,
      permissionable_id:
        form.jenis === "costum" ? form.permissionable_id : null,
      actions: selectedActions.value.join(","),
    };

    const result = isEdit.value
      ? await updateRolePermission(props.permission.id, payload)
      : await createRolePermission(payload);
    const saved = result?.data || result;
    emit("saved", saved);
  } catch (err) {
    console.warn("Gagal menyimpan role permission:", err);
    alert(err?.response?.data?.message || "Gagal menyimpan data permission.");
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.modal-backdrop-custom {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1055;
  padding: 1rem;
}
.modal-box {
  width: 100%;
  max-width: 560px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 16px;
}

/* Toggle switch untuk Actions (C/R/U/D) */
.action-switch-group .form-check {
  min-height: auto;
}
.action-switch-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  margin: 0;
  font-size: 0.9rem;
  font-weight: 500;
}
.action-switch-label input.form-check-input {
  width: 2.4em;
  height: 1.3em;
  cursor: pointer;
  margin: 0;
}
</style>
