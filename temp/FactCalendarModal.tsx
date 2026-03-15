import { X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { getESTDateString, parseDateString } from '../lib/dateUtils';

interface FactCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

interface MonthCalendar {
  year: number;
  month: number;
  days: (number | null)[];
}

export function FactCalendarModal({ isOpen, onClose, selectedDate, onDateSelect }: FactCalendarModalProps) {
  const [availableDates, setAvailableDates] = useState<Set<string>>(new Set());
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date } | null>(null);

  useEffect(() => { if (isOpen) fetchAvailableDates(); }, [isOpen]);

  async function fetchAvailableDates() {
    try {
      const { data } = await supabase.from('facts').select('date').order('date', { ascending: true });
      if (data) {
        const dateSet = new Set<string>();
        let minDate: Date | null = null;
        let maxDate: Date | null = null;
        data.forEach(item => {
          if (item.date) {
            const dateStr = typeof item.date === 'string' ? item.date.split('T')[0] : new Date(item.date).toISOString().split('T')[0];
            dateSet.add(dateStr);
            const date = new Date(dateStr);
            if (!minDate || date < minDate) minDate = date;
            if (!maxDate || date > maxDate) maxDate = date;
          }
        });
        setAvailableDates(dateSet);
        if (minDate && maxDate) setDateRange({ start: minDate, end: maxDate });
      }
    } catch (e) { console.error(e); }
  }

  if (!isOpen || !dateRange) return null;

  const handleDateClick = (dateStr: string) => {
    onDateSelect(parseDateString(dateStr));
    onClose();
  };

  const generateCalendarMonths = (): MonthCalendar[] => {
    const months: MonthCalendar[] = [];
    const current = new Date(dateRange.start);
    while (current <= dateRange.end) {
      const year = current.getFullYear();
      const month = current.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const firstDay = new Date(year, month, 1).getDay();
      const days = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
      if (days.some(day => day && availableDates.has(`${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`))) {
        months.push({ year, month, days });
      }
      current.setMonth(current.getMonth() + 1);
    }
    return months;
  };

  const calendarMonths = generateCalendarMonths();
  const selectedDateStr = getESTDateString(selectedDate);

  return (
    <div className="fixed inset-0 bg-amber-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-8 max-w-5xl w-full border-8 border-amber-600 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-black text-amber-900 uppercase">Browse Dates</h2>
          <button onClick={onClose} className="p-2 text-amber-700 hover:bg-amber-100 rounded-full"><X size={28} /></button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {calendarMonths.map(({ year, month, days }) => (
            <div key={`${year}-${month}`}>
              <h3 className="text-lg font-black text-amber-900 uppercase mb-4 text-center">
                {new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="grid grid-cols-7 gap-2">
                {days.map((day, i) => {
                  if (!day) return <div key={i} className="w-8 h-8" />;
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const isAvailable = availableDates.has(dateStr);
                  const isSelected = selectedDateStr === dateStr;
                  return (
                    <button
                      key={i}
                      disabled={!isAvailable}
                      onClick={() => handleDateClick(dateStr)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold border ${isSelected ? 'bg-amber-600 text-white' : isAvailable ? 'bg-white text-amber-700' : 'bg-slate-100 text-slate-300 opacity-30'}`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <button onClick={onClose} className="mt-8 w-full py-3 bg-amber-700 text-white rounded-xl font-bold">CLOSE</button>
      </div>
    </div>
  );
}