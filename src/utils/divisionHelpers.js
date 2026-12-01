// src/utils/divisionHelpers.js
// Kumpulan fungsi bantu untuk normalisasi & transformasi data Divisi.
// Dipakai bersama oleh halaman utama (kelola divisi) dan komponen
// DivisionManageModal.vue, supaya logikanya tidak duplikat di dua tempat.
import { useAuthStore } from "@/stores/auth";

/**
 * Normalisasi satu event/agenda: ambil tanggal & lokasi utama dari
 * timetables[0] (event bisa punya beberapa jadwal, tapi baris tabel
 * Agenda menampilkan jadwal pertama sebagai representasi utama).
 */
export function normalizeAgenda(ev) {
  const timetables = ev.timetables || [];
  const primary = timetables[0] || {};
  return {
    ...ev,
    timetables,
    start_time: primary.start_time || ev.start_time || ev.date || "",
    end_time: primary.end_time || ev.end_time || "",
    location: primary.location || ev.location || "-",
  };
}

/**
 * Normalisasi satu proker: sama seperti agenda, tanggal & lokasi utama
 * diambil dari timetables[0].
 */
export function normalizeProker(pr) {
  const timetables = pr.timetables || [];
  const primary = timetables[0] || {};
  return {
    ...pr,
    timetables,
    date: primary.start_time || pr.date || "",
    end_date: primary.end_time || "",
    location: primary.location || pr.location || "-",
  };
}

/**
 * Gabungkan semua timetable dari agenda + proker jadi satu list untuk
 * tab "Mengelola Jadwal". `raw` menyimpan referensi object timetable ASLI
 * (termasuk field `documents`) supaya edit/delete/dokumen bisa langsung
 * sinkron ke agendaList/prokerList tanpa perlu remap ulang seluruh divisi.
 */
export function buildTimetableList(agendaList, prokerList) {
  const list = [];

  (agendaList || []).forEach((ag) => {
    (ag.timetables || []).forEach((t) => {
      list.push({
        id: t.id,
        source_type: "Agenda",
        source_id: ag.id,
        source_name: ag.title,
        start_time: t.start_time,
        end_time: t.end_time,
        location: t.location,
        status: t.status,
        raw: t,
      });
    });
  });

  (prokerList || []).forEach((pr) => {
    (pr.timetables || []).forEach((t) => {
      list.push({
        id: t.id,
        source_type: "Proker",
        source_id: pr.id,
        source_name: pr.name,
        start_time: t.start_time,
        end_time: t.end_time,
        location: t.location,
        status: t.status,
        raw: t,
      });
    });
  });

  return list.sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
}

/** Mapping satu object divisi mentah dari API menjadi bentuk siap pakai UI. */
export function mapDivisionItem(d) {
  const membersList = (d.members || []).map((m) => ({
    id: m.id,
    name: m.name || m.nama,
    position: m.position || m.jabatan || "Anggota",
    batch: m.batch || m.angkatan || "",
    phone: m.phone || m.no_hp || "",
    email: m.email || "",
    nim: m.nim || "",
  }));

  const agendaList = (d.event || d.events || []).map((ev) =>
    normalizeAgenda(ev),
  );
  const prokerList = (d.work_programs || []).map((pr) => normalizeProker(pr));
  const timetableList = buildTimetableList(agendaList, prokerList);

  return {
    ...d,
    name: d.name || d.nama,
    full_name: d.full_name || d.name,
    coordinator: d.coordinator || d.koordinator || "Belum ada",
    membersList,
    prokerList,
    agendaList,
    timetableList,
  };
}

/** Opsi anggota (untuk dropdown PIC di form Agenda/Proker). */
export function getMemberOptions(div) {
  if (!div) return [];
  const list = [];
  const seen = new Set();

  if (div.coordinator && div.coordinator !== "Belum ada") {
    list.push({ name: div.coordinator, position: "Koordinator Divisi" });
    seen.add(div.coordinator.toLowerCase());
  }

  if (Array.isArray(div.membersList)) {
    div.membersList.forEach((m) => {
      if (m && m.name && !seen.has(m.name.toLowerCase())) {
        list.push({ name: m.name, position: m.position || "Anggota" });
        seen.add(m.name.toLowerCase());
      }
    });
  }

  return list;
}

/** Opsi sumber (Agenda/Proker) untuk form Tambah/Edit Jadwal. */
export function getSourceOptions(div, sourceType) {
  if (!div) return [];
  if (sourceType === "Proker") {
    return (div.prokerList || []).map((pr) => ({ id: pr.id, label: pr.name }));
  }
  return (div.agendaList || []).map((ag) => ({ id: ag.id, label: ag.title }));
}

export function canManage(managements = [], actions = [], resourceId = null) {
  const auth = useAuthStore();
  const data = auth.permissions;
  console.log(data);

  /*
    |--------------------------------------------------------------------------
    | Validasi
    |--------------------------------------------------------------------------
    */
  if (
    !Array.isArray(data) ||
    !Array.isArray(managements) ||
    !Array.isArray(actions)
  ) {
    return false;
  }

  if (data.length === 0 || managements.length === 0 || actions.length === 0) {
    return false;
  }

  /*
    |--------------------------------------------------------------------------
    | Normalisasi management
    |--------------------------------------------------------------------------
    */
  const normalizedManagements = managements.map((value) =>
    String(value).trim().toLowerCase(),
  );

  /*
    |--------------------------------------------------------------------------
    | Mapping action
    |--------------------------------------------------------------------------
    */
  const allowedActions = {
    CREATE: "C",
    READ: "R",
    UPDATE: "U",
    DELETE: "D",

    C: "C",
    R: "R",
    U: "U",
    D: "D",
  };

  const normalizedActions = actions
    .map((value) => String(value).trim().toUpperCase())
    .map((value) => allowedActions[value] ?? null)
    .filter(Boolean);

  if (normalizedActions.length === 0) {
    return false;
  }

  /*
    |--------------------------------------------------------------------------
    | Cek permission
    |--------------------------------------------------------------------------
    */
  return data.some((permission) => {
    if (!permission || typeof permission !== "object") {
      return false;
    }

    /*
        |--------------------------------------------------------------------------
        | 1. Management
        |--------------------------------------------------------------------------
        */
    const management = String(permission.management ?? "")
      .trim()
      .toLowerCase();

    if (!normalizedManagements.includes(management)) {
      return false;
    }

    /*
        |--------------------------------------------------------------------------
        | 2. Action
        |--------------------------------------------------------------------------
        */
    const permissionActions = Array.isArray(permission.actions)
      ? permission.actions
          .map((value) => String(value).trim().toUpperCase())
          .map((value) => allowedActions[value] ?? null)
          .filter(Boolean)
      : [];

    if (
      !permissionActions.some((action) => normalizedActions.includes(action))
    ) {
      return false;
    }

    /*
        |--------------------------------------------------------------------------
        | 3. Resource ID
        |
        | null = tidak perlu cek ID
        |--------------------------------------------------------------------------
        */
    if (resourceId !== null) {
      if (
        permission.permissionable_id === null ||
        permission.permissionable_id === undefined
      ) {
        return false;
      }

      if (Number(permission.permissionable_id) !== Number(resourceId)) {
        return false;
      }
    }

    /*
        |--------------------------------------------------------------------------
        | Permission cocok
        |--------------------------------------------------------------------------
        */
    return true;
  });
}
