import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck2, Clock, Pencil, Phone, Plus, Trash2, X } from 'lucide-react';
import { CustomDatePicker } from '../common/CustomDatePicker';
import { useSalon } from '../../context/SalonContext';
import { formatIndonesianDayShort, getTodayISO } from '../../utils/formatters';

function StaffScheduleView() {
  const { staff, schedules, addSchedule, updateSchedule, deleteSchedule } = useSalon();
  const [tabType, setTabType] = useState('Jadwal Kerja');
  const [staffFilter, setStaffFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSch, setEditingSch] = useState(null);
  const [formStaffId, setFormStaffId] = useState(staff[0]?.id || '');
  const [formType, setFormType] = useState('Jadwal Kerja');
  const [formDate, setFormDate] = useState(getTodayISO());
  const [formDateError, setFormDateError] = useState('');
  const [formStart, setFormStart] = useState('08.00');
  const [formEnd, setFormEnd] = useState('17.30');

  const filteredSchedules = useMemo(() => {
    return schedules.filter((s) => {
      const matchType = s.type === tabType;
      const matchStaff = staffFilter === 'ALL' || s.staffId === staffFilter;
      const matchDate = !dateFilter || s.date === dateFilter;
      return matchType && matchStaff && matchDate;
    });
  }, [schedules, tabType, staffFilter, dateFilter]);

  const openAdd = () => {
    setEditingSch(null);
    setFormStaffId(staff[0]?.id || '');
    setFormType(tabType);
    setFormDate(getTodayISO());
    setFormDateError('');
    setFormStart('08.00');
    setFormEnd('17.30');
    setModalOpen(true);
  };

  const openEdit = (sch) => {
    setEditingSch(sch);
    setFormStaffId(sch.staffId);
    setFormType(sch.type);
    setFormDate(sch.date);
    setFormDateError('');
    setFormStart(sch.startTime);
    setFormEnd(sch.endTime);
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formDate) {
      setFormDateError('Tanggal wajib dipilih.');
      return;
    }
    setFormDateError('');
    const selectedStaff = staff.find((s) => s.id === formStaffId) || staff[0];
    if (!selectedStaff) return;
    const payload = {
      staffId: selectedStaff.id,
      staffName: selectedStaff.name,
      type: formType,
      date: formDate,
      startTime: formStart,
      endTime: formEnd,
      active: true,
    };
    if (editingSch) {
      updateSchedule(editingSch.id, payload);
    } else {
      addSchedule(payload);
    }
    setTabType(formType);
    setModalOpen(false);
  };

  return (
    <div className="relative mx-auto w-full max-w-[1400px] px-5 pt-4 pb-8 sm:px-7 lg:px-10 lg:pt-8">
      <div className="relative z-10">
        <h1 className="font-serif-brand text-[25px] font-bold text-[#882D49]">Jadwal Staff</h1>
        <p className="text-[12.5px] font-semibold text-[#882D49]">
          Atur jadwal kerja dan hari libur staff
        </p>

        {/* Toggle Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {['Jadwal Kerja', 'Hari Libur'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTabType(t)}
              className={`rounded-2xl py-2.5 font-serif-brand text-[15px] font-bold transition-all cursor-pointer ${
                tabType === t ? 'tactile-btn-rose text-white' : 'tactile-card text-[#882D49]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <select
            value={staffFilter}
            onChange={(e) => setStaffFilter(e.target.value)}
            aria-label="Pilih staff"
            className="tactile-card rounded-xl px-3 py-2 text-[12.5px] font-semibold text-[#882D49] cursor-pointer"
          >
            <option value="ALL">Pilih staff (Semua)</option>
            {staff.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>

          <div>
            <CustomDatePicker
              value={dateFilter}
              onChange={setDateFilter}
              ariaLabel="Pilih tanggal jadwal"
              placeholder="Semua tanggal"
            />
          </div>
        </div>

        <div className="mt-3 flex justify-end">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={openAdd}
            className="tactile-btn-rose text-white rounded-2xl px-4 py-2 flex items-center gap-1.5 font-serif-brand text-[14px] font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Jadwal</span>
          </motion.button>
        </div>

        {/* Schedule Cards */}
        <div className="mt-3.5 grid gap-3 md:grid-cols-2">
          {filteredSchedules.length === 0 ? (
            <div className="tactile-card rounded-2xl p-6 text-center text-[13px] text-[#7A4B5A]">
              Belum ada data {tabType.toLowerCase()} untuk filter ini.
            </div>
          ) : (
            filteredSchedules.map((sch) => (
              <div
                key={sch.id}
                className="tactile-card rounded-2xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <h3 className="font-serif-brand text-[17px] font-bold text-[#2D1820]">
                    {sch.staffName}
                  </h3>
                  <p className="text-[12px] text-[#5C3A45] flex items-center gap-2">
                    <CalendarCheck2 className="w-4 h-4 text-[#882D49]" />
                    <span>{formatIndonesianDayShort(sch.date)}</span>
                  </p>
                  <p className="text-[12px] font-semibold text-[#2D1820] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#882D49]" />
                    <span>
                      {sch.startTime} - {sch.endTime}
                    </span>
                  </p>
                </div>

                <div className="flex flex-col items-end gap-3 shrink-0">
                  <span
                    className={`rounded-lg px-3 py-0.5 text-[11px] font-bold ${
                      sch.type === 'Hari Libur'
                        ? 'bg-[#FDE68A] text-[#92400E]'
                        : 'bg-[#C8E6C9] text-[#2E7D32]'
                    }`}
                  >
                    {sch.type === 'Hari Libur' ? 'Libur' : 'Aktif'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(sch)}
                      aria-label="Edit jadwal"
                      className="p-1.5 rounded-lg text-[#6E223B] hover:bg-[#FCE4EC] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSchedule(sch.id)}
                      aria-label="Hapus jadwal"
                      className="p-1.5 rounded-lg text-[#C62828] hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal Add/Edit Schedule */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="max-h-[calc(100dvh-2rem)] w-full max-w-[350px] overflow-y-auto rounded-2xl border border-[#F4D0DC] bg-white p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-brand text-[18px] font-bold text-[#882D49]">
                {editingSch ? 'Edit Jadwal Staff' : 'Tambah Jadwal Staff'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#882D49] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-[12px] font-semibold text-[#5C3A45]">Staff</label>
              <select
                value={formStaffId}
                onChange={(e) => setFormStaffId(e.target.value)}
                className="mt-1 w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px]"
              >
                {staff.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[12px] font-semibold text-[#5C3A45]">Jenis</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-white border border-[#F3C6D3] px-2.5 py-2 text-[12.5px]"
                >
                  <option value="Jadwal Kerja">Jadwal Kerja</option>
                  <option value="Hari Libur">Hari Libur</option>
                </select>
              </div>
              <div>
                <label className="text-[12px] font-semibold text-[#5C3A45]">Tanggal</label>
                <CustomDatePicker
                  value={formDate}
                  onChange={(newDate) => {
                    setFormDate(newDate);
                    setFormDateError('');
                  }}
                  ariaLabel="Tanggal jadwal"
                  className="mt-1"
                />
                {formDateError && (
                  <p className="mt-1 text-[11px] font-medium text-red-600" role="alert">
                    {formDateError}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[12px] font-semibold text-[#5C3A45]">Jam Mulai</label>
                <input
                  type="text"
                  value={formStart}
                  onChange={(e) => setFormStart(e.target.value)}
                  placeholder="08.00"
                  className="mt-1 w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px]"
                />
              </div>
              <div>
                <label className="text-[12px] font-semibold text-[#5C3A45]">Jam Selesai</label>
                <input
                  type="text"
                  value={formEnd}
                  onChange={(e) => setFormEnd(e.target.value)}
                  placeholder="17.30"
                  className="mt-1 w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full tactile-btn-primary text-white rounded-xl py-2.5 font-serif-brand text-[15px] font-bold cursor-pointer"
            >
              Simpan Jadwal
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function StaffTab({ mode, onChangeMode }) {
  const { staff, addStaff, updateStaff, deleteStaff } = useSalon();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [specialty, setSpecialty] = useState('Eyelash & Nails Specialist');
  const [active, setActive] = useState(true);

  const openAdd = () => {
    setEditingMember(null);
    setName('');
    setPhone('');
    setSpecialty('Eyelash & Nails Specialist');
    setActive(true);
    setModalOpen(true);
  };

  const openEdit = (member) => {
    setEditingMember(member);
    setName(member.name);
    setPhone(member.phone);
    setSpecialty(member.specialty || 'Therapist');
    setActive(member.active !== false);
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    if (editingMember) {
      updateStaff(editingMember.id, { name: name.trim(), phone: phone.trim(), specialty, active });
    } else {
      addStaff({ name: name.trim(), phone: phone.trim(), specialty, active });
    }
    setModalOpen(false);
  };

  if (mode === 'schedule') {
    return <StaffScheduleView />;
  }

  return (
    <div className="relative mx-auto w-full max-w-[1400px] px-5 pt-4 pb-8 sm:px-7 lg:px-10 lg:pt-8">
      <div className="relative z-10">
        <h1 className="font-serif-brand text-[25px] font-bold text-[#882D49]">Staff</h1>
        <p className="text-[12.5px] font-semibold text-[#882D49]">
          Kelola Data Staff yang Melayani Treatment
        </p>

        {/* Action Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onChangeMode('schedule')}
            className="tactile-btn-rose text-white rounded-2xl py-2.5 font-serif-brand text-[14.5px] font-bold cursor-pointer"
          >
            Jadwal Staff
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={openAdd}
            className="tactile-btn-rose text-white rounded-2xl py-2.5 flex items-center justify-center gap-1.5 font-serif-brand text-[14.5px] font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah staff</span>
          </motion.button>
        </div>

        {/* Staff List */}
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {staff.map((member) => (
            <div
              key={member.id}
              className="tactile-card rounded-2xl p-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 shrink-0 rounded-full bg-gradient-to-br from-[#FCE4EC] to-[#F3A8C1] border border-[#F3C6D3] flex items-center justify-center text-[#882D49] font-serif-brand text-[18px] font-bold">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif-brand text-[16.5px] font-bold text-[#2D1820] truncate">
                    {member.name}
                  </h3>
                  <p className="text-[12px] font-semibold text-[#882D49] flex items-center gap-1.5 mt-0.5">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{member.phone}</span>
                  </p>
                  {member.specialty && (
                    <p className="text-[11px] text-[#7A4B5A] truncate">{member.specialty}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <span
                  className={`rounded-lg px-3 py-0.5 text-[11px] font-bold ${
                    member.active !== false
                      ? 'bg-[#C8E6C9] text-[#2E7D32]'
                      : 'bg-[#E2E8F0] text-[#475569]'
                  }`}
                >
                  {member.active !== false ? 'Aktif' : 'Nonaktif'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(member)}
                    aria-label={`Edit ${member.name}`}
                    className="p-1.5 rounded-lg text-[#6E223B] hover:bg-[#FCE4EC] cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(member.id)}
                    aria-label={`Hapus ${member.name}`}
                    className="p-1.5 rounded-lg text-[#C62828] hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add/Edit Staff Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="max-h-[calc(100dvh-2rem)] w-full max-w-[350px] overflow-y-auto rounded-2xl border border-[#F4D0DC] bg-white p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-brand text-[18px] font-bold text-[#882D49]">
                {editingMember ? 'Edit Data Staff' : 'Tambah Staff Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#882D49] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-[12px] font-semibold text-[#5C3A45]">Nama Lengkap</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama terapis..."
                className="mt-1 w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px]"
              />
            </div>

            <div>
              <label className="text-[12px] font-semibold text-[#5C3A45]">Nomor Telepon</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="mt-1 w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px]"
              />
            </div>

            <div>
              <label className="text-[12px] font-semibold text-[#5C3A45]">Spesialisasi</label>
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="mt-1 w-full rounded-xl bg-white border border-[#F3C6D3] px-3 py-2 text-[13px]"
              />
            </div>

            <label className="flex items-center gap-2 text-[13px] font-semibold text-[#2D1820] cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="accent-[#882D49]"
              />
              <span>Status Aktif</span>
            </label>

            <button
              type="submit"
              className="w-full tactile-btn-primary text-white rounded-xl py-2.5 font-serif-brand text-[15px] font-bold cursor-pointer"
            >
              Simpan
            </button>
          </form>
        </div>
      )}

      {/* Delete Staff Confirm */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="max-h-[calc(100dvh-2rem)] w-full max-w-[330px] overflow-y-auto rounded-2xl border border-[#F4D0DC] bg-white p-5 shadow-2xl text-center">
            <h3 className="font-serif-brand text-[18px] font-bold text-[#882D49]">
              Hapus Data Staff?
            </h3>
            <p className="mt-1.5 text-[12.5px] text-[#5C3A45]">
              Staff beserta jadwal kerjanya akan dihapus dari sistem.
            </p>
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 tactile-card rounded-xl py-2 text-[13px] font-semibold text-[#882D49] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteStaff(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="flex-1 rounded-xl bg-[#C62828] text-white py-2 text-[13px] font-semibold cursor-pointer"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
