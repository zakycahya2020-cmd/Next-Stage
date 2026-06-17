import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

// ── Supabase Client ───────────────────────────────────────────────────────────
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string
);

// ── Types ─────────────────────────────────────────────────────────────────────
type Admin     = { id_admin: number; nama_admin: string; username: string };
type Pelanggan = { id_pelanggan: number; nama_pelanggan: string };
type Jasa      = { id_jasa: number; nama_jasa: string; harga_jasa: number };
type Transaksi = {
  id_transaksi: number;
  id_pelanggan: number;
  id_jasa: number;
  berat: number;
  total_harga: number;
  tgl_masuk: string;
  tgl_selesai_estimasi: string;
  status?: string;
  pelanggan?: { nama_pelanggan: string };
  jasa?: { nama_jasa: string };
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatRupiah(angka: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(angka);
}
function hariIni()    { return new Date().toISOString().split("T")[0]; }
function duaHariLagi() {
  const d = new Date(); d.setDate(d.getDate() + 2);
  return d.toISOString().split("T")[0];
}

// ── Component: ModalKonfirmasi ────────────────────────────────────────────────
function ModalKonfirmasi({ nama, onYa, onTidak }: { nama: string; onYa: () => void; onTidak: () => void }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ background: "white", borderRadius: "12px", padding: "28px 24px", maxWidth: "360px", width: "90%", boxShadow: "0 8px 32px rgba(0,0,0,0.18)", textAlign: "center" }}>
        <div style={{ fontSize: "40px", marginBottom: "12px" }}>🗑️</div>
        <h3 style={{ margin: "0 0 8px", fontSize: "18px", color: "#1a1a1a" }}>Hapus Data?</h3>
        <p style={{ margin: "0 0 24px", fontSize: "14px", color: "#555" }}>
          Apakah kamu yakin ingin menghapus{" "}
          <strong style={{ color: "#dc3545" }}>"{nama}"</strong>?<br />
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
// HALAMAN LOGIN
// ══════════════════════════════════════════════════════════════════════════════

function LoginScreen({ onLogin }: { onLogin: (admin: Admin) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!username || !password) {
      setError("Username dan password wajib diisi!");
      return;
    }
    setLoading(true); setError("");

    const { data, error: err } = await supabase
      .from("admin")
      .select("id_admin, nama_admin, username")
      .eq("username", username)
      .eq("password", password)
      .single();

    setLoading(false);

    if (err || !data) {
      setError("❌ Username atau password salah!");
    } else {
      onLogin(data as Admin);
    }
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#f0f2f5", padding: "20px" }}>
      <div style={{ background: "white", padding: "40px 30px", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", width: "100%", maxWidth: "400px", textAlign: "center" }}>
        <h1 style={{ color: "#0056b3", margin: "0 0 10px", fontSize: "28px" }}>🧺 Laundry Citra</h1>
        <p style={{ color: "#666", marginBottom: "30px", fontSize: "15px" }}>Silakan masuk untuk melanjutkan</p>
        
        {error && (
          <div style={{ background: "#f8d7da", color: "#721c24", padding: "10px", borderRadius: "6px", marginBottom: "20px", fontSize: "14px" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ textAlign: "left" }}>
          <label style={{ display: "block", fontSize: "14px", color: "#333", marginBottom: "6px", fontWeight: "bold" }}>Username</label>
          <input 
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Masukkan username..."
            style={{ width: "100%", padding: "12px", border: "1px solid #ccc", borderRadius: "6px", marginBottom: "20px", boxSizing: "border-box", fontSize: "15px" }}
          />
          
          <label style={{ display: "block", fontSize: "14px", color: "#333", marginBottom: "6px", fontWeight: "bold" }}>Password</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password..."
            style={{ width: "100%", padding: "12px", border: "1px solid #ccc", borderRadius: "6px", marginBottom: "24px", boxSizing: "border-box", fontSize: "15px" }}
          />

          <button 
            type="submit" 
            disabled={loading}
            style={{ width: "100%", padding: "14px", background: loading ? "#aaa" : "#0056b3", color: "white", border: "none", borderRadius: "6px", fontSize: "16px", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer", transition: "background 0.2s" }}
          >
            {loading ? "Memeriksa..." : "Masuk Aplikasi"}
          </button>
        </form>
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
    const { error } = await supabase
      .from("pelanggan")
      .insert([{ nama_pelanggan: namaBaru.trim() }]);
    if (error) { setPesan("❌ Gagal: " + error.message); }
    else { setPesan("✅ Pelanggan berhasil ditambahkan!"); setNamaBaru(""); onTambah(); }
    setLoading(false);
  }

  return (
    <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "8px", marginTop: "20px", backgroundColor: "#f9f9f9" }}>
      <h2 style={{ fontSize: "18px", marginTop: "0" }}>➕ Tambah Pelanggan Baru</h2>
      <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Nama Pelanggan:</label>
      <input
        type="text" placeholder="Ketik nama pelanggan..." value={namaBaru}
        onChange={(e) => setNamaBaru(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && tambah()}
        style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
      />
      {pesan && (
        <div style={{ padding: "10px", marginBottom: "15px", borderRadius: "4px", fontSize: "14px", background: pesan.startsWith("✅") ? "#d4edda" : "#fff3cd" }}>
          {pesan}
        </div>
      )}
      <button onClick={tambah} disabled={loading}
        style={{ background: loading ? "#aaa" : "#28a745", color: "white", padding: "12px", width: "100%", border: "none", borderRadius: "5px", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer" }}>
        {loading ? "Menyimpan..." : "Tambah Pelanggan"}
      </button>
    </div>
  );
}

function PelangganCard({ nomor, pelanggan, onHapus, onEdit }: {
  nomor: number;
  pelanggan: Pelanggan;
  onHapus: (id: number, nama: string) => void;
  onEdit: (id: number, namaBaru: string) => Promise<void>;
}) {
  const [modeEdit, setModeEdit]         = useState(false);
  const [namaBaru, setNamaBaru]         = useState(pelanggan.nama_pelanggan);
  const [loadingEdit, setLoadingEdit]   = useState(false);
  const [showModal, setShowModal]       = useState(false);
  const [loadingHapus, setLoadingHapus] = useState(false);

  async function simpanEdit() {
    if (!namaBaru.trim() || namaBaru.trim() === pelanggan.nama_pelanggan) {
      setModeEdit(false); setNamaBaru(pelanggan.nama_pelanggan); return;
    }
    setLoadingEdit(true);
    await onEdit(pelanggan.id_pelanggan, namaBaru.trim());
    setLoadingEdit(false); setModeEdit(false);
  }
  async function konfirmasiHapus() {
    setShowModal(false); setLoadingHapus(true);
    await onHapus(pelanggan.id_pelanggan, pelanggan.nama_pelanggan);
    setLoadingHapus(false);
  }

  return (
    <>
      {showModal && (
        <ModalKonfirmasi
          nama={pelanggan.nama_pelanggan}
          onYa={konfirmasiHapus}
          onTidak={() => setShowModal(false)}
        />
      )}
      <div style={{ background: "#e6f2ff", padding: "10px 14px", borderRadius: "5px", marginBottom: "10px", display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontWeight: "bold", minWidth: "28px" }}>#{nomor}</span>
        {modeEdit ? (
          <>
            <input autoFocus value={namaBaru}
              onChange={(e) => setNamaBaru(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && simpanEdit()}
              style={{ flex: 1, padding: "6px 8px", borderRadius: "4px", border: "1px solid #0056b3", fontSize: "14px" }}
            />
            <button onClick={simpanEdit} disabled={loadingEdit}
              style={{ background: "#0056b3", color: "white", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "13px" }}>
              {loadingEdit ? "..." : "Simpan"}
            </button>
            <button onClick={() => { setModeEdit(false); setNamaBaru(pelanggan.nama_pelanggan); }}
              style={{ background: "#6c757d", color: "white", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "13px" }}>
              Batal
            </button>
          </>
        ) : (
          <>
            <span style={{ flex: 1, fontSize: "14px" }}>{pelanggan.nama_pelanggan}</span>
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
  const [list, setList]         = useState<Pelanggan[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError]       = useState("");
  const [pesan, setPesan]       = useState("");
  const [reload, setReload]     = useState(0);
  const refresh = () => setReload((r) => r + 1);

  useEffect(() => {
    (async () => {
      setFetching(true); setError("");
      const { data, error } = await supabase
        .from("pelanggan")
        .select("id_pelanggan, nama_pelanggan")
        .order("id_pelanggan", { ascending: true });
      if (error) setError("Gagal memuat data: " + error.message);
      else setList((data as Pelanggan[]) ?? []);
      setFetching(false);
    })();
  }, [reload]);

  async function handleEdit(id: number, namaBaru: string) {
    setPesan("");
    const { error } = await supabase
      .from("pelanggan")
      .update({ nama_pelanggan: namaBaru })
      .eq("id_pelanggan", id);
    if (error) setPesan("❌ Gagal mengubah: " + error.message);
    else { setPesan("✅ Nama berhasil diubah!"); refresh(); }
  }
  async function handleHapus(id: number, nama: string) {
    setPesan("");
    const { error } = await supabase
      .from("pelanggan")
      .delete()
      .eq("id_pelanggan", id);
    if (error) setPesan("❌ Gagal menghapus: " + error.message);
    else { setPesan(`✅ "${nama}" berhasil dihapus!`); refresh(); }
  }

  return (
    <div>
      <TambahPelangganForm onTambah={refresh} />
      <div style={{ marginTop: "30px" }}>
        <h2 style={{ fontSize: "18px" }}>👥 Daftar Pelanggan</h2>
        {pesan && (
          <div style={{ padding: "10px", marginBottom: "12px", borderRadius: "4px", fontSize: "14px", background: pesan.startsWith("✅") ? "#d4edda" : "#f8d7da" }}>
            {pesan}
          </div>
        )}
        {fetching && <p style={{ color: "#888", fontSize: "14px" }}>Memuat data...</p>}
        {!fetching && error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}
        {!fetching && !error && list.length === 0 && <p style={{ color: "#888", fontSize: "14px" }}>Belum ada data pelanggan.</p>}
        {!fetching && !error && list.map((p, i) => (
          <PelangganCard key={p.id_pelanggan} nomor={i + 1} pelanggan={p} onEdit={handleEdit} onHapus={handleHapus} />
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TAB TRANSAKSI
// ══════════════════════════════════════════════════════════════════════════════

function TabTransaksi({ currentAdminId }: { currentAdminId: number }) {
  const [pelangganList, setPelangganList] = useState<Pelanggan[]>([]);
  const [jasaList, setJasaList]           = useState<Jasa[]>([]);
  const [loadingData, setLoadingData]     = useState(true);
  const [errorData, setErrorData]         = useState("");

  const [idPelanggan, setIdPelanggan]   = useState<number | "">("");
  const [idJasa, setIdJasa]             = useState<number | "">("");
  const [berat, setBerat]               = useState("");
  const [loading, setLoading]           = useState(false);
  const [pesan, setPesan]               = useState("");

  useEffect(() => {
    async function fetchDropdowns() {
      setLoadingData(true);
      setErrorData("");

      const [resPelanggan, resJasa] = await Promise.all([
        supabase
          .from("pelanggan")
          .select("id_pelanggan, nama_pelanggan")
          .order("id_pelanggan", { ascending: true }),
        supabase
          .from("jasa")
          .select("id_jasa, nama_jasa, harga_jasa")
          .order("id_jasa", { ascending: true }),
      ]);

      if (resPelanggan.error) setErrorData("Gagal memuat pelanggan: " + resPelanggan.error.message);
      else setPelangganList((resPelanggan.data as Pelanggan[]) ?? []);

      if (resJasa.error) setErrorData((prev) => prev ? prev + " | Gagal memuat jasa: " + resJasa.error!.message : "Gagal memuat jasa: " + resJasa.error!.message);
      else setJasaList((resJasa.data as Jasa[]) ?? []);

      setLoadingData(false);
    }
    fetchDropdowns();
  }, []);

  const jasaTerpilih = jasaList.find((j) => j.id_jasa === idJasa) ?? null;
  const beratAngka   = parseFloat(berat) || 0;
  const totalHarga   = jasaTerpilih ? jasaTerpilih.harga_jasa * beratAngka : 0;

  async function simpanTransaksi() {
    if (!idPelanggan || !idJasa || !berat || beratAngka <= 0) {
      setPesan("⚠️ Semua field wajib diisi dengan benar!"); return;
    }
    setLoading(true); setPesan("");

    const { error } = await supabase.from("transaksi").insert([{
      id_pelanggan:         idPelanggan,
      id_jasa:              idJasa,
      berat:                beratAngka,
      total_harga:          totalHarga,
      id_admin:             currentAdminId, // Otomatis sesuai yang login!
      tgl_masuk:            hariIni(),
      tgl_selesai_estimasi: duaHariLagi(),
    }]);

    if (error) {
      setPesan("❌ Gagal menyimpan: " + error.message);
    } else {
      setPesan("✅ Transaksi berhasil disimpan!");
      setIdPelanggan(""); setIdJasa(""); setBerat("");
    }
    setLoading(false);
  }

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

        <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Pilih Pelanggan:</label>
        <select
          value={idPelanggan}
          onChange={(e) => setIdPelanggan(e.target.value ? Number(e.target.value) : "")}
          style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
        >
          <option value="">-- Pilih Pelanggan --</option>
          {pelangganList.map((p) => (
            <option key={p.id_pelanggan} value={p.id_pelanggan}>{p.nama_pelanggan}</option>
          ))}
        </select>

        <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Pilih Paket Jasa:</label>
        <select
          value={idJasa}
          onChange={(e) => setIdJasa(e.target.value ? Number(e.target.value) : "")}
          style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
        >
          <option value="">-- Pilih Paket Jasa --</option>
          {jasaList.map((j) => (
            <option key={j.id_jasa} value={j.id_jasa}>{j.nama_jasa} — {formatRupiah(j.harga_jasa)}/kg</option>
          ))}
        </select>

        <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Berat Cucian (Kg):</label>
        <input
          type="number" placeholder="Misal: 3" value={berat} min="0"
          onChange={(e) => setBerat(e.target.value)}
          style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
        />

        <div style={{ background: totalHarga > 0 ? "#e6f2ff" : "#f0f0f0", border: "1px solid #cce0ff", borderRadius: "8px", padding: "12px 15px", marginBottom: "18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "14px", color: "#555" }}>💰 Total Harga:</span>
          <span style={{ fontSize: "22px", fontWeight: "bold", color: totalHarga > 0 ? "#0056b3" : "#aaa" }}>
            {totalHarga > 0 ? formatRupiah(totalHarga) : "—"}
          </span>
        </div>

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
// TAB RIWAYAT TRANSAKSI
// ══════════════════════════════════════════════════════════════════════════════

const STATUS_LIST = ["Proses Cuci", "Selesai", "Diambil"] as const;
type StatusValue = typeof STATUS_LIST[number];

function badgeStatus(status?: string): { warna: string; teks: string } {
  const s = (status ?? "Proses Cuci").toLowerCase();
  if (s.includes("diambil")) return { warna: "#6c757d", teks: "📦 Diambil" };
  if (s.includes("selesai")) return { warna: "#28a745", teks: "✅ Selesai" };
  return { warna: "#ffc107", teks: "🔄 Proses Cuci" };
}

function TransaksiCard({ transaksi, onStatusChange, onHapus }: {
  transaksi: Transaksi;
  onStatusChange: (id: number, status: StatusValue) => Promise<void>;
  onHapus: (id: number) => Promise<void>;
}) {
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [loadingHapus, setLoadingHapus]   = useState(false);
  const [konfirmHapus, setKonfirmHapus]   = useState(false);
  const namaPelanggan = transaksi.pelanggan?.nama_pelanggan ?? `ID ${transaksi.id_pelanggan}`;
  const namaJasa      = transaksi.jasa?.nama_jasa ?? `ID ${transaksi.id_jasa}`;
  const currentStatus = (transaksi.status ?? "Proses Cuci") as StatusValue;
  const { warna, teks } = badgeStatus(currentStatus);

  async function ubahStatus(newStatus: StatusValue) {
    if (newStatus === currentStatus) return;
    setLoadingStatus(true);
    await onStatusChange(transaksi.id_transaksi, newStatus);
    setLoadingStatus(false);
  }

  async function konfirmasiHapus() {
    setLoadingHapus(true);
    await onHapus(transaksi.id_transaksi);
    setLoadingHapus(false);
    setKonfirmHapus(false);
  }

  return (
    <div style={{ background: "#fff", border: "1px solid #dde", borderRadius: "8px", padding: "14px", marginBottom: "12px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
        <div>
          <span style={{ fontWeight: "bold", fontSize: "15px" }}>{namaPelanggan}</span>
          <span style={{ marginLeft: "8px", fontSize: "12px", color: "#888" }}>#{transaksi.id_transaksi}</span>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: "bold", padding: "3px 8px", borderRadius: "12px", background: warna, color: warna === "#ffc107" ? "#333" : "white" }}>
            {teks}
          </span>
          <button onClick={() => setKonfirmHapus(true)} title="Hapus transaksi"
            style={{ fontSize: "13px", padding: "3px 10px", borderRadius: "6px", border: "none", background: "#dc3545", color: "white", fontWeight: "bold", cursor: "pointer" }}>
            🗑️ Hapus
          </button>
        </div>
      </div>

      {konfirmHapus && (
        <div style={{ background: "#fff3f3", border: "1px solid #f5c2c7", borderRadius: "8px", padding: "14px", marginBottom: "12px" }}>
          <p style={{ margin: "0 0 10px", fontSize: "14px", color: "#842029", fontWeight: "bold" }}>⚠️ Hapus transaksi #{transaksi.id_transaksi}?</p>
          <p style={{ margin: "0 0 12px", fontSize: "13px", color: "#555" }}>Data transaksi <strong>{namaPelanggan}</strong> akan dihapus permanen.</p>
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={() => setKonfirmHapus(false)} disabled={loadingHapus} style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid #ccc", background: "white", color: "#333", fontWeight: "bold", cursor: "pointer", fontSize: "13px" }}>Batal</button>
            <button onClick={konfirmasiHapus} disabled={loadingHapus} style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "none", background: "#dc3545", color: "white", fontWeight: "bold", cursor: loadingHapus ? "default" : "pointer", fontSize: "13px", opacity: loadingHapus ? 0.7 : 1 }}>{loadingHapus ? "Menghapus..." : "Ya, Hapus"}</button>
          </div>
        </div>
      )}

      <div style={{ fontSize: "13px", color: "#555", lineHeight: "1.8", marginBottom: "12px" }}>
        <span>🧺 {namaJasa}</span><br />
        <span>⚖️ {transaksi.berat} kg</span><br />
        <span>💰 <strong style={{ color: "#0056b3" }}>{formatRupiah(transaksi.total_harga)}</strong></span><br />
        <span>📅 Masuk: {transaksi.tgl_masuk}</span><br />
        <span>⏳ Estimasi selesai: {transaksi.tgl_selesai_estimasi}</span>
      </div>

      <div style={{ borderTop: "1px solid #eee", paddingTop: "10px" }}>
        <p style={{ fontSize: "12px", color: "#888", margin: "0 0 6px" }}>Ubah Status:</p>
        <div style={{ display: "flex", gap: "6px" }}>
          {STATUS_LIST.map((s) => {
            const aktif = s === currentStatus;
            const cfg: Record<StatusValue, { bg: string; color: string }> = {
              "Proses Cuci": { bg: "#ffc107", color: "#333" },
              "Selesai":     { bg: "#28a745", color: "white" },
              "Diambil":     { bg: "#6c757d", color: "white" },
            };
            return (
              <button key={s} onClick={() => ubahStatus(s)} disabled={aktif || loadingStatus}
                style={{ flex: 1, padding: "7px 4px", fontSize: "12px", fontWeight: aktif ? "bold" : "normal", borderRadius: "6px", cursor: aktif || loadingStatus ? "default" : "pointer", border: aktif ? `2px solid ${cfg[s].bg}` : "1px solid #ccc", background: aktif ? cfg[s].bg : "#f8f8f8", color: aktif ? cfg[s].color : "#555", opacity: loadingStatus && !aktif ? 0.5 : 1, transition: "all 0.15s" }}>
                {s === "Proses Cuci" ? "🔄 Proses" : s === "Selesai" ? "✅ Selesai" : "📦 Diambil"}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TabRiwayat() {
  const [list, setList]         = useState<Transaksi[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError]       = useState("");
  const [pesan, setPesan]       = useState("");
  const [reload, setReload]     = useState(0);

  useEffect(() => {
    async function fetchRiwayat() {
      setFetching(true); setError("");
      const { data, error } = await supabase
        .from("transaksi")
        .select(`*, pelanggan ( nama_pelanggan ), jasa ( nama_jasa )`)
        .order("tgl_masuk", { ascending: false });
      if (error) setError("Gagal memuat riwayat: " + error.message);
      else setList((data as Transaksi[]) ?? []);
      setFetching(false);
    }
    fetchRiwayat();
  }, [reload]);

  async function handleStatusChange(id: number, status: StatusValue) {
    setPesan("");
    const { error } = await supabase.from("transaksi").update({ status }).eq("id_transaksi", id);
    if (error) setPesan("❌ Gagal update status: " + error.message);
    else {
      setPesan("✅ Status berhasil diubah!");
      setList((prev) => prev.map((t) => t.id_transaksi === id ? { ...t, status } : t));
    }
  }

  async function handleHapus(id: number) {
    setPesan("");
    const { error } = await supabase.from("transaksi").delete().eq("id_transaksi", id);
    if (error) setPesan("❌ Gagal menghapus transaksi: " + error.message);
    else {
      setPesan("✅ Transaksi berhasil dihapus.");
      setList((prev) => prev.filter((t) => t.id_transaksi !== id));
    }
  }

  return (
    <div style={{ marginTop: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
        <h2 style={{ fontSize: "18px", margin: 0 }}>📋 Riwayat Transaksi</h2>
        <button onClick={() => { setPesan(""); setReload((r) => r + 1); }}
          style={{ fontSize: "13px", padding: "6px 12px", borderRadius: "6px", border: "1px solid #0056b3", background: "white", color: "#0056b3", cursor: "pointer" }}>
          🔄 Refresh
        </button>
      </div>
      {pesan && <div style={{ padding: "10px", marginBottom: "12px", borderRadius: "6px", fontSize: "14px", background: pesan.startsWith("✅") ? "#d4edda" : "#f8d7da" }}>{pesan}</div>}
      {fetching && <p style={{ color: "#888", fontSize: "14px" }}>Memuat data...</p>}
      {!fetching && error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}
      {!fetching && !error && list.length === 0 && <p style={{ color: "#888", fontSize: "14px" }}>Belum ada transaksi tercatat.</p>}
      {!fetching && !error && list.map((t, i) => <TransaksiCard key={t.id_transaksi ?? i} transaksi={t} onStatusChange={handleStatusChange} onHapus={handleHapus} />)}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// NAVIGASI TAB + HALAMAN UTAMA
// ══════════════════════════════════════════════════════════════════════════════

type Tab = "pelanggan" | "transaksi" | "riwayat";

function TabBar({ aktif, onChange }: { aktif: Tab; onChange: (t: Tab) => void }) {
  const tabs: { id: Tab; label: string }[] = [
    { id: "pelanggan", label: "👥 Pelanggan" },
    { id: "transaksi", label: "🧾 Transaksi" },
    { id: "riwayat",   label: "📋 Riwayat" },
  ];
  return (
    <div style={{ display: "flex", borderBottom: "2px solid #ddd", marginTop: "20px" }}>
      {tabs.map((t) => (
        <button key={t.id} onClick={() => onChange(t.id)}
          style={{ flex: 1, padding: "10px 4px", border: "none", background: "none", cursor: "pointer", fontSize: "13px", fontWeight: aktif === t.id ? "bold" : "normal", color: aktif === t.id ? "#0056b3" : "#666", borderBottom: aktif === t.id ? "3px solid #0056b3" : "3px solid transparent", marginBottom: "-2px", transition: "all 0.15s" }}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

function LaundryDashboard({ admin, onLogout }: { admin: Admin; onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("pelanggan");
  return (
    <div style={{ padding: "20px", fontFamily: "system-ui, sans-serif", maxWidth: "500px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ color: "#0056b3", margin: "0 0 4px" }}>🧺 Laundry Citra</h1>
          <p style={{ margin: "0", color: "#555", fontSize: "14px" }}>
            Halo, <strong>{admin.nama_admin}</strong>!
          </p>
        </div>
        <button onClick={onLogout} style={{ padding: "6px 12px", background: "#dc3545", color: "white", border: "none", borderRadius: "6px", fontSize: "12px", fontWeight: "bold", cursor: "pointer" }}>
          Keluar
        </button>
      </div>

      <TabBar aktif={tab} onChange={setTab} />
      <div style={{ marginTop: "4px" }}>
        {tab === "pelanggan" && <TabPelanggan />}
        {tab === "transaksi" && <TabTransaksi currentAdminId={admin.id_admin} />}
        {tab === "riwayat"   && <TabRiwayat />}
      </div>
    </div>
  );
}

export default function App() {
  const [loggedInAdmin, setLoggedInAdmin] = useState<Admin | null>(null);

  if (!loggedInAdmin) {
    return <LoginScreen onLogin={setLoggedInAdmin} />;
  }

  return <LaundryDashboard admin={loggedInAdmin} onLogout={() => setLoggedInAdmin(null)} />;
}
