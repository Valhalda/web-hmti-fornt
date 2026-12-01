<template>
  <div class="modal-backdrop-custom" @click.self="$emit('close')">
    <div class="modal-box card border-0 shadow-lg">
      <div class="card-body p-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0">
            {{ isEdit ? "Edit Role" : "Tambah Role" }}
          </h5>
          <button class="btn-close" @click="$emit('close')"></button>
        </div>

        <form @submit.prevent="submitForm">
          <div class="mb-3">
            <label class="form-label small fw-semibold">Nama Role</label>
            <input
              v-model="form.name"
              type="text"
              class="form-control"
              required
              placeholder="cth. Ketua Divisi"
            />
          </div>

          <div class="form-check form-switch ps-0">
            <label class="admin-switch-label" for="isAdminCheck">
              <input
                id="isAdminCheck"
                v-model="form.is_admin"
                class="form-check-input"
                type="checkbox"
                role="switch"
              />
              <span>Role ini adalah Admin (akses penuh)</span>
            </label>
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
              :disabled="saving"
            >
              <span
                v-if="saving"
                class="spinner-border spinner-border-sm me-1"
              ></span>
              {{ isEdit ? "Simpan Perubahan" : "Tambah Role" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
// NOTE: createRole & updateRole belum ada di services/api.js.
// Contoh implementasi ada di services/api-additions.js.
import { createRole, updateRole } from "@/services/api";

const props = defineProps({
  role: { type: Object, default: null },
});
const emit = defineEmits(["close", "saved"]);

const isEdit = computed(() => !!props.role);
const saving = ref(false);

const form = reactive({
  name: props.role?.name || "",
  is_admin: !!props.role?.is_admin,
});

async function submitForm() {
  saving.value = true;
  try {
    const result = isEdit.value
      ? await updateRole(props.role.id, form)
      : await createRole(form);
    const savedRole = result?.data || result;
    emit("saved", savedRole);
  } catch (err) {
    console.warn("Gagal menyimpan role:", err);
    alert(err?.response?.data?.message || "Gagal menyimpan data role.");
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
  max-width: 480px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 16px;
}

.admin-switch-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  margin: 0;
}
.admin-switch-label input.form-check-input {
  width: 2.4em;
  height: 1.3em;
  cursor: pointer;
  margin: 0;
}
</style>
