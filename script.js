
const form = document.getElementById("formKas");
const historyKas = document.getElementById("historyKas");

// Mengambil data yang tersimpan
let dataKas = JSON.parse(
    localStorage.getItem("dataKasOSIS") || "[]"
);

// Format rupiah
function formatRupiah(angka) {
    return "Rp " + angka.toLocaleString("id-ID");
}

// Format tanggal
function formatTanggal(tanggal) {
    const date = new Date(tanggal + "T00:00:00");

    return date.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

// Tanggal hari ini
function tanggalSekarang() {
    const sekarang = new Date();

    const tahun = sekarang.getFullYear();
    const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
    const hari = String(sekarang.getDate()).padStart(2, "0");

    return `${tahun}-${bulan}-${hari}`;
}

document.getElementById("tanggal").value = tanggalSekarang();

document.getElementById("tanggalHariIni").textContent =
    new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Simpan data ke browser
function simpanData() {
    localStorage.setItem(
        "dataKasOSIS",
        JSON.stringify(dataKas)
    );
}

// Tampilkan transaksi
function tampilkanData() {
    historyKas.innerHTML = "";

    let totalMasuk = 0;
    let totalKeluar = 0;
    let saldoBerjalan = 0;

    dataKas.forEach((data, index) => {

        if (data.jenis === "masuk") {
            totalMasuk += data.nominal;
            saldoBerjalan += data.nominal;
        } else {
            totalKeluar += data.nominal;
            saldoBerjalan -= data.nominal;
        }

        const tr = document.createElement("tr");

        const nilai = [
            index + 1,
            formatTanggal(data.tanggal),
            data.keterangan,
            data.jenis === "masuk"
                ? formatRupiah(data.nominal)
                : "-",
            data.jenis === "keluar"
                ? formatRupiah(data.nominal)
                : "-",
            formatRupiah(saldoBerjalan)
        ];

        nilai.forEach((item, i) => {
            const td = document.createElement("td");
            td.textContent = item;

            if (i === 3 && data.jenis === "masuk") {
                td.className = "jenis-masuk";
            }

            if (i === 4 && data.jenis === "keluar") {
                td.className = "jenis-keluar";
            }

            tr.appendChild(td);
        });

        // Tombol hapus
        const tdAksi = document.createElement("td");
        const tombolHapus = document.createElement("button");

        tombolHapus.textContent = "Hapus";
        tombolHapus.className = "btn-hapus";

        tombolHapus.addEventListener("click", function() {
            if (confirm("Yakin ingin menghapus transaksi ini?")) {
                dataKas.splice(index, 1);
                simpanData();
                tampilkanData();
            }
        });

        tdAksi.appendChild(tombolHapus);
        tr.appendChild(tdAksi);

        historyKas.appendChild(tr);
    });

    // Jika belum ada transaksi
    if (dataKas.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");

        td.colSpan = 7;
        td.textContent = "Belum ada transaksi kas OSIS";
        td.style.padding = "25px";

        tr.appendChild(td);
        historyKas.appendChild(tr);
    }

    // Tampilkan rekap
    document.getElementById("totalMasuk").textContent =
        formatRupiah(totalMasuk);

    document.getElementById("totalKeluar").textContent =
        formatRupiah(totalKeluar);

    document.getElementById("saldo").textContent =
        formatRupiah(totalMasuk - totalKeluar);
}

// Tambah transaksi
form.addEventListener("submit", function(e) {
    e.preventDefault();

    const tanggal =
        document.getElementById("tanggal").value;

    const keterangan =
        document.getElementById("keterangan").value.trim();

    const jenis =
        document.getElementById("jenis").value;

    const nominal =
        Number(document.getElementById("nominal").value);

    if (
        !tanggal ||
        !keterangan ||
        !Number.isSafeInteger(nominal) ||
        nominal <= 0
    ) {
        alert("Mohon isi semua data dengan benar!");
        return;
    }

    dataKas.push({
        tanggal: tanggal,
        keterangan: keterangan,
        jenis: jenis,
        nominal: nominal
    });

    simpanData();
    tampilkanData();

    form.reset();

    document.getElementById("tanggal").value =
        tanggalSekarang();

    alert("Transaksi berhasil disimpan!");
});

// Reset semua data
document.getElementById("btnReset").addEventListener("click", function() {

    if (dataKas.length === 0) {
        alert("Belum ada data untuk dihapus!");
        return;
    }

    const yakin = confirm(
        "PERINGATAN! Semua data kas OSIS akan dihapus. Lanjutkan?"
    );

    if (yakin) {
        dataKas = [];

        simpanData();
        tampilkanData();

        alert("Semua data kas berhasil dihapus!");
    }
});

// Jalankan saat website dibuka
tampilkanData();
