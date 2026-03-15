import { Share2 } from 'lucide-react';
import { useState } from 'react';
import { JokeShareModal } from './JokeShareModal';
import { parseDateString } from '../lib/dateUtils';

interface Box3Props {
  joke: {
    id: string;
    content: string;
    subcategory: string;
    date: string;
  } | null;
  isLoading: boolean;
}

const CATEGORY_COLORS: Record<string, string> = {
  pun: 'text-yellow-600 border-yellow-600',
  'knock-knock': 'text-amber-600 border-amber-600',
  clean: 'text-green-600 border-green-600',
  dark: 'text-slate-600 border-slate-600',
  general: 'text-yellow-600 border-yellow-600',
  funny: 'text-orange-600 border-orange-600',
};

export function Box3({ joke, isLoading }: Box3Props) {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  if (isLoading || !joke) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-amber-800 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const colorClass = CATEGORY_COLORS[joke.subcategory] || CATEGORY_COLORS.general;

  const formattedDate = parseDateString(joke.date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <>
      <div className="flex-1 bg-white border-4 border-amber-800 rounded-2xl p-4 sm:p-6 mx-4 sm:mx-6 lg:mx-8 my-4 sm:my-6 flex flex-col shadow-xl">

        <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-8">
          <span className="text-slate-500 font-bold text-[10px] sm:text-xs uppercase tracking-tight">
            {formattedDate}
          </span>
          <span className={`${colorClass} font-black text-[10px] sm:text-xs uppercase px-2 py-0.5 border-2 rounded tracking-tighter`}>
            {joke.subcategory}
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center text-center py-10">
          <p className="text-xl sm:text-3xl font-bold text-slate-800 leading-snug max-w-2xl px-2">
            {joke.content}
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100">
          <button
            onClick={() => setIsShareModalOpen(true)}
            className="w-full py-4 bg-gradient-to-r from-amber-700 to-amber-800 text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
          >
            <Share2 className="w-5 h-5" />
            <span>Share This Joke</span>
          </button>
        </div>
      </div>

      <JokeShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        jokeText={joke.content}
        category={joke.subcategory}
      />
    </>
  );
}
