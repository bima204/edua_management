import { useEffect, useState } from 'react';
import { MapPin, Navigation, CheckCircle2, AlertTriangle } from 'lucide-react';
import { api } from '@/services/api';

interface Area {
  id: number;
  nama_area: string;
  latitude: number;
  longitude: number;
  radius_meter: number;
  keterangan: string | null;
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function GpsAttendancePage() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/public/areas').then((r) => setAreas(r.data.areas || [])).catch(() => {});
  }, []);

  const checkLocation = () => {
    setErr('');
    if (!navigator.geolocation) {
      setErr('Browser tidak mendukung Geolocation.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => setPos({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setErr('Izin lokasi ditolak atau GPS belum aktif.')
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <MapPin className="h-6 w-6 text-edua-navy dark:text-blue-400" />
            Presensi GPS Staf (Geofencing Haversine)
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Validasi jarak koordinat perangkat terhadap radius resmi di tabel <code className="font-mono text-xs">area_presensi</code>.
          </p>
        </div>

        <button
          onClick={checkLocation}
          className="inline-flex items-center gap-2 rounded-xl bg-edua-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-edua-navy-dark"
        >
          <Navigation className="h-4 w-4" /> Cek Lokasi Saya
        </button>
      </div>

      {err && (
        <div className="rounded-xl border border-red-200 bg-edua-red-soft px-4 py-2.5 text-xs font-semibold text-edua-red">
          {err}
        </div>
      )}

      {pos && (
        <div className="rounded-2xl border border-edua-navy/20 bg-edua-navy-soft px-4 py-3 text-xs font-semibold text-edua-navy dark:bg-slate-800 dark:text-blue-200">
          Koordinat Terdeteksi: <span className="font-mono">{pos.lat.toFixed(6)}, {pos.lng.toFixed(6)}</span>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {areas.map((a) => {
          const dist = pos ? Math.round(haversineMeters(pos.lat, pos.lng, Number(a.latitude), Number(a.longitude))) : null;
          const inside = dist !== null && dist <= a.radius_meter;
          return (
            <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold">{a.nama_area}</h2>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">
                    {a.latitude}, {a.longitude} • Radius {a.radius_meter} m
                  </p>
                  {a.keterangan && <p className="mt-1 text-xs text-slate-400">{a.keterangan}</p>}
                </div>
                {dist !== null && (
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      inside ? 'bg-emerald-50 text-emerald-700' : 'bg-edua-red-soft text-edua-red'
                    }`}
                  >
                    {inside ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                    {dist} m ({inside ? 'Dalam Radius' : 'Di Luar'})
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
