import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

// ── Supabase Client ───────────────────────────────────────────────────────────
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string
);

// ── Types ─────────────────────────────────────────────────────────────────────
type Pelanggan = {
  nama_pelanggan: string;
};

// ── Component: ModalKonfirmasi ────────────────────────────────────────────────
function ModalKonfirmasi({
  nama,
  onYa,
  onTidak,
}: {
  nama: string;
  onYa: () => void;
  onTidak: () => void;
}) {
  return (
    <div
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: "12px",
          padding: "28px 24px",
          maxWidth: "360px",
          width: "90%",
          boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: "40px", marginBottom: "12px" }}>🗑️</div>
        <h3 style={{ margin: "0 0 8px", fontSize: "18px", color: "#1a1a1a" }}>
          Hapus Pelanggan?
        </h3>
        <p style={{ margin: "0 0 24px", fontSize: "14px", color: "#555" }}>
          Apakah kamu yakin ingin menghapus{" "}
          <strong style={{ color: "#dc3545" }}>"{nama}"</strong>?
          <br />
          Data yang dihapus tidak bisa dikembalikan.
        </p>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={onTidak}
            style={{
              flex: 1, padding: "11px",
              borderRadius: "8px", border: "1px solid #ddd",
              background: "white", color: "#333",
              fontWeight: "bold", cursor: "pointer", fontSize: "14px",
            }}
          >
            Batal
          </button>
          <button
            onClick={onYa}
            style={{
              flex: 1, padding: "11px",
              borderRadius: "8px", border: "none",
              background: "#dc3545", color: "white",
              fontWeight: "bold", cursor: "pointer", fontSize: "14px",
            }}
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Component: TambahPelangganForm (CREATE) ───────────────────────────────────
function TambahPelangganForm({ onTambah }: { onTambah: () => void }) {
  const [namaBaru, setNamaBaru] = useState("");
  const [loading, setLoading]   = useState(false);
  const [pesan, setPesan]       = useState("");

  async function tambah() {
    if (!namaBaru.trim()) {
      setPesan("⚠️ Nama pelanggan tidak boleh kosong!");
      return;
    }
    setLoading(true);
    setPesan("");
    const { error } = await supabase
      .from("pelanggan")
      .insert([{ nama_pelanggan: namaBaru.trim() }]);
    if (error) {
      setPesan("❌ Gagal menambah: " + error.message);
    } else {
      setPesan("✅ Pelanggan berhasil ditambahkan!");
      setNamaBaru("");
      onTambah();
    }
    setLoading(false);
  }

  return (
    <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "8px", marginTop: "20px", backgroundColor: "#f9f9f9" }}>
      <h2 style={{ fontSize: "18px", marginTop: "0" }}>➕ Tambah Pelanggan Baru</h2>

      <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Nama Pelanggan:</label>
      <input
        type="text"
        placeholder="Ketik nama pelanggan..."
        value={namaBaru}
        onChange={(e) => setNamaBaru(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && tambah()}
        style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
      />

      {pesan && (
        <div style={{ padding: "10px", marginBottom: "15px", borderRadius: "4px", fontSize: "14px", background: pesan.startsWith("✅") ? "#d4edda" : "#fff3cd" }}>
          {pesan}
        </div>
      )}

      <button
        onClick={tambah}
        disabled={loading}
        style={{ background: loading ? "#aaa" : "#28a745", color: "white", padding: "12px", width: "100%", border: "none", borderRadius: "5px", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer" }}
      >
        {loading ? "Menyimpan..." : "Tambah Pelanggan"}
      </button>
    </div>
  );
}

// ── Component: PelangganCard (READ + UPDATE + DELETE) ─────────────────────────
function PelangganCard({
  nomor,
  nama,
  onHapus,
  onEdit,
}: {
  nomor: number;
  nama: string;
  onHapus: (nama: string) => void;
  onEdit: (namaLama: string, namaBaru: string) => Promise<void>;
}) {
  const [modeEdit, setModeEdit]     = useState(false);
  const [namaBaru, setNamaBaru]     = useState(nama);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [showModal, setShowModal]   = useState(false);
  const [loadingHapus, setLoadingHapus] = useState(false);

  async function simpanEdit() {
    if (!namaBaru.trim() || namaBaru.trim() === nama) {
      setModeEdit(false);
      setNamaBaru(nama);
      return;
    }
    setLoadingEdit(true);
    await onEdit(nama, namaBaru.trim());
    setLoadingEdit(false);
    setModeEdit(false);
  }

  async function konfirmasiHapus() {
    setShowModal(false);
    setLoadingHapus(true);
    await onHapus(nama);
    setLoadingHapus(false);
  }

  return (
    <>
      {showModal && (
        <ModalKonfirmasi
          nama={nama}
          onYa={konfirmasiHapus}
          onTidak={() => setShowModal(false)}
        />
      )}

      <div style={{ background: "#e6f2ff", padding: "10px 14px", borderRadius: "5px", marginBottom: "10px", display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontWeight: "bold", minWidth: "28px" }}>#{nomor}</span>

        {modeEdit ? (
          <>
            <input
              autoFocus
              value={namaBaru}
              onChange={(e) => setNamaBaru(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && simpanEdit()}
              style={{ flex: 1, padding: "6px 8px", borderRadius: "4px", border: "1px solid #0056b3", fontSize: "14px" }}
            />
            <button
              onClick={simpanEdit}
              disabled={loadingEdit}
              style={{ background: "#0056b3", color: "white", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "13px", whiteSpace: "nowrap" }}
            >
              {loadingEdit ? "..." : "Simpan"}
            </button>
            <button
              onClick={() => { setModeEdit(false); setNamaBaru(nama); }}
              style={{ background: "#6c757d", color: "white", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "13px" }}
            >
              Batal
            </button>
          </>
        ) : (
          <>
            <span style={{ flex: 1, fontSize: "14px" }}>{nama}</span>
            <button
              onClick={() => setModeEdit(true)}
              style={{ background: "#ffc107", color: "#333", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "13px", whiteSpace: "nowrap" }}
            >
              ✏️ Edit
            </button>
            <button
              onClick={() => setShowModal(true)}
              disabled={loadingHapus}
              style={{ background: "#dc3545", color: "white", border: "none", borderRadius: "4px", padding: "6px 10px", cursor: "pointer", fontSize: "13px" }}
            >
              {loadingHapus ? "..." : "🗑️ Hapus"}
            </button>
          </>
        )}
      </div>
    </>
  );
}

// ── Component: DaftarPelanggan (READ + trigger re-fetch) ──────────────────────
function DaftarPelanggan({ reload, onReload }: { reload: number; onReload: () => void }) {
  const [list, setList]         = useState<Pelanggan[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError]       = useState("");
  const [pesan, setPesan]       = useState("");

  useEffect(() => {
    async function fetchData() {
      setFetching(true);
      setError("");
      const { data, error } = await supabase
        .from("pelanggan")
        .select("nama_pelanggan");
      if (error) setError("Gagal memuat data: " + error.message);
      else setList(data ?? []);
      setFetching(false);
    }
    fetchData();
  }, [reload]);

  async function handleEdit(namaLama: string, namaBaru: string) {
    setPesan("");
    const { error } = await supabase
      .from("pelanggan")
      .update({ nama_pelanggan: namaBaru })
      .eq("nama_pelanggan", namaLama);
    if (error) setPesan("❌ Gagal mengubah: " + error.message);
    else { setPesan("✅ Nama berhasil diubah!"); onReload(); }
  }

  async function handleHapus(nama: string) {
    setPesan("");
    const { error } = await supabase
      .from("pelanggan")
      .delete()
      .eq("nama_pelanggan", nama);
    if (error) setPesan("❌ Gagal menghapus: " + error.message);
    else { setPesan("✅ Pelanggan berhasil dihapus!"); onReload(); }
  }

  return (
    <div style={{ marginTop: "30px" }}>
      <h2 style={{ fontSize: "18px" }}>👥 Daftar Pelanggan</h2>

      {pesan && (
        <div style={{ padding: "10px", marginBottom: "12px", borderRadius: "4px", fontSize: "14px", background: pesan.startsWith("✅") ? "#d4edda" : "#f8d7da" }}>
          {pesan}
        </div>
      )}

      {fetching && <p style={{ color: "#888", fontSize: "14px" }}>Memuat data...</p>}
      {!fetching && error && <p style={{ color: "red", fontSize: "14px" }}>{error}</p>}
      {!fetching && !error && list.length === 0 && (
        <p style={{ color: "#888", fontSize: "14px" }}>Belum ada data pelanggan.</p>
      )}
      {!fetching && !error && list.map((p, i) => (
        <PelangganCard
          key={p.nama_pelanggan + i}
          nomor={i + 1}
          nama={p.nama_pelanggan}
          onEdit={handleEdit}
          onHapus={handleHapus}
        />
      ))}
    </div>
  );
}

// ── Component: LaundryDashboard (Halaman Utama) ───────────────────────────────
function LaundryDashboard() {
  const [reload, setReload] = useState(0);
  const refresh = () => setReload((r) => r + 1);

  return (
    <div style={{ padding: "20px", fontFamily: "system-ui, sans-serif", maxWidth: "500px", margin: "0 auto" }}>
      <h1 style={{ color: "#0056b3" }}>🧺 Laundry Citra</h1>
      <p>Selamat datang, Kasir!</p>
      <TambahPelangganForm onTambah={refresh} />
      <DaftarPelanggan reload={reload} onReload={refresh} />
    </div>
  );
}

// ── Root Export ───────────────────────────────────────────────────────────────
export default function App() {
  return <LaundryDashboard />;
}
