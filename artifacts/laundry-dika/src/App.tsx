import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

// ── Supabase client ──────────────────────────────────────────────────────────
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string
);

// ── Types ────────────────────────────────────────────────────────────────────
type Pelanggan = {
  nama_pelanggan: string;
};

// ── Component: PelangganCard ─────────────────────────────────────────────────
function PelangganCard({ nomor, nama }: { nomor: number; nama: string }) {
  return (
    <div style={{ background: "#e6f2ff", padding: "10px", borderRadius: "5px", marginBottom: "10px" }}>
      <strong>#{nomor}</strong> — {nama}
    </div>
  );
}

// ── Component: StatusInfo ────────────────────────────────────────────────────
function StatusInfo({ fetching, error, isEmpty }: { fetching: boolean; error: string; isEmpty: boolean }) {
  if (fetching) return <p style={{ color: "#888", fontSize: "14px" }}>Memuat data pelanggan...</p>;
  if (error)    return <p style={{ color: "red",  fontSize: "14px" }}>{error}</p>;
  if (isEmpty)  return <p style={{ color: "#888", fontSize: "14px" }}>Belum ada data pelanggan.</p>;
  return null;
}

// ── Component: TransaksiForm ─────────────────────────────────────────────────
function TransaksiForm() {
  const [nama, setNama]     = useState("");
  const [jasa, setJasa]     = useState("Cuci Komplit (Rp7.000/kg)");
  const [berat, setBerat]   = useState("");
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan]   = useState("");

  async function simpan() {
    if (!nama.trim() || !berat) {
      setPesan("⚠️ Nama pelanggan dan berat wajib diisi!");
      return;
    }
    setLoading(true);
    setPesan("");
    const { error } = await supabase.from("transaksi").insert([
      { nama_pelanggan: nama.trim(), jasa, berat: parseFloat(berat), status: "Proses Cuci" },
    ]);
    if (error) {
      setPesan("❌ Gagal menyimpan: " + error.message);
    } else {
      setPesan("✅ Transaksi berhasil disimpan!");
      setNama(""); setBerat(""); setJasa("Cuci Komplit (Rp7.000/kg)");
    }
    setLoading(false);
  }

  return (
    <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "8px", marginTop: "20px", backgroundColor: "#f9f9f9" }}>
      <h2 style={{ fontSize: "18px", marginTop: "0" }}>➕ Input Transaksi Baru</h2>

      <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Nama Pelanggan:</label>
      <input
        type="text" placeholder="Ketik nama..." value={nama}
        onChange={(e) => setNama(e.target.value)}
        style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
      />

      <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Pilih Jasa:</label>
      <select
        value={jasa} onChange={(e) => setJasa(e.target.value)}
        style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
      >
        <option>Cuci Komplit (Rp7.000/kg)</option>
        <option>Cuci Kering Saja (Rp5.000/kg)</option>
        <option>Setrika Saja (Rp4.000/kg)</option>
      </select>

      <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Berat Cucian (Kg):</label>
      <input
        type="number" placeholder="Misal: 3" value={berat}
        onChange={(e) => setBerat(e.target.value)}
        style={{ width: "100%", padding: "10px", marginBottom: "20px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
      />

      {pesan && (
        <div style={{ padding: "10px", marginBottom: "15px", borderRadius: "4px", fontSize: "14px", background: pesan.startsWith("✅") ? "#d4edda" : "#fff3cd" }}>
          {pesan}
        </div>
      )}

      <button
        onClick={simpan} disabled={loading}
        style={{ background: loading ? "#aaa" : "#0056b3", color: "white", padding: "12px", width: "100%", border: "none", borderRadius: "5px", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer" }}
      >
        {loading ? "Menyimpan..." : "Simpan Transaksi"}
      </button>
    </div>
  );
}

// ── Component: DaftarPelanggan ───────────────────────────────────────────────
function DaftarPelanggan() {
  const [list, setList]       = useState<Pelanggan[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError]     = useState("");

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
  }, []);

  return (
    <div style={{ marginTop: "30px" }}>
      <h2 style={{ fontSize: "18px" }}>👥 Daftar Pelanggan</h2>
      <StatusInfo fetching={fetching} error={error} isEmpty={list.length === 0} />
      {!fetching && !error && list.map((p, i) => (
        <PelangganCard key={i} nomor={i + 1} nama={p.nama_pelanggan} />
      ))}
    </div>
  );
}

// ── Component: LaundryDashboard (halaman utama) ──────────────────────────────
function LaundryDashboard() {
  return (
    <div style={{ padding: "20px", fontFamily: "system-ui, sans-serif", maxWidth: "500px", margin: "0 auto" }}>
      <h1 style={{ color: "#0056b3" }}>🧺 Laundry Citra</h1>
      <p>Selamat datang, Kasir!</p>
      <TransaksiForm />
      <DaftarPelanggan />
    </div>
  );
}

// ── Root export ───────────────────────────────────────────────────────────────
export default function App() {
  return <LaundryDashboard />;
}
