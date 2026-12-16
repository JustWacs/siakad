const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function initShell() {
  const sidebar = $("#sidebar");
  const backdrop = $(".backdrop");
  const toggle = $(".topbar__toggle");
  if (!sidebar || !backdrop || !toggle) return;

  let lastFocused = null;

  const setOpen = (open, returnFocus = false) => {
    sidebar.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    document.body.classList.toggle("no-scroll", open);
    toggle.setAttribute("aria-expanded", String(open));

    if (open) {
      lastFocused = document.activeElement;
      sidebar.querySelector(".nav-link")?.focus();
    } else if (returnFocus) {
      (lastFocused ?? toggle).focus();
    }
  };

  toggle.addEventListener("click", () => {
    setOpen(!sidebar.classList.contains("is-open"));
  });
  backdrop.addEventListener("click", () => setOpen(false, true));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
      setOpen(false, true);
    }
  });
}

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("is-visible"));
  setTimeout(() => {
    toast.classList.remove("is-visible");
    setTimeout(() => toast.remove(), 200);
  }, 3200);
}

const STORAGE_KEY = "siakad.profil.v1";

const DEFAULT_PROFILE = {
  email: "aurora.putri@student.ac.id",
  telepon: "081234567890",
  alamat: "Jl. Melati No. 12, Semarang",
  tanggalLahir: "2003-03-14",
  jenisKelamin: "Perempuan"
};

let savedProfile = { ...DEFAULT_PROFILE };

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      savedProfile = { ...DEFAULT_PROFILE };
      return;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      savedProfile = { ...DEFAULT_PROFILE };
      return;
    }

    savedProfile = {
      email: typeof parsed.email === "string" ? parsed.email : DEFAULT_PROFILE.email,
      telepon: typeof parsed.telepon === "string" ? parsed.telepon : DEFAULT_PROFILE.telepon,
      alamat: typeof parsed.alamat === "string" ? parsed.alamat : DEFAULT_PROFILE.alamat,
      tanggalLahir: typeof parsed.tanggalLahir === "string" ? parsed.tanggalLahir : DEFAULT_PROFILE.tanggalLahir,
      jenisKelamin: parsed.jenisKelamin === "Laki-laki" || parsed.jenisKelamin === "Perempuan"
        ? parsed.jenisKelamin
        : DEFAULT_PROFILE.jenisKelamin
    };
  } catch {
    savedProfile = { ...DEFAULT_PROFILE };
  }
}

function getFormValues() {
  return {
    email: $("#input-email").value.trim(),
    telepon: $("#input-telepon").value.trim(),
    tanggalLahir: $("#input-tgl-lahir").value,
    jenisKelamin: $("#input-gender").value,
    alamat: $("#input-alamat").value.trim()
  };
}

function hasUnsavedChanges() {
  const current = getFormValues();
  return (
    current.email !== savedProfile.email ||
    current.telepon !== savedProfile.telepon ||
    current.tanggalLahir !== savedProfile.tanggalLahir ||
    current.jenisKelamin !== savedProfile.jenisKelamin ||
    current.alamat !== savedProfile.alamat
  );
}

function updateActionButtons() {
  const changed = hasUnsavedChanges();
  const saveBtn = $("#btn-save-profil");
  const cancelBtn = $("#btn-cancel-profil");
  if (saveBtn) saveBtn.disabled = !changed;
  if (cancelBtn) cancelBtn.disabled = !changed;
}

function setFieldError(inputEl, errorEl, isValid, message) {
  if (!inputEl || !errorEl) return;
  if (isValid) {
    inputEl.removeAttribute("aria-invalid");
    errorEl.hidden = true;
  } else {
    inputEl.setAttribute("aria-invalid", "true");
    if (message) errorEl.textContent = message;
    errorEl.hidden = false;
  }
}

function clearAllErrors() {
  setFieldError($("#input-email"), $("#error-email"), true);
  setFieldError($("#input-telepon"), $("#error-telepon"), true);
  setFieldError($("#input-tgl-lahir"), $("#error-tgl-lahir"), true);
  setFieldError($("#input-gender"), $("#error-gender"), true);
  setFieldError($("#input-alamat"), $("#error-alamat"), true);
}

function populateForm(data) {
  $("#input-email").value = data.email;
  $("#input-telepon").value = data.telepon;
  $("#input-tgl-lahir").value = data.tanggalLahir;
  $("#input-gender").value = data.jenisKelamin;
  $("#input-alamat").value = data.alamat;
  clearAllErrors();
  updateActionButtons();
}

function validateForm() {
  const values = getFormValues();
  let isFormValid = true;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const emailValid = emailRegex.test(values.email);
  setFieldError($("#input-email"), $("#error-email"), emailValid, "Format email belum benar.");
  if (!emailValid) isFormValid = false;

  const phoneRegex = /^08\d{8,11}$/;
  const phoneValid = phoneRegex.test(values.telepon);
  setFieldError($("#input-telepon"), $("#error-telepon"), phoneValid, "Nomor telepon harus diawali 08 (10-13 digit angka).");
  if (!phoneValid) isFormValid = false;

  const todayStr = new Date().toISOString().split("T")[0];
  const dateValid = Boolean(values.tanggalLahir) && values.tanggalLahir <= todayStr;
  setFieldError($("#input-tgl-lahir"), $("#error-tgl-lahir"), dateValid, "Tanggal lahir tidak boleh di masa depan.");
  if (!dateValid) isFormValid = false;

  const genderValid = values.jenisKelamin === "Perempuan" || values.jenisKelamin === "Laki-laki";
  setFieldError($("#input-gender"), $("#error-gender"), genderValid, "Pilih jenis kelamin.");
  if (!genderValid) isFormValid = false;

  const alamatValid = values.alamat.length >= 10;
  setFieldError($("#input-alamat"), $("#error-alamat"), alamatValid, "Alamat wajib diisi minimal 10 karakter.");
  if (!alamatValid) isFormValid = false;

  return isFormValid;
}

function initTabs() {
  const tabList = $(".tabs[role='tablist']");
  const tabs = $$(".tab[role='tab']", tabList);
  const panels = [$("#panel-pribadi"), $("#panel-akademik")];
  if (!tabList || tabs.length === 0) return;

  const activateTab = (tab, moveFocus = false) => {
    for (const item of tabs) {
      const isSelected = item === tab;
      item.classList.toggle("is-active", isSelected);
      item.setAttribute("aria-selected", String(isSelected));
      item.setAttribute("tabindex", isSelected ? "0" : "-1");
    }

    const targetId = tab.getAttribute("aria-controls");
    for (const panel of panels) {
      if (panel) panel.hidden = panel.id !== targetId;
    }

    if (moveFocus) tab.focus();
  };

  for (const tab of tabs) {
    tab.addEventListener("click", () => activateTab(tab, false));
  }

  tabList.addEventListener("keydown", (event) => {
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex === -1) return;

    let nextIndex = null;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      activateTab(tabs[nextIndex], true);
    }
  });
}

function initForm() {
  const form = $("#profil-form");
  const cancelBtn = $("#btn-cancel-profil");
  if (!form) return;

  const editableFields = [
    $("#input-email"),
    $("#input-telepon"),
    $("#input-tgl-lahir"),
    $("#input-gender"),
    $("#input-alamat")
  ];

  for (const field of editableFields) {
    field?.addEventListener("input", updateActionButtons);
    field?.addEventListener("change", updateActionButtons);
  }

  cancelBtn?.addEventListener("click", () => {
    populateForm(savedProfile);
    showToast("Perubahan dibatalkan.", "success");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm()) {
      showToast("Periksa kembali data yang belum sesuai.", "danger");
      return;
    }

    const updated = getFormValues();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      savedProfile = { ...updated };
      populateForm(savedProfile);
      showToast("Data profil berhasil disimpan.", "success");
    } catch {
      showToast("Gagal menyimpan perubahan profil.", "danger");
    }
  });
}

function initPhotoUpload() {
  const triggerBtn = $("#btn-change-photo");
  const fileInput = $("#photo-input");
  const initialsEl = $("#avatar-initials");
  const previewEl = $("#avatar-preview");
  if (!triggerBtn || !fileInput) return;

  triggerBtn.addEventListener("click", () => fileInput.click());

  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg"];
    if (!allowedTypes.includes(file.type)) {
      showToast("Format foto harus PNG atau JPEG.", "danger");
      fileInput.value = "";
      return;
    }

    const maxSizeBytes = 1024 * 1024;
    if (file.size > maxSizeBytes) {
      showToast("Ukuran foto maksimal 1 MB.", "danger");
      fileInput.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string" && previewEl && initialsEl) {
        previewEl.src = reader.result;
        previewEl.hidden = false;
        initialsEl.hidden = true;
        showToast("Preview foto profil diperbarui.", "success");
      }
    };
    reader.onerror = () => {
      showToast("Gagal membaca file foto.", "danger");
    };
    reader.readAsDataURL(file);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initShell();
  loadProfile();
  populateForm(savedProfile);
  initTabs();
  initForm();
  initPhotoUpload();
});
