import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string
);

type Pelanggan = {
  id: number;
  nama: string;
};

export default function App() {
  const [pelangganList, setPelangganList] = useState<Pelanggan[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  const [nama, setNama] = useState("");
  const [jasa, setJasa] = useState("Cuci Komplit (Rp7.000/kg)");
  const [berat, setBerat] = useState("");
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState("");

  async function fetchPelanggan() {
    setFetching(true);
    setError("");
    const { data, error } = await supabase
      .from("pelanggan")
      .select("id, nama")
      .order("id", { ascending: true });

    if (error) {
      setError("Gagal memuat data: " + error.message);
    } else {
      setPelangganList(data ?? []);
    }
    setFetching(false);
  }

  useEffect(() => {
    fetchPelanggan();
  }, []);

  async function simpanTransaksi() {
    if (!nama.trim() || !berat) {
      setPesan("⚠️ Nama pelanggan dan berat wajib diisi!");
      return;
    }
    setLoading(true);
    setPesan("");

    const { error } = await supabase.from("transaksi").insert([
      {
        nama_pelanggan: nama.trim(),
        jasa,
        berat: parseFloat(berat),
        status: "Proses Cuci",
      },
    ]);

    if (error) {
      setPesan("❌ Gagal menyimpan: " + error.message);
    } else {
      setPesan("✅ Transaksi berhasil disimpan!");
      setNama("");
      setBerat("");
      setJasa("Cuci Komplit (Rp7.000/kg)");
    }
    setLoading(false);
  }

  return (
    <div style={{ padding: "20px", fontFamily: "system-ui, sans-serif", maxWidth: "500px", margin: "0 auto" }}>
      <h1 style={{ color: "#0056b3" }}>🧺 Laundry Citra</h1>
      <p>Selamat datang, Kasir!</p>

      {/* Form Input Transaksi */}
      <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "8px", marginTop: "20px", backgroundColor: "#f9f9f9" }}>
        <h2 style={{ fontSize: "18px", marginTop: "0" }}>➕ Input Transaksi Baru</h2>

        <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Nama Pelanggan:</label>
        <input
          type="text"
          placeholder="Ketik nama..."
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
        />

        <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Pilih Jasa:</label>
        <select
          value={jasa}
          onChange={(e) => setJasa(e.target.value)}
          style={{ width: "100%", padding: "10px", marginBottom: "15px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
        >
          <option>Cuci Komplit (Rp7.000/kg)</option>
          <option>Cuci Kering Saja (Rp5.000/kg)</option>
          <option>Setrika Saja (Rp4.000/kg)</option>
        </select>

        <label style={{ display: "block", fontSize: "14px", marginBottom: "5px" }}>Berat Cucian (Kg):</label>
        <input
          type="number"
          placeholder="Misal: 3"
          value={berat}
          onChange={(e) => setBerat(e.target.value)}
          style={{ width: "100%", padding: "10px", marginBottom: "20px", borderRadius: "4px", border: "1px solid #ccc", boxSizing: "border-box" }}
        />

        {pesan && (
          <div style={{ padding: "10px", marginBottom: "15px", borderRadius: "4px", background: pesan.startsWith("✅") ? "#d4edda" : "#fff3cd", fontSize: "14px" }}>
            {pesan}
          </div>
        )}

        <button
          onClick={simpanTransaksi}
          disabled={loading}
          style={{ background: loading ? "#aaa" : "#0056b3", color: "white", padding: "12px", width: "100%", border: "none", borderRadius: "5px", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer" }}
        >
          {loading ? "Menyimpan..." : "Simpan Transaksi"}
        </button>
      </div>

      {/* Daftar Pelanggan dari Supabase */}
      <div style={{ marginTop: "30px" }}>
        <h2 style={{ fontSize: "18px" }}>👥 Daftar Pelanggan</h2>

        {fetching ? (
          <p style={{ color: "#888", fontSize: "14px" }}>Memuat data...</p>
        ) : error ? (
          <p style={{ color: "red", fontSize: "14px" }}>{error}</p>
        ) : pelangganList.length === 0 ? (
          <p style={{ color: "#888", fontSize: "14px" }}>Belum ada data pelanggan.</p>
        ) : (
          pelangganList.map((p, i) => (
            <div key={p.id} style={{ background: "#e6f2ff", padding: "10px", borderRadius: "5px", marginBottom: "10px" }}>
              <strong>#{i + 1}</strong> — {p.nama}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
