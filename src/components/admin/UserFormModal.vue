<template>
  <div class="modal-backdrop-custom" @click.self="$emit('close')">
    <div class="modal-box card border-0 shadow-lg">
      <div class="card-body p-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="fw-bold mb-0">
            {{ isEdit ? "Edit User" : "Tambah User" }}
          </h5>
          <button class="btn-close" @click="$emit('close')"></button>
        </div>

        <form @submit.prevent="submitForm">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label small fw-semibold">NIM</label>
              <input
                v-model="form.nim"
                type="text"
                class="form-control"
                required
              />
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Nama</label>
              <input
                v-model="form.name"
                type="text"
                class="form-control"
                required
              />
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Email</label>
              <input
                v-model="form.email"
                type="email"
                class="form-control"
                required
              />
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">
                Password
                <span v-if="isEdit" class="text-muted fw-normal"
                  >(kosongkan jika tidak diubah)</span
                >
              </label>
              <input
                v-model="form.password"
                type="password"
                class="form-control"
                :required="!isEdit"
                placeholder="••••••••"
              />
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">No. HP</label>
              <input v-model="form.phone" type="text" class="form-control" />
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Angkatan</label>
              <input
                v-model="form.angkatan"
                type="text"
                class="form-control"
                placeholder="cth. 2023"
              />
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Divisi</label>
              <select v-model="form.division" class="form-select" required>
                <option :value="null" disabled>Pilih divisi</option>
                <option v-for="d in divisions" :key="d.id" :value="d.id">
                  {{ d.name }}
                </option>
              </select>
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Sub Divisi</label>
              <input
                v-model="form.sub_divisi"
                type="text"
                class="form-control"
              />
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">Status</label>
              <select v-model="form.status" class="form-select">
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold">
                Jabatan (roles)
                <i
                  class="bi bi-exclamation-circle text-warning ms-1"
                  title="Belum ada API master jabatan, isi manual ID untuk sementara"
                ></i>
              </label>
              <select v-model="form.jabatan" class="form-select">
                <option :value="null" disabled>Pilih jabatan</option>
                <option
                  :value="r.id"
                  v-for="r in rooles"
                  :key="index"
                  value="aktif"
                >
                  {{ r.name }} {{ r.is_admin ? " (Admin)" : "" }}
                </option>
              </select>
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
              :disabled="saving"
            >
              <span
                v-if="saving"
                class="spinner-border spinner-border-sm me-1"
              ></span>
              {{ isEdit ? "Simpan Perubahan" : "Tambah User" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { createUser, updateUser } from "@/services/api";

const props = defineProps({
  user: { type: Object, default: null },
  divisions: { type: Array, default: () => [] },
  roles: { type: Array, default: () => [] },
});
const emit = defineEmits(["close", "saved"]);

console.log("rolesnya");
console.log(props.roles);

const rooles = props.roles;

const isEdit = computed(() => !!props.user);
const saving = ref(false);

const form = reactive({
  nim: props.user?.nim || "",
  name: props.user?.name || "",
  email: props.user?.email || "",
  password: "",
  phone: props.user?.phone || "",
  angkatan: props.user?.angkatan || "",
  division: props.user?.division ?? null,
  sub_divisi: props.user?.sub_divisi || "",
  status: props.user?.status || "aktif",
  jabatan: props.user?.jabatan ?? null,
});

async function submitForm() {
  saving.value = true;
  try {
    const payload = { ...form };
    // Jangan kirim password kosong saat edit
    if (isEdit.value && !payload.password) {
      delete payload.password;
    }

    const result = isEdit.value
      ? await updateUser(props.user.id, payload)
      : await createUser(payload);

    // Asumsi backend mengembalikan objek user langsung, atau { data: user }.
    const savedUser = result?.data || result;
    emit("saved", savedUser);
  } catch (err) {
    console.warn("Gagal menyimpan user:", err);
    alert(err?.response?.data?.message || "Gagal menyimpan data user.");
    console.log("eror nya");
    console.log(err?.response?.data?.errors);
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
  max-width: 640px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 16px;
}
</style>
