import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

// ── Supabase Client ───────────────────────────────────────────────────────────
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string
);

// ── Helper ─────────────────────────────────────────────────────────────────────
function formatRupiah(angka: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(angka);
}
function hariIni() { return new Date().toISOString().split("T")[0]; }
function duaHariLagi() {
  const d = new Date(); d.setDate(d.getDate() + 2);
  return d.toISOString().split("T")[0];
}
// Ambil nilai dari kolom yang mungkin punya nama berbeda
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ambil(obj: any, ...keys: string[]): any {
  for (const k of keys) if (obj[k] !== undefined) return obj[k];
  return undefined;
}

// ── Component: ModalKonfirmasi ────────────────────────────────────────────────
function ModalKonfirmasi({ nama, onYa, onTidak }: { nama: string; onYa: () => void; onTidak: () => void }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ background: "white", borderRadius: "12px", padding: "28px 24px", maxWidth: "360px", width: "90%", boxShadow: "0 8px 32px rgba(0,0,0,0.18)", textAlign: "center" }}>
        <div style={{ fontSize: "40px", marginBottom: "12px" }}>🗑️</div>
        <h3 style={{ margin: "0 0 8px", fontSize: "18px", color: "#1a1a1a" }}>Hapus Pelanggan?</h3>
        <p style={{ margin: "0 0 24px", fontSize: "14px", color: "#555" }}>
          Apakah kamu yakin ingin menghapus <strong style={{ color: "#dc3545" }}>"{nama}"</strong>?<br />
          Data yang dihapus tidak bisa dikembalikan.
        </p>
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={onTidak} style={{ flex: 1, padding: "11px", borderRadius: "8px", border: "1px solid #ddd", background: "white", color: "#333", fontWeight: "bold", cursor: "pointer", fontSize: "14px" }}>Batal</button>
          <button onClick={onYa}    style={{ flex: 1, padding: "11px", borderRadius: "8px", border: "none", background: "#dc3545", color: "white", fontWeight: "bold", cursor: "pointer", fontSize: "14px" }}>Ya, Hapus</button>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TAB PELANGGAN
// ══════════════════════════════════════════════════════════════════════════════

function TambahPelangganForm({ onTambah }: { onTambah: () => void }) {
  const [namaBaru, setNamaBaru] = useState("");
  const [loading, setLoading]   = useState(false);
  const [pesan, setPesan]       = useState("");

  async function tambah() {
    if (!namaBaru.trim()) { setPesan("⚠️ Nama tidak boleh kosong!"); return; }
    setLoading(true); setPesan("");
    const { error } = await supabase.from("pelanggan").insert([{ nama_pelanggan: namaBaru.trim() }]);
    if (error) { setPesan("❌ Gagal: " + error.message); }
    else { setPesan("✅ Pelanggan berhasil ditambahkan!"); setNamaBaru(""); onTambah(); }
    setLoading(false);
  }

  return (
    <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "8px", marginTop: "20px", backgroundColor: "#f9f9f9" }}>
      <h2 style={{ fontSize: "18px", marginTop: "0" }}>➕ Tambah Pelanggan Baru</h2>
      <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Nama Pelanggan:</label>
      <input type="text" placeholder="Ketik nama pelanggan..." value={namaBaru}
        onChange={(e) => setNamaBaru(e.target.value)} onKeyDown={(e) => e.key === "Enter" && tambah()}
        style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }} />
      {pesan && (
        <div style={{ padding: "10px", marginBottom: "15px", borderRadius: "4px", fontSize: "14px", background: pesan.startsWith("✅") ? "#d4edda" : "#fff3cd" }}>{pesan}</div>
      )}
      <button onClick={tambah} disabled={loading}
        style={{ background: loading ? "#aaa" : "#28a745", color: "white", padding: "12px", width: "100%", border: "none", borderRadius: "5px", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer" }}>
        {loading ? "Menyimpan..." : "Tambah Pelanggan"}
      </button>
    </div>
  );
}

function PelangganCard({ nomor, nama, onHapus, onEdit }: {
  nomor: number; nama: string;
  onHapus: (n: string) => void;
  onEdit: (lama: string, baru: string) => Promise<void>;
}) {
  const [modeEdit, setModeEdit]           = useState(false);
  const [namaBaru, setNamaBaru]           = useState(nama);
  const [loadingEdit, setLoadingEdit]     = useState(false);
  const [showModal, setShowModal]         = useState(false);
  const [loadingHapus, setLoadingHapus]   = useState(false);

  async function simpanEdit() {
    if (!namaBaru.trim() || namaBaru.trim() === nama) { setModeEdit(false); setNamaBaru(nama); return; }
    setLoadingEdit(true);
    await onEdit(nama, namaBaru.trim());
    setLoadingEdit(false); setModeEdit(false);
  }
  async function konfirmasiHapus() {
    setShowModal(false); setLoadingHapus(true);
    await onHapus(nama);
    setLoadingHapus(false);
  }

  return (
    <>
      {showModal && <ModalKonfirmasi nama={nama} onYa={konfirmasiHapus} onTidak={() => setShowModal(false)} />}
      <div style={{ background: "#e6f2ff", padding: "10px 14px", borderRadius: "5px", marginBottom: "10px", display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontWeight: "bold", minWidth: "28px" }}>#{nomor}</span>
        {modeEdit ? (
          <>
            <input autoFocus value={namaBaru} onChange={(e) => setNamaBaru(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && simpanEdit()}
              style={{ flex: 1, padding: "6px 8px", borderRadius: "4px", border: "1px solid #0056b3", fontSize: "14px" }} />
            <button onClick={simpanEdit} disabled={loadingEdit}
              style={{ background: "#0056b3", color: "white", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "13px" }}>
              {loadingEdit ? "..." : "Simpan"}
            </button>
            <button onClick={() => { setModeEdit(false); setNamaBaru(nama); }}
              style={{ background: "#6c757d", color: "white", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "13px" }}>
              Batal
            </button>
          </>
        ) : (
          <>
            <span style={{ flex: 1, fontSize: "14px" }}>{nama}</span>
            <button onClick={() => setModeEdit(true)}
              style={{ background: "#ffc107", color: "#333", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "13px" }}>
              ✏️ Edit
            </button>
            <button onClick={() => setShowModal(true)} disabled={loadingHapus}
              style={{ background: "#dc3545", color: "white", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "13px" }}>
              {loadingHapus ? "..." : "🗑️ Hapus"}
            </button>
          </>
        )}
      </div>
    </>
  );
}

function TabPelanggan() {
  const [list, setList]         = useState<{ nama_pelanggan: string }[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError]       = useState("");
  const [pesan, setPesan]       = useState("");
  const [reload, setReload]     = useState(0);
  const refresh = () => setReload((r) => r + 1);

  useEffect(() => {
    (async () => {
      setFetching(true); setError("");
      const { data, error } = await supabase.from("pelanggan").select("nama_pelanggan");
      if (error) setError("Gagal memuat data: " + error.message);
      else setList(data ?? []);
      setFetching(false);
    })();
  }, [reload]);

  async function handleEdit(namaLama: string, namaBaru: string) {
    setPesan("");
    const { error } = await supabase.from("pelanggan").update({ nama_pelanggan: namaBaru }).eq("nama_pelanggan", namaLama);
    if (error) setPesan("❌ Gagal mengubah: " + error.message);
    else { setPesan("✅ Nama berhasil diubah!"); refresh(); }
  }
  async function handleHapus(nama: string) {
    setPesan("");
    const { error } = await supabase.from("pelanggan").delete().eq("nama_pelanggan", nama);
    if (error) setPesan("❌ Gagal menghapus: " + error.message);
    else { setPesan("✅ Pelanggan berhasil dihapus!"); refresh(); }
  }

  return (
    <div>
      <TambahPelangganForm onTambah={refresh} />
      <div style={{ marginTop: "30px" }}>
        <h2 style={{ fontSize: "18px" }}>👥 Daftar Pelanggan</h2>
        {pesan && (
          <div style={{ padding: "10px", marginBottom: "12px", borderRadius: "4px", fontSize: "14px", background: pesan.startsWith("✅") ? "#d4edda" : "#f8d7da" }}>{pesan}</div>
        )}
        {fetching && <p style={{ color: "#888", fontSize: "14px" }}>Memuat data...</p>}
        {!fetching && error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}
        {!fetching && !error && list.length === 0 && <p style={{ color: "#888", fontSize: "14px" }}>Belum ada data pelanggan.</p>}
        {!fetching && !error && list.map((p, i) => (
          <PelangganCard key={p.nama_pelanggan + i} nomor={i + 1} nama={p.nama_pelanggan} onEdit={handleEdit} onHapus={handleHapus} />
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TAB TRANSAKSI
// ══════════════════════════════════════════════════════════════════════════════

function TabTransaksi() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pelangganList, setPelangganList] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [jasaList, setJasaList]           = useState<any[]>([]);
  const [loadingData, setLoadingData]     = useState(true);
  const [errorData, setErrorData]         = useState("");

  const [selectedPelanggan, setSelectedPelanggan] = useState("");
  const [selectedJasaIdx, setSelectedJasaIdx]     = useState<number | "">("");
  const [berat, setBerat]                         = useState("");
  const [loading, setLoading]                     = useState(false);
  const [pesan, setPesan]                         = useState("");

  // ── FETCH dropdown data ──────────────────────────────────────────────────
  useEffect(() => {
    async function fetchDropdowns() {
      setLoadingData(true);
      setErrorData("");

      const [resPelanggan, resJasa] = await Promise.all([
        supabase.from("pelanggan").select("*"),
        supabase.from("jasa").select("*"),
      ]);

      if (resPelanggan.error) {
        setErrorData("Gagal load pelanggan: " + resPelanggan.error.message);
      } else {
        setPelangganList(resPelanggan.data ?? []);
      }

      if (resJasa.error) {
        setErrorData((prev) => prev + " | Gagal load jasa: " + resJasa.error.message);
      } else {
        setJasaList(resJasa.data ?? []);
      }

      setLoadingData(false);
    }
    fetchDropdowns();
  }, []);

  // ── Hitung total harga otomatis ──────────────────────────────────────────
  const jasaTerpilih = selectedJasaIdx !== "" ? jasaList[selectedJasaIdx as number] : null;
  const hargaPerKg   = jasaTerpilih
    ? (ambil(jasaTerpilih, "harga_jasa", "harga", "price") ?? 0)
    : 0;
  const beratAngka   = parseFloat(berat) || 0;
  const totalHarga   = hargaPerKg * beratAngka;

  // ── Nama tampilan di dropdown jasa ──────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function labelJasa(j: any) {
    const nama  = ambil(j, "nama_jasa", "nama", "name") ?? "Jasa";
    const harga = ambil(j, "harga_jasa", "harga", "price") ?? 0;
    return `${nama} — ${formatRupiah(harga)}/kg`;
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function labelPelanggan(p: any) {
    return ambil(p, "nama_pelanggan", "nama", "name") ?? JSON.stringify(p);
  }

  // ── Submit ───────────────────────────────────────────────────────────────
  async function simpanTransaksi() {
    if (!selectedPelanggan || selectedJasaIdx === "" || !berat || beratAngka <= 0) {
      setPesan("⚠️ Semua field wajib diisi dengan benar!"); return;
    }

    const namaJasa = jasaTerpilih
      ? (ambil(jasaTerpilih, "nama_jasa", "nama", "name") ?? "")
      : "";
    const idJasa   = jasaTerpilih
      ? (ambil(jasaTerpilih, "id", "id_jasa") ?? null)
      : null;

    setLoading(true); setPesan("");
    const { error } = await supabase.from("transaksi").insert([{
      nama_pelanggan:       selectedPelanggan,
      id_jasa:              idJasa,
      nama_jasa:            namaJasa,
      berat:                beratAngka,
      total_harga:          totalHarga,
      id_admin:             1,
      tgl_masuk:            hariIni(),
      tgl_selesai_estimasi: duaHariLagi(),
    }]);

    if (error) {
      setPesan("❌ Gagal menyimpan: " + error.message);
    } else {
      setPesan("✅ Transaksi berhasil disimpan!");
      setSelectedPelanggan(""); setSelectedJasaIdx(""); setBerat("");
    }
    setLoading(false);
  }

  // ── Render ───────────────────────────────────────────────────────────────
  if (loadingData) return <p style={{ color: "#888", fontSize: "14px", marginTop: "24px" }}>Memuat data...</p>;

  return (
    <div>
      {errorData && (
        <div style={{ marginTop: "16px", padding: "12px", background: "#f8d7da", borderRadius: "6px", fontSize: "13px", color: "#721c24" }}>
          ❌ {errorData}
        </div>
      )}

      <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "8px", marginTop: "20px", backgroundColor: "#f9f9f9" }}>
        <h2 style={{ fontSize: "18px", marginTop: "0" }}>🧾 Transaksi Baru</h2>

        {/* Pilih Pelanggan */}
        <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Pilih Pelanggan:</label>
        <select
          value={selectedPelanggan}
          onChange={(e) => setSelectedPelanggan(e.target.value)}
          style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
        >
          <option value="">-- Pilih Pelanggan --</option>
          {pelangganList.map((p, i) => (
            <option key={i} value={labelPelanggan(p)}>{labelPelanggan(p)}</option>
          ))}
        </select>

        {/* Pilih Paket Jasa */}
        <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Pilih Paket Jasa:</label>
        <select
          value={selectedJasaIdx}
          onChange={(e) => setSelectedJasaIdx(e.target.value !== "" ? Number(e.target.value) : "")}
          style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
        >
          <option value="">-- Pilih Paket Jasa --</option>
          {jasaList.map((j, i) => (
            <option key={i} value={i}>{labelJasa(j)}</option>
          ))}
        </select>

        {/* Berat Cucian */}
        <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Berat Cucian (Kg):</label>
        <input
          type="number" placeholder="Misal: 3" value={berat} min="0"
          onChange={(e) => setBerat(e.target.value)}
          style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
        />

        {/* Total Harga — hitung otomatis */}
        <div style={{ background: totalHarga > 0 ? "#e6f2ff" : "#f0f0f0", border: "1px solid #cce0ff", borderRadius: "8px", padding: "12px 15px", marginBottom: "18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "14px", color: "#555" }}>💰 Total Harga:</span>
          <span style={{ fontSize: "22px", fontWeight: "bold", color: totalHarga > 0 ? "#0056b3" : "#aaa" }}>
            {totalHarga > 0 ? formatRupiah(totalHarga) : "—"}
          </span>
        </div>

        {/* Info Tanggal */}
        <div style={{ fontSize: "13px", color: "#777", marginBottom: "18px", lineHeight: "1.7" }}>
          📅 Tanggal masuk: <strong>{hariIni()}</strong><br />
          ⏳ Estimasi selesai: <strong>{duaHariLagi()}</strong>
        </div>

        {pesan && (
          <div style={{ padding: "10px", marginBottom: "15px", borderRadius: "4px", fontSize: "14px", background: pesan.startsWith("✅") ? "#d4edda" : "#fff3cd" }}>{pesan}</div>
        )}

        <button onClick={simpanTransaksi} disabled={loading}
          style={{ background: loading ? "#aaa" : "#0056b3", color: "white", padding: "12px", width: "100%", border: "none", borderRadius: "5px", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer", fontSize: "15px" }}>
          {loading ? "Menyimpan..." : "Simpan Transaksi"}
        </button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// NAVIGASI TAB + HALAMAN UTAMA
// ══════════════════════════════════════════════════════════════════════════════

type Tab = "pelanggan" | "transaksi";

function TabBar({ aktif, onChange }: { aktif: Tab; onChange: (t: Tab) => void }) {
  const tabs: { id: Tab; label: string }[] = [
    { id: "pelanggan", label: "👥 Pelanggan" },
    { id: "transaksi", label: "🧾 Transaksi" },
  ];
  return (
    <div style={{ display: "flex", borderBottom: "2px solid #ddd", marginTop: "20px" }}>
      {tabs.map((t) => (
        <button key={t.id} onClick={() => onChange(t.id)}
          style={{
            flex: 1, padding: "12px", border: "none", background: "none", cursor: "pointer",
            fontSize: "15px", fontWeight: aktif === t.id ? "bold" : "normal",
            color: aktif === t.id ? "#0056b3" : "#666",
            borderBottom: aktif === t.id ? "3px solid #0056b3" : "3px solid transparent",
            marginBottom: "-2px", transition: "all 0.15s",
          }}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

function LaundryDashboard() {
  const [tab, setTab] = useState<Tab>("pelanggan");
  return (
    <div style={{ padding: "20px", fontFamily: "system-ui, sans-serif", maxWidth: "500px", margin: "0 auto" }}>
      <h1 style={{ color: "#0056b3", marginBottom: "0" }}>🧺 Laundry Citra</h1>
      <p style={{ marginTop: "4px", color: "#555" }}>Selamat datang, Kasir!</p>
      <TabBar aktif={tab} onChange={setTab} />
      <div style={{ marginTop: "4px" }}>
        {tab === "pelanggan" && <TabPelanggan />}
        {tab === "transaksi" && <TabTransaksi />}
      </div>
    </div>
  );
}

export default function App() {
  return <LaundryDashboard />;
}
