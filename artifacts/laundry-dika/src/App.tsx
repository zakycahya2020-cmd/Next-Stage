import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Home() {
  return (
    <div style={{ padding: '20px', fontFamily: 'system-ui, sans-serif', maxWidth: '500px', margin: '0 auto' }}>
      <h1 style={{ color: '#0056b3' }}>🧺 Laundry Citra</h1>
      <p>Selamat datang, Kasir!</p>

      <div style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', marginTop: '20px', backgroundColor: '#f9f9f9' }}>
        <h2 style={{ fontSize: '18px', marginTop: '0' }}>➕ Input Transaksi Baru</h2>

        <label style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Nama Pelanggan:</label>
        <input type="text" placeholder="Ketik nama..." style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />

        <label style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Pilih Jasa:</label>
        <select style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}>
          <option>Cuci Komplit (Rp7.000/kg)</option>
          <option>Cuci Kering Saja (Rp5.000/kg)</option>
          <option>Setrika Saja (Rp4.000/kg)</option>
        </select>

        <label style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Berat Cucian (Kg):</label>
        <input type="number" placeholder="Misal: 3" style={{ width: '100%', padding: '10px', marginBottom: '20px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />

        <button style={{ background: '#0056b3', color: 'white', padding: '12px', width: '100%', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
          Simpan Transaksi
        </button>
      </div>

      <div style={{ marginTop: '30px' }}>
        <h2 style={{ fontSize: '18px' }}>📋 Antrean Cucian Hari Ini</h2>
        <div style={{ background: '#e6f2ff', padding: '10px', borderRadius: '5px', marginBottom: '10px' }}>
          <strong>Nota #001</strong> - Budi Gunawan <br/>
          <small>Status: Proses Cuci</small>
        </div>
        <div style={{ background: '#e6f2ff', padding: '10px', borderRadius: '5px' }}>
          <strong>Nota #002</strong> - Ayu Lestari <br/>
          <small>Status: Selesai</small>
        </div>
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
