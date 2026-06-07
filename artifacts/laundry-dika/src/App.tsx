import { useState, useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { supabase } from "@/lib/supabase";

const queryClient = new QueryClient();

type Transaksi = {
  id: number;
  nama_pelanggan: string;
  jasa: string;
  berat: number;
  status: string;
  created_at: string;
};

function Home() {
  const [nama, setNama] = useState("");
  const [jasa, setJasa] = useState("Cuci Komplit (Rp7.000/kg)");
  const [berat, setBerat] = useState("");
  const [transaksiList, setTransaksiList] = useState<Transaksi[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [pesan, setPesan] = useState("");

  async function fetchTransaksi() {
    setFetching(true);
    const { data, error } = await supabase
      .from("transaksi")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal memuat data:", error.message);
    } else {
      setTransaksiList(data ?? []);
    }
    setFetching(false);
  }

  useEffect(() => {
    fetchTransaksi();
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
      fetchTransaksi();
    }

    setLoading(false);
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'system-ui, sans-serif', maxWidth: '500px', margin: '0 auto' }}>
      <h1 style={{ color: '#0056b3' }}>🧺 Laundry Citra</h1>
      <p>Selamat datang, Kasir!</p>

      <div style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', marginTop: '20px', backgroundColor: '#f9f9f9' }}>
        <h2 style={{ fontSize: '18px', marginTop: '0' }}>➕ Input Transaksi Baru</h2>

        <label style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Nama Pelanggan:</label>
        <input
          type="text"
          placeholder="Ketik nama..."
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
        />

        <label style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Pilih Jasa:</label>
        <select
          value={jasa}
          onChange={(e) => setJasa(e.target.value)}
          style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
        >
          <option>Cuci Komplit (Rp7.000/kg)</option>
          <option>Cuci Kering Saja (Rp5.000/kg)</option>
          <option>Setrika Saja (Rp4.000/kg)</option>
        </select>

        <label style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Berat Cucian (Kg):</label>
        <input
          type="number"
          placeholder="Misal: 3"
          value={berat}
          onChange={(e) => setBerat(e.target.value)}
          style={{ width: '100%', padding: '10px', marginBottom: '20px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
        />

        {pesan && (
          <div style={{ padding: '10px', marginBottom: '15px', borderRadius: '4px', background: pesan.startsWith('✅') ? '#d4edda' : '#fff3cd', fontSize: '14px' }}>
            {pesan}
          </div>
        )}

        <button
          onClick={simpanTransaksi}
          disabled={loading}
          style={{ background: loading ? '#aaa' : '#0056b3', color: 'white', padding: '12px', width: '100%', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Menyimpan...' : 'Simpan Transaksi'}
        </button>
      </div>

      <div style={{ marginTop: '30px' }}>
        <h2 style={{ fontSize: '18px' }}>📋 Antrean Cucian Hari Ini</h2>

        {fetching ? (
          <p style={{ color: '#888', fontSize: '14px' }}>Memuat data...</p>
        ) : transaksiList.length === 0 ? (
          <p style={{ color: '#888', fontSize: '14px' }}>Belum ada transaksi hari ini.</p>
        ) : (
          transaksiList.map((t, i) => (
            <div key={t.id} style={{ background: '#e6f2ff', padding: '10px', borderRadius: '5px', marginBottom: '10px' }}>
              <strong>Nota #{String(transaksiList.length - i).padStart(3, '0')}</strong> - {t.nama_pelanggan}<br />
              <small>{t.jasa} · {t.berat} kg</small><br />
              <small>Status: {t.status}</small>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
