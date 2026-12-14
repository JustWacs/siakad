// DATA MATA KULIAH
const daftarMataKuliah = [
    {
        code: "SI501",
        name: "Pemrograman Web Lanjut",
        sks: 3,
        day: "Senin",
        start: "08:00",
        end: "10:30",
        room: "R.301",
        lecturer: "Ari Yuliani, S.Kom., M.Kom."
    },
    {
        code: "SI502",
        name: "Basis Data Terdistribusi",
        sks: 3,
        day: "Senin",
        start: "13:00",
        end: "15:30",
        room: "Lab Basis Data",
        lecturer: "Safarudin, S.Kom."
    },
    {
        code: "SI503",
        name: "Analisis Algoritma",
        sks: 3,
        day: "Selasa",
        start: "08:00",
        end: "10:30",
        room: "R.204",
        lecturer: "Lala Septi, M.Kom."
    },
    {
        code: "SI504",
        name: "Jaringan Komputer Lanjut",
        sks: 3,
        day: "Rabu",
        start: "10:00",
        end: "12:30",
        room: "Lab Jaringan",
        lecturer: "Budi Santoso, S.T."
    },
    {
        code: "SI505",
        name: "Sistem Terdistribusi",
        sks: 3,
        day: "Kamis",
        start: "08:00",
        end: "10:30",
        room: "R.302",
        lecturer: "Rina Kartika, M.T."
    },
    {
        code: "SI506",
        name: "Desain Antarmuka Pengguna",
        sks: 3,
        day: "Kamis",
        start: "13:00",
        end: "15:30",
        room: "R.105",
        lecturer: "Dewi Anggraini, M.Kom."
    },
    {
        code: "SI507",
        name: "Bahasa Inggris Teknis",
        sks: 2,
        day: "Jumat",
        start: "08:00",
        end: "09:40",
        room: "R.201",
        lecturer: "Lafata, S.Pd."
    },
    {
        code: "SI508",
        name: "Etika Profesi",
        sks: 2,
        day: "Jumat",
        start: "10:00",
        end: "11:40",
        room: "R.203",
        lecturer: "Aira Kimi, M.Kom."
    }
];


// DAFTAR HARI
const daftarHari = [
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat"
];


// HARI YANG DIPILIH
let hariDipilih = "Semua";


// FUNGSI MENAMPILKAN JADWAL
function tampilkanJadwal() {

    const kataKunci = document
        .getElementById("cari-jadwal")
        .value.toLowerCase();

    let totalMatkul = 0;
    let totalSKS = 0;

    daftarHari.forEach(hari => {

        const kolom = document.getElementById(
            hari.toLowerCase()
        );

        const isi = kolom.querySelector(".isi-jadwal");

        isi.innerHTML = "";

        // FILTER BERDASARKAN HARI
        const tampilHari =
            hariDipilih === "Semua" ||
            hariDipilih === hari;

        kolom.classList.toggle(
            "tersembunyi",
            !tampilHari
        );

        if (!tampilHari) {
            return;
        }

        // FILTER PENCARIAN
        const jadwalHari = daftarMataKuliah
            .filter(mk => mk.day === hari)
            .filter(mk =>
                mk.name.toLowerCase().includes(kataKunci) ||
                mk.lecturer.toLowerCase().includes(kataKunci) ||
                mk.room.toLowerCase().includes(kataKunci) ||
                mk.code.toLowerCase().includes(kataKunci)
            )
            .sort((a, b) =>
                a.start.localeCompare(b.start)
            );

        if (jadwalHari.length === 0) {
            isi.innerHTML =
                "<p>Tidak ada jadwal ditemukan.</p>";
            return;
        }

        jadwalHari.forEach(mk => {

            const kartu = document.createElement("div");

            kartu.className = "kartu-jadwal";

            kartu.innerHTML = `
                <p class="jam">
                    ${mk.start} - ${mk.end}
                </p>

                <h4>${mk.name}</h4>

                <p>Kode: ${mk.code}</p>
                <p>Ruangan: ${mk.room}</p>
                <p>Dosen: ${mk.lecturer}</p>
                <p>${mk.sks} SKS</p>
            `;

            isi.appendChild(kartu);

            totalMatkul++;
            totalSKS += mk.sks;

        });

    });

    // UPDATE TOTAL MATA KULIAH
    document.getElementById("total-matkul").textContent =
        totalMatkul;

    // UPDATE TOTAL SKS
    document.getElementById("total-sks").textContent =
        totalSKS;
}


// EVENT TOMBOL HARI
document.querySelectorAll(".tombol-hari")
.forEach(tombol => {

    tombol.addEventListener("click", function () {

        // SIMPAN HARI YANG DIPILIH
        hariDipilih = this.dataset.hari;

        // HAPUS WARNA AKTIF DARI SEMUA TOMBOL
        document.querySelectorAll(".tombol-hari")
        .forEach(btn => {
            btn.classList.remove("aktif");
        });

        // AKTIFKAN TOMBOL YANG DIKLIK
        this.classList.add("aktif");

        // TAMPILKAN JADWAL
        tampilkanJadwal();

    });

});


// EVENT PENCARIAN
document.getElementById("cari-jadwal")
.addEventListener("input", function () {

    tampilkanJadwal();

});


// TAMPILKAN SEMUA JADWAL PERTAMA KALI
tampilkanJadwal();

(() => {
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.querySelector(".backdrop");
    const toggle = document.querySelector(".jadwal-menu-toggle");
    const close = document.querySelector(".sidebar__close");
    const header = document.querySelector("header");
    const main = document.querySelector("main");
    if (!sidebar || !backdrop || !toggle) return;

    let lastFocused = null;
    const isOpen = () => sidebar.classList.contains("is-open");

    const setOpen = (open, returnFocus = false) => {
        sidebar.classList.toggle("is-open", open);
        backdrop.classList.toggle("is-open", open);
        document.body.classList.toggle("no-scroll", open);
        if (header) header.inert = open;
        if (main) main.inert = open;
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");

        if (open) {
            lastFocused = document.activeElement;
            sidebar.querySelector(".nav-link")?.focus();
        } else if (returnFocus) {
            (lastFocused ?? toggle).focus();
        }
    };

    toggle.addEventListener("click", () => setOpen(!isOpen()));
    backdrop.addEventListener("click", () => setOpen(false, true));
    close?.addEventListener("click", () => setOpen(false, true));

    sidebar.addEventListener("keydown", (event) => {
        if (event.key !== "Tab" || !isOpen()) return;

        const focusables = [...sidebar.querySelectorAll('a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])')];
        if (!focusables.length) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && isOpen()) setOpen(false, true);
    });

    window.matchMedia("(min-width: 1024px)").addEventListener("change", (event) => {
        if (event.matches && isOpen()) setOpen(false);
    });
})();