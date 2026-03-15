import { useState, useEffect } from 'react';
import { ExternalHeader } from './components/ExternalHeader';
import { ExternalFooter } from './components/ExternalFooter';
import { Box1 } from './components/Box1';
import { Box2 } from './components/Box2';
import { Box3 } from './components/Box3';
import { FactCalendarModal } from './components/FactCalendarModal';
import { supabase } from './lib/supabase';
import { getESTDateString, parseDateString } from './lib/dateUtils';

interface FactSubcategory { id: string; name: string; icon: string; }
interface DailyFact { id: string; content: string; subcategory: string; date: string; source_url?: string; }

// Tier 1: Hand-picked icons for established categories
const PRIORITY_ICONS: Record<string, string> = {
  science: '🔬', history: '📜', nature: '🦁', technology: '⚡',
  space: '🚀', 'human-body': '🧠', geography: '🌍',
  puns: '🤣', 'knock-knock': '🚪', inspirational: '✨', 
  philosophy: '🏛️', wisdom: '🦉', motivation: '🏃'
};

// Tier 2: Curated backup pool for shorter or common unknown terms
const BACKUP_POOL = ['💡', '🌟', '🎨', '🌈', '🧩', '💬', '📢', '🎲', '🏷️', '📌'];

/**
 * Tiered Icon Generation:
 * Provides a stable icon for any text string provided by the database or AI.
 */
const getCategoryIcon = (name: string) => {
  const normalized = name.toLowerCase().trim();
  if (PRIORITY_ICONS[normalized]) return PRIORITY_ICONS[normalized];

  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = normalized.charCodeAt(i) + ((hash << 5) - hash);
  }
  const absoluteHash = Math.abs(hash);

  if (normalized.length < 5) {
    return BACKUP_POOL[absoluteHash % BACKUP_POOL.length];
  }

  // Tier 3: Pure dynamic generation from Unicode emoji blocks
  const emojiCodePoint = 0x1F300 + (absoluteHash % 767); 
  return String.fromCodePoint(emojiCodePoint);
};

function App() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [availableCategories, setAvailableCategories] = useState<FactSubcategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [fact, setFact] = useState<DailyFact | null>(null);
  const [loading, setLoading] = useState(true);
  const [calendarOpen, setCalendarOpen] = useState(false);

  async function fetchAvailableDates() {
    try {
      const { data, error } = await supabase.from('facts').select('date').order('date', { ascending: false });
      if (error) throw error;
      if (data) {
        const dateSet = new Set<string>();
        data.forEach(item => {
          const dateStr = typeof item.date === 'string' ? item.date.split('T')[0] : new Date(item.date).toISOString().split('T')[0];
          dateSet.add(dateStr);
        });
        const sortedDates = Array.from(dateSet).sort().reverse();
        setAvailableDates(sortedDates);
        const todayEST = getESTDateString(new Date());
        if (sortedDates.includes(todayEST)) setSelectedDate(new Date());
        else if (sortedDates.length > 0) setSelectedDate(parseDateString(sortedDates[0]));
      }
    } catch (e) { console.error(e); }
  }

  useEffect(() => { fetchAvailableDates(); }, []);

  // Fetch dynamic categories and assign dynamic icons
  useEffect(() => {
    async function fetchCategories() {
      const dateStr = getESTDateString(selectedDate);
      const { data } = await supabase.from('facts').select('subcategory').eq('date', dateStr);
      
      if (data) {
        const categoryMap = new Map<string, string>();
        data.forEach(item => {
          const raw = item.subcategory || 'general';
          categoryMap.set(raw.toLowerCase().trim(), raw.trim());
        });

        const cats: FactSubcategory[] = Array.from(categoryMap.entries()).map(([id, originalName]) => ({
          id: id,
          name: originalName.charAt(0).toUpperCase() + originalName.slice(1).toLowerCase(),
          icon: getCategoryIcon(id)
        })).slice(0, 4);

        setAvailableCategories(cats);

        if (!selectedCategory || !cats.find(c => c.id === selectedCategory)) {
          setSelectedCategory(cats[0]?.id || null);
        }
      }
    }
    fetchCategories();
  }, [selectedDate]);

  useEffect(() => {
    if (selectedCategory) {
      setLoading(true);
      const dateStr = getESTDateString(selectedDate);
      supabase.from('facts').select('*')
        .ilike('subcategory', selectedCategory)
        .eq('date', dateStr)
        .maybeSingle()
        .then(({ data }) => {
          setFact(data);
          setLoading(false);
        });
    }
  }, [selectedCategory, selectedDate]);

  const handleDateSelect = (date: Date) => {
    setSelectedDate(parseDateString(getESTDateString(date)));
    setCalendarOpen(false);
  };

  const handlePreviousDate = () => {
    const idx = availableDates.indexOf(getESTDateString(selectedDate));
    if (idx < availableDates.length - 1) setSelectedDate(parseDateString(availableDates[idx + 1]));
  };

  const handleNextDate = () => {
    const idx = availableDates.indexOf(getESTDateString(selectedDate));
    if (idx > 0) setSelectedDate(parseDateString(availableDates[idx - 1]));
  };

  const handleRandomDate = () => {
    const randomStr = availableDates[Math.floor(Math.random() * availableDates.length)];
    if (randomStr) setSelectedDate(parseDateString(randomStr));
  };

  const currentIndex = availableDates.indexOf(getESTDateString(selectedDate));
  const hasPrevious = currentIndex >= 0 && currentIndex < availableDates.length - 1;
  const hasNext = currentIndex > 0;

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50">
      <ExternalHeader />
      <Box1 date={selectedDate} />
      <FactCalendarModal isOpen={calendarOpen} onClose={() => setCalendarOpen(false)} selectedDate={selectedDate} onDateSelect={handleDateSelect} />
      <div className="max-w-7xl w-full mx-auto px-0 py-4 sm:py-6">
        <Box2
          availableDates={availableDates}
          selectedDate={selectedDate}
          onDateChange={handleDateSelect}
          availableCategories={availableCategories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          hasPrevious={hasPrevious}
          hasNext={hasNext}
          onPreviousDate={handlePreviousDate}
          onNextDate={handleNextDate}
          onRandomDate={handleRandomDate}
          onSearch={() => {}} 
          isLoading={loading}
          onCalendarOpen={() => setCalendarOpen(true)}
        />
      </div>
      <div className="flex-1 flex flex-col max-w-7xl w-full mx-auto px-0">
        <Box3 fact={fact} isLoading={loading} onShare={() => {}} />
      </div>
      <ExternalFooter />
    </div>
  );
}

export default App;