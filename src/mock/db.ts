/* eslint-disable @typescript-eslint/no-explicit-any */
export const db: any = {
  users: [
    { id: 'u-bidan', username: 'bidan1', nama_lengkap: 'Bidan Rina', nomor_wa: '081234567890', role: 'bidan', password: 'bidan123', created_at: '2026-11-01T08:00:00+07:00' },
    { id: 'u-admin', username: 'admin', nama_lengkap: 'Admin', nomor_wa: '081234567890', role: 'admin', password: 'admin123', created_at: '2026-11-01T08:00:00+07:00' },
    { id: 'u-pasien', username: 'siti95', nama_lengkap: 'Siti Aminah', nomor_wa: '081234567890', role: 'pasien', password: 'rahasia123', created_at: '2026-11-01T08:00:00+07:00' },
  ],
  patients: [
    { id: 'p1', account_id: 'u-pasien', no_rm: 'RM-000001', nik: '3174012345678901', nama_lengkap: 'Siti Aminah', tanggal_lahir: '1995-04-12', jenis_kelamin: 'P', nama_penanggung_jawab: 'Budi Santoso', nomor_wa: '081234567890', alamat: 'Jl. Melati No. 5, Jakarta' },
    { id: 'p2', account_id: null, no_rm: 'RM-000002', nik: '3174012345678902', nama_lengkap: 'Dewi Lestari', tanggal_lahir: '1990-08-17', jenis_kelamin: 'P', nama_penanggung_jawab: 'Andi Wijaya', nomor_wa: '081298765432', alamat: 'Jl. Kenanga No. 8, Jakarta' },
    { id: 'p3', account_id: 'u-pasien', no_rm: 'RM-000003', nik: '3174012345678903', nama_lengkap: 'Rina Kartika', tanggal_lahir: '1998-02-03', jenis_kelamin: 'P', nama_penanggung_jawab: 'Dedi Kartika', nomor_wa: '081377788899', alamat: 'Jl. Anggrek No. 2, Jakarta' },
  ],
  services: [
    { id: 1, kode: 'IBU_HAMIL', nama: 'Ibu Hamil', avg_duration_minutes: 30 },
    { id: 2, kode: 'IBU_BERSALIN', nama: 'Ibu Bersalin', avg_duration_minutes: 30 },
    { id: 3, kode: 'IMUNISASI', nama: 'Imunisasi', avg_duration_minutes: 15 },
    { id: 4, kode: 'KB', nama: 'KB', avg_duration_minutes: 15 },
    { id: 5, kode: 'BEROBAT', nama: 'Berobat', avg_duration_minutes: 20 },
    { id: 6, kode: 'PIJAT_BAYI', nama: 'Pijat Bayi', avg_duration_minutes: 45 },
    { id: 7, kode: 'USG', nama: 'USG', avg_duration_minutes: 20 },
    { id: 8, kode: 'PROMIL', nama: 'Promil', avg_duration_minutes: 30 },
  ],
  visits: [
    { id: 'v1', patient_id: 'p1', service: { id: 1, nama: 'Ibu Hamil' }, visit_date: '2026-10-20', sesi: 'pagi_siang', queue_number: 4, status: 'selesai', keluhan: 'Mual berlebihan', registered_at: '2026-10-20T08:00:00+07:00', started_at: '2026-10-20T09:00:00+07:00', finished_at: '2026-10-20T09:20:00+07:00' },
    { id: 'v2', patient_id: 'p1', service: { id: 7, nama: 'USG' }, visit_date: '2026-09-15', sesi: 'sore_malam', queue_number: 2, status: 'selesai', keluhan: 'Kontrol kandungan', registered_at: '2026-09-15T15:00:00+07:00', started_at: '2026-09-15T16:00:00+07:00', finished_at: '2026-09-15T16:20:00+07:00' },
  ] as any[],
  records: {
    v1: { visit_id: 'v1', patient_note: 'Perbanyak minum dan istirahat', next_control_date: '2026-11-20', examined_by: 'u-bidan', created_at: '2026-10-20T09:20:00+07:00' },
  } as Record<string, any>,
  queueCounter: {} as Record<string, number>,
}
export const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36)