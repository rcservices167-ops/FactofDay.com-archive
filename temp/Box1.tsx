import { Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getESTDateString } from '../lib/dateUtils';

interface Box1Props {
  date?: Date;
}

export function Box1({ date }: Box1Props) {
  const [timeUntilMidnight, setTimeUntilMidnight] = useState('');
  const [todayDate, setTodayDate] = useState(new Date());

  useEffect(() => {
    function updateTimer() {
      const now = new Date();
      const estDateString = getESTDateString(now);
      const [year, month, day] = estDateString.split('-').map(Number);
      const estDate = new Date(year, month - 1, day, 0, 0, 0);
      setTodayDate(estDate);

      const tomorrow = new Date(estDate);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const diff = tomorrow.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeUntilMidnight(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
    }

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const displayDate = todayDate;

  const formattedDate = displayDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const mobileDate = displayDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: '2-digit'
  });

  return (
    <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-4 border-amber-800 rounded-2xl py-4 sm:py-5 mx-4 sm:mx-6 lg:mx-8 my-4 sm:my-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-shrink-0">
            <img
              src="/JokeofDay_Website.png"
              alt="Joke of the Day"
              className="h-12 sm:h-16 w-auto"
            />
          </div>

          <div className="text-center flex-1">
            <p className="text-xs sm:text-sm font-semibold text-amber-700 uppercase tracking-wider mb-1">
              Today
            </p>
            <p className="hidden sm:block text-sm sm:text-base font-bold text-slate-800">
              {formattedDate}
            </p>
            <p className="sm:hidden text-xs font-bold text-slate-800">
              {mobileDate}
            </p>
          </div>

          <div className="text-right flex-shrink-0">
            <p className="text-xs sm:text-sm font-semibold text-amber-700 uppercase tracking-wider mb-1 flex items-center justify-end gap-1">
              <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Next Joke</span>
              <span className="sm:hidden">Next</span>
            </p>
            <p className="text-sm sm:text-lg font-bold text-amber-900 font-mono">
              {timeUntilMidnight}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
