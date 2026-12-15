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
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("is-visible"));
  setTimeout(() => {
    toast.classList.remove("is-visible");
    setTimeout(() => toast.remove(), 200);
  }, 3200);
}

// Data demo fiktif dari DESAIN.md
const GRADES = [[1, "SI101", "Pengantar Ilmu Komputer", 3, "A"], [1, "SI102", "Algoritma dan Pemrograman", 3, "A"], [1, "SI103", "Matematika Diskrit", 3, "AB"], [1, "SI104", "Bahasa Indonesia", 2, "A"], [1, "SI105", "Pengantar Sistem Informasi", 3, "AB"], [1, "SI106", "Pendidikan Agama", 2, "A"], [1, "SI107", "Bahasa Inggris I", 2, "B"], [2, "SI201", "Struktur Data", 3, "A"], [2, "SI202", "Basis Data", 3, "AB"], [2, "SI203", "Sistem Operasi", 3, "B"], [2, "SI204", "Statistika dan Probabilitas", 3, "AB"], [2, "SI205", "Bahasa Inggris II", 2, "A"], [2, "SI206", "Kewarganegaraan", 2, "A"], [2, "SI207", "Praktikum Basis Data", 1, "A"], [3, "SI301", "Pemrograman Berorientasi Objek", 3, "A"], [3, "SI302", "Jaringan Komputer", 3, "AB"], [3, "SI303", "Analisis dan Perancangan Sistem", 3, "A"], [3, "SI304", "Interaksi Manusia dan Komputer", 3, "AB"], [3, "SI305", "Matematika Lanjut", 3, "B"], [3, "SI306", "Praktikum Pemrograman Web", 2, "A"], [3, "SI307", "Technopreneurship", 2, "AB"], [4, "SI401", "Pemrograman Web", 3, "A"], [4, "SI402", "Sistem Basis Data Lanjut", 3, "AB"], [4, "SI403", "Rekayasa Perangkat Lunak", 3, "A"], [4, "SI404", "Keamanan Informasi", 3, "B"], [4, "SI405", "Kecerdasan Buatan", 3, "AB"], [4, "SI406", "Praktikum Jaringan", 2, "A"], [4, "SI407", "Metodologi Penelitian", 2, "B"]];
const BOBOT = { A: 4, AB: 3.5, B: 3, BC: 2.5, C: 2, D: 1, E: 0 };
const TONE = { A: "success", AB: "info", B: "info", BC: "warning", C: "warning", D: "danger", E: "danger" };
const angka = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function hitung(rows) {
  const sks = rows.reduce((t, r) => t + r[3], 0);
  const mutu = rows.reduce((t, r) => t + r[3] * BOBOT[r[4]], 0);
  return { sks, mutu, indeks: sks ? mutu / sks : 0 };
}

function render(smt) {
  const rows = smt ? GRADES.filter((r) => r[0] === smt) : GRADES;
  const total = hitung(rows);
  $("#isi").innerHTML = rows.map(([s, kode, nama, sks, nilai]) => `<tr><td>${s}</td><td>${kode}</td><td>${nama}</td>
    <td class="table__num">${sks}</td><td><span class="pill pill--${TONE[nilai]}">${nilai}</span></td>
    <td class="table__num">${angka.format(BOBOT[nilai])}</td><td class="table__num">${angka.format(sks * BOBOT[nilai])}</td></tr>`).join("")
    || '<tr><td colspan="7">Belum ada nilai untuk semester ini. Pilih tab lain.</td></tr>';
  $("#f-sks").textContent = total.sks;
  $("#f-label").textContent = smt ? "IPS" : "IPK";
  $("#f-indeks").textContent = angka.format(total.indeks);
  $("#f-mutu").textContent = angka.format(total.mutu);
}

function initNilai() {
  const semua = hitung(GRADES);
  $("#ipk").textContent = angka.format(semua.indeks);
  $("#sks").textContent = semua.sks;
  $("#predikat").textContent = "Sangat Memuaskan";

  const tabs = $$(".tab");
  const pilih = (tab) => {
    tabs.forEach((t) => {
      const aktif = t === tab;
      t.classList.toggle("is-active", aktif);
      t.setAttribute("aria-selected", String(aktif));
      t.tabIndex = aktif ? 0 : -1;
    });
    $("#panel").setAttribute("aria-labelledby", tab.id);
    render(Number(tab.dataset.smt));
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => pilih(tab));
    tab.addEventListener("keydown", (e) => {
      const geser = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!geser) return;
      const next = tabs[(i + geser + tabs.length) % tabs.length];
      next.focus();
      pilih(next);
    });
  });
  $(".nilai-print").addEventListener("click", () => window.print());
  render(0);
}

initShell();
initNilai();
