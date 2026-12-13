const $ = (sel, root = document) => root.querySelector(sel);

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
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");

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

  window.matchMedia("(min-width: 1024px)").addEventListener("change", (event) => {
    if (event.matches && sidebar.classList.contains("is-open")) setOpen(false);
  });
}

const STORAGE_KEY = "siakad.krs.v1";
const IPK = 3.64;
const DAY_INDEX = { Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5 };
const MS_DAY = 86400000;

const STUDENT = {
  nama: "Aurora Putri",
  nim: "21120120130106"
};

const DEFAULT_CODES = ["SI501", "SI502", "SI503", "SI504", "SI505", "SI506", "SI507", "SI508"];

const COURSES = [
  { code: "SI501", name: "Pemrograman Web Lanjut", sks: 3, type: "Wajib", day: "Senin", start: "08:00", end: "10:30", room: "R.301", lecturer: "Ari Yuliani, S.Kom., M.Kom.", tone: "blue", icon: "code-2" },
  { code: "SI502", name: "Basis Data Terdistribusi", sks: 3, type: "Wajib", day: "Senin", start: "13:00", end: "15:30", room: "Lab Basis Data", lecturer: "Safarudin, S.Kom.", tone: "green", icon: "database" },
  { code: "SI503", name: "Analisis Algoritma", sks: 3, type: "Wajib", day: "Selasa", start: "08:00", end: "10:30", room: "R.204", lecturer: "Lala Septi, M.Kom.", tone: "red", icon: "git-branch" },
  { code: "SI504", name: "Jaringan Komputer Lanjut", sks: 3, type: "Wajib", day: "Rabu", start: "10:00", end: "12:30", room: "Lab Jaringan", lecturer: "Budi Santoso, S.T.", tone: "yellow", icon: "wifi" },
  { code: "SI505", name: "Sistem Terdistribusi", sks: 3, type: "Wajib", day: "Kamis", start: "08:00", end: "10:30", room: "R.302", lecturer: "Rina Kartika, M.T.", tone: "blue", icon: "server" },
  { code: "SI506", name: "Desain Antarmuka Pengguna", sks: 3, type: "Wajib", day: "Kamis", start: "13:00", end: "15:30", room: "R.105", lecturer: "Dewi Anggraini, M.Kom.", tone: "red", icon: "pen-tool" },
  { code: "SI507", name: "Bahasa Inggris Teknis", sks: 2, type: "Wajib", day: "Jumat", start: "08:00", end: "09:40", room: "R.201", lecturer: "Lafata, S.Pd.", tone: "green", icon: "languages" },
  { code: "SI508", name: "Etika Profesi", sks: 2, type: "Wajib", day: "Jumat", start: "10:00", end: "11:40", room: "R.203", lecturer: "Aira Kimi, M.Kom.", tone: "yellow", icon: "scale" },
  { code: "SI509", name: "Machine Learning", sks: 3, type: "Pilihan", day: "Selasa", start: "13:00", end: "15:30", room: "R.205", lecturer: "Aira Kimi, M.Kom.", tone: "blue", icon: "brain" },
  { code: "SI510", name: "Komputasi Awan", sks: 3, type: "Pilihan", day: "Rabu", start: "08:00", end: "10:30", room: "Lab Jaringan", lecturer: "Budi Santoso, S.T.", tone: "green", icon: "cloud" },
  { code: "SI511", name: "Manajemen Proyek TI", sks: 2, type: "Pilihan", day: "Jumat", start: "13:00", end: "14:40", room: "R.201", lecturer: "Dewi Anggraini, M.Kom.", tone: "red", icon: "clipboard-list" }
];

const COURSE_MAP = new Map(COURSES.map((course) => [course.code, course]));

const ASSIGNMENTS = [
  { title: "Tugas Besar: Landing Page Produk", course: "Pemrograman Web Lanjut", offsetDays: 2 },
  { title: "Laporan Praktikum: Analisis Jaringan", course: "Jaringan Komputer Lanjut", offsetDays: 5 },
  { title: "Kuis: Analisis Algoritma", course: "Analisis Algoritma", offsetDays: 8 }
];

const ICONS = {
  "code-2": '<path d="m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  "git-branch": '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 8.5v7M8.5 18h3a4 4 0 0 0 4-4v-3.5"/>',
  wifi: '<path d="M2.5 9a15 15 0 0 1 19 0M5.5 12.5a10 10 0 0 1 13 0M8.5 16a5.5 5.5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  "pen-tool": '<path d="m12 19 7-7 3 3-7 7-3-3Z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5Z"/><path d="m2 2 7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
  languages: '<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>',
  scale: '<path d="M12 3v18M7 21h10M5 7h14"/><path d="m5 7-3 6a3 3 0 0 0 6 0L5 7ZM19 7l-3 6a3 3 0 0 0 6 0l-3-6Z"/>',
  brain: '<path d="M9.5 4A3 3 0 0 0 6.6 5.6 3 3 0 0 0 4.5 8.5c0 .8.3 1.5.8 2a3 3 0 0 0 0 4.5 3 3 0 0 0 4.2 3.4A2.5 2.5 0 0 0 12 20.5V4.8A2.5 2.5 0 0 0 9.5 4Z"/><path d="M14.5 4A3 3 0 0 1 17.4 5.6 3 3 0 0 1 19.5 8.5c0 .8-.3 1.5-.8 2a3 3 0 0 1 0 4.5 3 3 0 0 1-4.2 3.4A2.5 2.5 0 0 1 12 20.5"/>',
  cloud: '<path d="M17.5 19a4.5 4.5 0 0 0 .5-9 6 6 0 0 0-11.6 1.6A4 4 0 0 0 7 19h10.5Z"/>',
  "clipboard-list": '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M8 11h8M8 15h5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric"
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long"
});

const decimalFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

function svgIcon(name, size) {
  const path = ICONS[name] ?? ICONS["code-2"];
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function timeToMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function formatTime(time) {
  return time.replace(":", ".");
}

function initials(name) {
  const words = String(name).split(",")[0].trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((word) => word[0]).join("").toUpperCase() || "DS";
}

function greetingFor(date) {
  const hour = date.getHours();
  if (hour >= 4 && hour <= 10) return "Selamat pagi";
  if (hour >= 11 && hour <= 14) return "Selamat siang";
  if (hour >= 15 && hour <= 17) return "Selamat sore";
  return "Selamat malam";
}

function readKrs() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return { codes: [...DEFAULT_CODES], error: false };

    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.codes)) {
      return { codes: [...DEFAULT_CODES], error: false };
    }

    const codes = [...new Set(parsed.codes.filter((code) => typeof code === "string" && COURSE_MAP.has(code)))];
    return { codes, error: false };
  } catch {
    return { codes: [...DEFAULT_CODES], error: true };
  }
}

function nextClasses(courses, now) {
  const today = startOfDay(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return courses.map((course) => {
    const dayIndex = DAY_INDEX[course.day];
    if (!dayIndex) return null;

    let offset = (dayIndex - now.getDay() + 7) % 7;
    let date = addDays(today, offset);

    if (offset === 0 && timeToMinutes(course.start) <= nowMinutes) {
      date = addDays(date, 7);
    }

    return { course, date, start: timeToMinutes(course.start) };
  })
    .filter(Boolean)
    .sort((a, b) => a.date - b.date || a.start - b.start)
    .slice(0, 3);
}

function courseCard(item) {
  const { course, date } = item;
  return `
    <article class="dash-class" role="listitem">
      <div class="course-card">
        <div class="cover cover--${course.tone}" aria-hidden="true">${svgIcon(course.icon, 44)}</div>
        <div class="course-card__body">
          <h3 class="course-card__title">${escapeHtml(course.name)}</h3>
          <p class="meta">${svgIcon("calendar", 16)}<span>${dateFormatter.format(date)}</span></p>
          <p class="meta">${svgIcon("clock", 16)}<span>${formatTime(course.start)}\u2013${formatTime(course.end)} WIB</span></p>
          <div class="divider"></div>
          <div class="lecturer">
            <span class="avatar avatar--sm" aria-hidden="true">${escapeHtml(initials(course.lecturer))}</span>
            <span>
              <span class="lecturer__name">${escapeHtml(course.lecturer)}</span>
              <span class="lecturer__role">Dosen</span>
            </span>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderNextClasses(courses, now) {
  const track = $("#class-track");
  const empty = $("#next-class-empty");
  if (!track || !empty) return;

  const items = courses.length ? nextClasses(courses, now) : [];

  if (!items.length) {
    track.replaceChildren();
    track.hidden = true;
    empty.hidden = false;
    return;
  }

  track.hidden = false;
  empty.hidden = true;
  track.innerHTML = items.map(courseCard).join("");
}

function renderProfile(courses) {
  const sks = courses.reduce((total, course) => total + course.sks, 0);
  const sksEl = $("#profile-sks");
  const ipkEl = $("#profile-ipk");
  if (sksEl) sksEl.textContent = String(sks);
  if (ipkEl) ipkEl.textContent = decimalFormatter.format(IPK);
}

function relativeDeadline(deadline, today) {
  const diff = Math.round((startOfDay(deadline) - today) / MS_DAY);
  if (diff === 0) return "Hari ini";
  if (diff === 1) return "Besok";
  return `${diff} hari lagi`;
}

function renderAssignments(now) {
  const list = $("#task-list");
  if (!list) return;

  const today = startOfDay(now);
  const weekStart = addDays(today, -((now.getDay() + 6) % 7));
  const groups = new Map([[0, []], [1, []]]);

  ASSIGNMENTS.forEach((task) => {
    const deadline = addDays(today, task.offsetDays);
    const week = Math.floor((startOfDay(deadline) - weekStart) / MS_DAY / 7);
    const group = week === 0 ? 0 : 1;
    groups.get(group).push({ ...task, deadline });
  });

  list.innerHTML = [...groups.entries()].map(([week, items]) => {
    const title = week === 0 ? "Minggu Ini" : "Minggu Depan";
    const emptyCopy = week === 0 ? "Tidak ada tugas minggu ini." : "Tidak ada tugas minggu depan.";
    const rows = items.length
      ? `<ul class="dash-task-list">${items
        .sort((a, b) => a.deadline - b.deadline)
        .map((task) => `
          <li class="dash-task">
            <span class="dash-task__icon" aria-hidden="true">${svgIcon("clipboard-list", 18)}</span>
            <div class="dash-task__body">
              <p class="dash-task__title">${escapeHtml(task.title)}</p>
              <p class="dash-task__course">${escapeHtml(task.course)}</p>
              <p class="dash-task__deadline">${svgIcon("calendar", 14)}<span>${shortDateFormatter.format(task.deadline)}, ${relativeDeadline(task.deadline, today)}</span></p>
            </div>
          </li>
        `)
        .join("")}</ul>`
      : `<p class="dash-task-group__empty">${emptyCopy}</p>`;

    return `
      <div class="dash-task-group">
        <h3 class="dash-task-group__title">${title}</h3>
        ${rows}
      </div>
    `;
  }).join("");
}

function setupCarousel() {
  const track = $("#class-track");
  const prev = $("#prev-class");
  const next = $("#next-class");
  if (!track || !prev || !next) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const step = () => {
    const card = track.querySelector(".dash-class");
    if (!card) return track.clientWidth;
    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap) || 0;
    return card.getBoundingClientRect().width + gap;
  };

  const sync = () => {
    const max = track.scrollWidth - track.clientWidth;
    const edge = parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
    const overflow = max > 1;
    prev.disabled = !overflow || track.scrollLeft <= edge + 1;
    next.disabled = !overflow || track.scrollLeft >= max - 1;
  };

  const scroll = (direction) => {
    track.scrollBy({
      left: direction * step(),
      behavior: reduceMotion.matches ? "auto" : "smooth"
    });
  };

  prev.addEventListener("click", () => scroll(-1));
  next.addEventListener("click", () => scroll(1));
  track.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync);
  document.fonts?.ready.then(sync);

  sync();
}

function initDashboard() {
  const now = new Date();
  const { codes, error } = readKrs();
  const courses = codes.map((code) => COURSE_MAP.get(code)).filter(Boolean);

  const title = $("#hero-title");
  if (title) title.textContent = `${greetingFor(now)}, Aurora`;

  const notice = $("#krs-notice");
  if (notice) notice.hidden = !error;

  const name = $("#profile-name");
  const nim = $(".dash-profile__nim");
  if (name) name.textContent = STUDENT.nama;
  if (nim) nim.textContent = STUDENT.nim;

  renderNextClasses(courses, now);
  renderProfile(courses);
  renderAssignments(now);
  setupCarousel();
}

initShell();
initDashboard();
