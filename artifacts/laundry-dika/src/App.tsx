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

// ── Component: PelangganCard ──────────────────────────────────────────────────
function PelangganCard({ nomor, nama }: { nomor: number; nama: string }) {
  return (
    <div style={{ background: "#e6f2ff", padding: "10px", borderRadius: "5px", marginBottom: "10px" }}>
      <strong>#{nomor}</strong> — {nama}
    </div>
  );
}

// ── Component: TambahPelangganForm (Create) ───────────────────────────────────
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

// ── Component: DaftarPelanggan (Read) ─────────────────────────────────────────
function DaftarPelanggan({ reload }: { reload: number }) {
  const [list, setList]         = useState<Pelanggan[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError]       = useState("");

  useEffect(() => {
    async function fetchData() {
      setFetching(true);
      setError("");
      const { data, error } = await supabase
        .from("pelanggan")
        .select("nama_pelanggan");
      if (error) {
        setError("Gagal memuat data: " + error.message);
      } else {
        setList(data ?? []);
      }
      setFetching(false);
    }
    fetchData();
  }, [reload]);

  return (
    <div style={{ marginTop: "30px" }}>
      <h2 style={{ fontSize: "18px" }}>👥 Daftar Pelanggan</h2>

      {fetching && (
        <p style={{ color: "#888", fontSize: "14px" }}>Memuat data...</p>
      )}
      {!fetching && error && (
        <p style={{ color: "red", fontSize: "14px" }}>{error}</p>
      )}
      {!fetching && !error && list.length === 0 && (
        <p style={{ color: "#888", fontSize: "14px" }}>Belum ada data pelanggan.</p>
      )}
      {!fetching && !error && list.map((p, i) => (
        <PelangganCard key={i} nomor={i + 1} nama={p.nama_pelanggan} />
      ))}
    </div>
  );
}

// ── Component: LaundryDashboard (Halaman Utama) ───────────────────────────────
function LaundryDashboard() {
  const [reload, setReload] = useState(0);

  return (
    <div style={{ padding: "20px", fontFamily: "system-ui, sans-serif", maxWidth: "500px", margin: "0 auto" }}>
      <h1 style={{ color: "#0056b3" }}>🧺 Laundry Citra</h1>
      <p>Selamat datang, Kasir!</p>

      <TambahPelangganForm onTambah={() => setReload((r) => r + 1)} />
      <DaftarPelanggan reload={reload} />
    </div>
  );
}

// ── Root Export ───────────────────────────────────────────────────────────────
export default function App() {
  return <LaundryDashboard />;
}
