const STORAGE_KEY = "alumni_a12";
let alumni = [];
let userRole = ""; // "admin" atau "teman"

// ===== LOGIN SYSTEM =====
window.onload = function () {
  const role = localStorage.getItem("role");
  if (role === "admin" || role === "teman") {
    userRole = role;
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("mainContent").style.display = "block";
    load();
    applyRoleRestrictions();
  } else {
    document.getElementById("loginPage").style.display = "block";
    document.getElementById("mainContent").style.display = "none";
  }
};

function doLogin() {
  const user = document.getElementById("username").value;
  const pass = document.getElementById("password").value;

  if (user === "admin" && pass === "admin123") {
    localStorage.setItem("role", "admin");
    alert("Login sebagai Admin berhasil!");
  } else if (user === "teman" && pass === "teman123") {
    localStorage.setItem("role", "teman");
    alert("Login sebagai Teman berhasil!");
  } else {
    alert("Username atau password salah!");
    return;
  }
  location.reload();
}

function logout() {
  localStorage.removeItem("role");
  alert("Berhasil logout!");
  location.reload();
}

// ===== CRUD ALUMNI =====
function load() {
  const data = localStorage.getItem(STORAGE_KEY);
  alumni = data ? JSON.parse(data) : [];
  renderList();
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(alumni));
  renderList();
}

function renderList() {
  const tbody = document.querySelector("#alumniTable tbody");
  tbody.innerHTML = "";
  const q = document.getElementById("searchInput").value.toLowerCase();

  alumni.forEach((a, i) => {
    if (
      q &&
      !(
        a.nama.toLowerCase().includes(q) ||
        a.tahun.toLowerCase().includes(q) ||
        a.jurusan.toLowerCase().includes(q)
      )
    )
      return;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><img src="${a.foto || "https://via.placeholder.com/60"}" alt="Foto"></td>
      <td>${a.nama}</td>
      <td>${a.tahun}</td>
      <td>${a.jurusan}</td>
      <td>${a.kontak}</td>
      ${
        userRole === "admin"
          ? `<td>
              <button onclick="editAlumni(${i})">Edit</button>
              <button onclick="deleteAlumni(${i})">Hapus</button>
            </td>`
          : "<td>-</td>"
      }
    `;
    tbody.appendChild(tr);
  });
}

function showSection(id) {
  document.getElementById("listSection").style.display = id === "list" ? "block" : "none";
  document.getElementById("addSection").style.display = id === "add" ? "block" : "none";
  document.getElementById("aboutSection").style.display = id === "about" ? "block" : "none";
}

// Tambah atau Simpan Edit
function saveAlumni() {
  const editIndex = document.getElementById("editIndex").value;
  const nama = document.getElementById("nama").value.trim();
  const tahun = document.getElementById("tahun").value.trim();
  const jurusan = document.getElementById("jurusan").value.trim();
  const kontak = document.getElementById("kontak").value.trim();
  const fotoFile = document.getElementById("foto").files[0];

  if (!nama || !tahun) {
    alert("Nama dan tahun wajib diisi!");
    return;
  }

  const finishSave = (fotoBase64) => {
    const data = { nama, tahun, jurusan, kontak, foto: fotoBase64 || "" };
    if (editIndex === "") {
      alumni.push(data);
    } else {
      alumni[editIndex] = data;
      document.getElementById("editIndex").value = "";
    }
    save();
    document.getElementById("addForm").reset();
    showSection("list");
  };

  if (fotoFile) {
    const reader = new FileReader();
    reader.onload = (e) => finishSave(e.target.result);
    reader.readAsDataURL(fotoFile);
  } else {
    const oldFoto = editIndex ? alumni[editIndex].foto : "";
    finishSave(oldFoto);
  }
}

function editAlumni(index) {
  const a = alumni[index];
  document.getElementById("editIndex").value = index;
  document.getElementById("nama").value = a.nama;
  document.getElementById("tahun").value = a.tahun;
  document.getElementById("jurusan").value = a.jurusan;
  document.getElementById("kontak").value = a.kontak;
  showSection("add");
}

function deleteAlumni(index) {
  if (confirm("Yakin mau hapus data ini?")) {
    alumni.splice(index, 1);
    save();
  }
}

// ===== BATAS HAK AKSES =====
function applyRoleRestrictions() {
  const isAdmin = userRole === "admin";

  // tombol tambah hanya admin
  document.getElementById("btnAddMenu").style.display = isAdmin ? "inline-block" : "none";

  // kolom aksi di tabel
  document.getElementById("aksiHeader").style.display = isAdmin ? "" : "none";

  // sembunyikan form tambah untuk teman
  if (!isAdmin) {
    document.getElementById("addSection").style.display = "none";
  }
}
