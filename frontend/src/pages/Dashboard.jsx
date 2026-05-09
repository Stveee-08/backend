import { useState, useEffect } from 'react';
import api from '../api';
import { UploadCloud, FileText, CheckCircle, TrendingUp, Users, Bike, ExternalLink } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [rentals, setRentals] = useState([]);
  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');

  useEffect(() => {
    fetchStats();
    fetchRentals();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRentals = async () => {
    try {
      const res = await api.get('/rentals');
      setRentals(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploadStatus('Uploading...');
      await api.post('/upload/document', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadStatus('Berhasil di-upload!');
      setFile(null);
    } catch (err) {
      setUploadStatus('Gagal upload.');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '30px' }}>
        <h1>Dashboard Analytics</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Ringkasan statistik penyewaan motor.</p>
      </div>

      {stats ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
          <StatCard icon={<TrendingUp size={24} color="var(--success)" />} title="Total Pendapatan" value={`Rp ${stats.totalRevenue.toLocaleString('id-ID')}`} />
          <StatCard icon={<CheckCircle size={24} color="#f59e0b" />} title="Rental Aktif" value={stats.activeRentals} />
          <StatCard icon={<Bike size={24} color="#8b5cf6" />} title="Total Motor" value={stats.totalMotors} />
          <StatCard icon={<Users size={24} color="#ec4899" />} title="Total Pengguna" value={stats.totalUsers} />
        </div>
      ) : (
        <div style={{ marginBottom: '40px' }}>Loading stats...</div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', marginBottom: '40px' }}>
        <div className="glass-card" style={{ flex: 2 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <Bike size={20} /> Riwayat Penyewaan Saya
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                  <th style={{ padding: '12px 8px' }}>Nama / NIK</th>
                  <th style={{ padding: '12px 8px' }}>Pembayaran</th>
                  <th style={{ padding: '12px 8px' }}>Total Biaya</th>
                  <th style={{ padding: '12px 8px' }}>Status</th>
                  <th style={{ padding: '12px 8px' }}>Dokumen</th>
                </tr>
              </thead>
              <tbody>
                {rentals.length > 0 ? rentals.map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '12px 8px' }}>
                      <div>{r.fullName || 'User #'+r.userId}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{r.nik || '-'}</div>
                    </td>
                    <td style={{ padding: '12px 8px' }}>{r.paymentMethod}</td>
                    <td style={{ padding: '12px 8px' }}>Rp {r.totalCost.toLocaleString('id-ID')}</td>
                    <td style={{ padding: '12px 8px' }}>
                      <span className={`badge ${r.paymentStatus === 'PAID' ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '10px' }}>
                        {r.paymentStatus}
                      </span>
                    </td>
                    <td style={{ padding: '12px 8px' }}>
                      {r.simFilePath ? (
                        <a href={`http://localhost:8080/uploads/sim/${r.simFilePath}`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <ExternalLink size={14} /> SIM
                        </a>
                      ) : '-'}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>Belum ada riwayat penyewaan.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-card" style={{ flex: 1 }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <FileText size={20} /> Upload Tambahan
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
            Upload identitas tambahan jika diperlukan.
          </p>

          <form onSubmit={handleFileUpload} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input 
              type="file" 
              onChange={(e) => setFile(e.target.files[0])}
              style={{ 
                padding: '10px', 
                border: '1px dashed var(--border-color)', 
                borderRadius: '8px',
                backgroundColor: 'rgba(0,0,0,0.2)'
              }} 
              required
            />
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              <UploadCloud size={18} /> Upload Sekarang
            </button>
          </form>
          {uploadStatus && <div style={{ marginTop: '10px', fontSize: '14px', color: uploadStatus.includes('Berhasil') ? 'var(--success)' : 'var(--text-secondary)' }}>{uploadStatus}</div>}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value }) {
  return (
    <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      <div style={{ padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>{title}</div>
        <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{value}</div>
      </div>
    </div>
  );
}
