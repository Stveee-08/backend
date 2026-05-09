import { useState, useEffect } from 'react';
import api from '../api';
import { ShoppingCart, X, Plus, Edit, Trash, Bike } from 'lucide-react';

export default function Home() {
  const [motors, setMotors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(localStorage.getItem('role'));

  // Rental Modal State
  const [showRentalModal, setShowRentalModal] = useState(false);
  const [selectedMotor, setSelectedMotor] = useState(null);
  const [rentalFormData, setRentalFormData] = useState({
    fullName: '',
    nik: '',
    paymentMethod: 'TRANSFER',
    days: 1
  });
  const [simFile, setSimFile] = useState(null);

  // Motor Management Modal State (Admin)
  const [showMotorModal, setShowMotorModal] = useState(false);
  const [editingMotor, setEditingMotor] = useState(null);
  const [motorFormData, setMotorFormData] = useState({
    make: '',
    model: '',
    licensePlate: '',
    dailyRate: '',
    available: true
  });

  useEffect(() => {
    fetchMotors();
  }, []);

  const fetchMotors = async () => {
    try {
      const res = await api.get('/motors');
      setMotors(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- RENTAL LOGIC (USER) ---
  const openRentalModal = (motor) => {
    setSelectedMotor(motor);
    setRentalFormData({ ...rentalFormData, days: 1 });
    setShowRentalModal(true);
  };

  const handleRentalInputChange = (e) => {
    setRentalFormData({ ...rentalFormData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setSimFile(e.target.files[0]);
  };

  const handleSubmitRental = async (e) => {
    e.preventDefault();
    const today = new Date();
    const endDate = new Date();
    endDate.setDate(today.getDate() + parseInt(rentalFormData.days));

    const rentalData = {
      userId: 1, motorId: selectedMotor.id,
      startDate: today.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      fullName: rentalFormData.fullName,
      nik: rentalFormData.nik,
      paymentMethod: rentalFormData.paymentMethod,
      paymentStatus: 'PENDING'
    };

    const data = new FormData();
    data.append('rental', new Blob([JSON.stringify(rentalData)], { type: 'application/json' }));
    if (simFile) data.append('simFile', simFile);

    try {
      await api.post('/rentals', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      alert('Berhasil menyewa motor!');
      setShowRentalModal(false);
      fetchMotors();
    } catch (err) {
      alert('Gagal menyewa motor.');
    }
  };

  // --- MOTOR MANAGEMENT LOGIC (ADMIN) ---
  const openAddMotorModal = () => {
    setEditingMotor(null);
    setMotorFormData({ make: '', model: '', licensePlate: '', dailyRate: '', available: true });
    setShowMotorModal(true);
  };

  const openEditMotorModal = (motor) => {
    setEditingMotor(motor);
    setMotorFormData({
      make: motor.make,
      model: motor.model,
      licensePlate: motor.licensePlate,
      dailyRate: motor.dailyRate,
      available: motor.available
    });
    setShowMotorModal(true);
  };

  const handleMotorInputChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setMotorFormData({ ...motorFormData, [e.target.name]: value });
  };

  const handleSubmitMotor = async (e) => {
    e.preventDefault();
    try {
      if (editingMotor) {
        await api.put(`/motors/${editingMotor.id}`, motorFormData);
        alert('Motor berhasil diupdate!');
      } else {
        await api.post('/motors', motorFormData);
        alert('Motor berhasil ditambahkan!');
      }
      setShowMotorModal(false);
      fetchMotors();
    } catch (err) {
      alert('Gagal menyimpan data motor.');
    }
  };

  const handleDeleteMotor = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus motor ini?')) {
      try {
        await api.delete(`/motors/${id}`);
        fetchMotors();
      } catch (err) {
        alert('Gagal menghapus motor.');
      }
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading catalog...</div>;

  return (
    <div>
      <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>{userRole === 'ADMIN' ? 'Manajemen Katalog Motor' : 'Katalog Motor'}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {userRole === 'ADMIN' ? 'Kelola armada motor Anda di sini.' : 'Temukan motor idaman untuk perjalanan Anda.'}
          </p>
        </div>
        {userRole === 'ADMIN' && (
          <button className="btn btn-primary" onClick={openAddMotorModal}>
            <Plus size={18} /> Tambah Motor
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
        {motors.map(motor => (
          <div key={motor.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3>{motor.make} {motor.model}</h3>
              {motor.available ? (
                <span className="badge badge-success">Tersedia</span>
              ) : (
                <span className="badge badge-danger">Disewa</span>
              )}
            </div>
            
            <div style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '8px' }}>
              Plat Nomor: <span style={{ color: 'var(--text-primary)' }}>{motor.licensePlate}</span>
            </div>
            
            <div style={{ marginTop: 'auto', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Tarif Harian</div>
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                  Rp {motor.dailyRate.toLocaleString('id-ID')}
                </div>
              </div>
              
              {userRole === 'ADMIN' ? (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-outline" style={{ padding: '8px' }} onClick={() => openEditMotorModal(motor)}>
                    <Edit size={16} />
                  </button>
                  <button className="btn btn-outline" style={{ padding: '8px', color: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={() => handleDeleteMotor(motor.id)}>
                    <Trash size={16} />
                  </button>
                </div>
              ) : (
                <button 
                  className="btn btn-primary" 
                  disabled={!motor.available}
                  onClick={() => openRentalModal(motor)}
                >
                  <ShoppingCart size={16} /> Sewa
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* RENTAL MODAL (USER) */}
      {showRentalModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center',
          alignItems: 'center', zIndex: 1000, padding: '20px'
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', position: 'relative' }}>
            <button onClick={() => setShowRentalModal(false)} style={{ position: 'absolute', right: '15px', top: '15px', background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
              <X size={24} />
            </button>
            <h2 style={{ marginBottom: '20px' }}>Konfirmasi Sewa</h2>
            <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
              <div>Motor: <strong>{selectedMotor.make} {selectedMotor.model}</strong></div>
              <div style={{ fontSize: '18px', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--border-color)' }}>
                Total Bayar: <strong style={{ color: 'var(--primary-color)' }}>Rp {(selectedMotor.dailyRate * (parseInt(rentalFormData.days) || 1)).toLocaleString('id-ID')}</strong>
              </div>
            </div>
            <form onSubmit={handleSubmitRental}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group"><label>Nama</label><input type="text" name="fullName" required className="form-control" value={rentalFormData.fullName} onChange={handleRentalInputChange} /></div>
                <div className="form-group"><label>NIK</label><input type="text" name="nik" required className="form-control" value={rentalFormData.nik} onChange={handleRentalInputChange} /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group"><label>Jumlah Hari</label><input type="number" name="days" min="1" required className="form-control" value={rentalFormData.days} onChange={handleRentalInputChange} /></div>
                <div className="form-group">
                  <label>Metode Bayar</label>
                  <select name="paymentMethod" className="form-control" value={rentalFormData.paymentMethod} onChange={handleRentalInputChange}>
                    <option value="TRANSFER">Transfer</option><option value="GOPAY">Gopay</option><option value="COD">COD</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Foto SIM</label><input type="file" accept="image/*" required className="form-control" onChange={handleFileChange} /></div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>Konfirmasi Penyewaan</button>
            </form>
          </div>
        </div>
      )}

      {/* MOTOR MANAGEMENT MODAL (ADMIN) */}
      {showMotorModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center',
          alignItems: 'center', zIndex: 1000, padding: '20px'
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', position: 'relative' }}>
            <button onClick={() => setShowMotorModal(false)} style={{ position: 'absolute', right: '15px', top: '15px', background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
              <X size={24} />
            </button>
            <h2 style={{ marginBottom: '20px' }}>{editingMotor ? 'Edit Data Motor' : 'Tambah Motor Baru'}</h2>
            <form onSubmit={handleSubmitMotor}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group"><label>Merk (Make)</label><input type="text" name="make" required className="form-control" value={motorFormData.make} onChange={handleMotorInputChange} placeholder="Honda" /></div>
                <div className="form-group"><label>Model</label><input type="text" name="model" required className="form-control" value={motorFormData.model} onChange={handleMotorInputChange} placeholder="Vario 160" /></div>
              </div>
              <div className="form-group"><label>Nomor Plat</label><input type="text" name="licensePlate" required className="form-control" value={motorFormData.licensePlate} onChange={handleMotorInputChange} placeholder="B 1234 ABC" /></div>
              <div className="form-group"><label>Tarif Harian (Rp)</label><input type="number" name="dailyRate" required className="form-control" value={motorFormData.dailyRate} onChange={handleMotorInputChange} placeholder="150000" /></div>
              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input type="checkbox" name="available" checked={motorFormData.available} onChange={handleMotorInputChange} id="available-check" />
                <label htmlFor="available-check">Tersedia untuk disewa</label>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                {editingMotor ? 'Simpan Perubahan' : 'Tambah ke Katalog'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
