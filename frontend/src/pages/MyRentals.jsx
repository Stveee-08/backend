import { useState, useEffect } from 'react';
import api from '../api';
import { Bike, ExternalLink, Calendar, CreditCard } from 'lucide-react';

export default function MyRentals() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyRentals();
  }, []);

  const fetchMyRentals = async () => {
    try {
      // For now, this still calls /rentals which returns all rentals.
      // In a real app, the backend should filter by the logged-in user's ID from the JWT.
      const res = await api.get('/rentals');
      setRentals(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading history...</div>;

  return (
    <div>
      <div style={{ marginBottom: '30px' }}>
        <h1>Sewa Saya</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Riwayat dan status penyewaan motor Anda.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
        {rentals.length > 0 ? rentals.map(r => (
          <div key={r.id} className="glass-card" style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
              <div>
                <h3 style={{ marginBottom: '4px' }}>Motor #{r.motorId}</h3>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={12} /> {r.startDate} s/d {r.endDate}
                </div>
              </div>
              <span className={`badge ${r.paymentStatus === 'PAID' ? 'badge-success' : 'badge-danger'}`}>
                {r.paymentStatus}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px', fontSize: '14px' }}>
              <div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>Metode Bayar</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <CreditCard size={14} /> {r.paymentMethod}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>Total Biaya</div>
                <div style={{ fontWeight: 'bold', color: 'var(--primary-color)' }}>
                  Rp {r.totalCost.toLocaleString('id-ID')}
                </div>
              </div>
            </div>

            <div style={{ paddingTop: '15px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '13px' }}>
                SIM: {r.simFilePath ? (
                  <a href={`http://localhost:8080/uploads/sim/${r.simFilePath}`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-color)', marginLeft: '5px' }}>
                    <ExternalLink size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> Lihat
                  </a>
                ) : 'Belum upload'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>ID: {r.id}</div>
            </div>
          </div>
        )) : (
          <div className="glass-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px' }}>
            <Bike size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
            <p>Anda belum pernah menyewa motor.</p>
          </div>
        )}
      </div>
    </div>
  );
}
