import { Share2 } from 'lucide-react';
import { useState } from 'react';
import { FactShareModal } from './FactShareModal';
import { parseDateString } from '../lib/dateUtils';

interface Box3Props {
  fact: {
    id: string;
    content: string;
    subcategory: string;
    date: string;
  } | null;
  isLoading: boolean;
  onShare: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  science: 'text-blue-700 border-blue-700',
  history: 'text-amber-700 border-amber-700',
  nature: 'text-green-700 border-green-700',
  technology: 'text-purple-700 border-purple-700',
  space: 'text-indigo-700 border-indigo-700',
  geography: 'text-teal-700 border-teal-700',
  general: 'text-amber-700 border-amber-700',
};

export function Box3({ fact, isLoading }: Box3Props) {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  if (isLoading || !fact) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-amber-800 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const colorClass = CATEGORY_COLORS[fact.subcategory.toLowerCase()] || CATEGORY_COLORS.general;

  const formattedDate = parseDateString(fact.date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/New_York'
  });

  return (
    <>
      <div className="flex-1 bg-gradient-to-br from-amber-50 to-yellow-50 border-4 border-amber-800 rounded-2xl p-4 sm:p-6 mx-4 sm:mx-6 lg:mx-8 my-4 sm:my-6 flex flex-col shadow-xl">

        <div className="flex justify-between items-center border-b border-amber-200 pb-3 mb-8">
          <span className="text-amber-800 font-bold text-[10px] sm:text-xs uppercase tracking-tight">
            {formattedDate}
          </span>
          <span className={`${colorClass} font-black text-[10px] sm:text-xs uppercase px-2 py-0.5 border-2 rounded tracking-tighter`}>
            {fact.subcategory}
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center text-center py-10">
          <p className="text-xl sm:text-3xl font-bold text-slate-800 leading-snug max-w-2xl px-2">
            {fact.content}
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-amber-200 space-y-3">
          <button
            onClick={() => setIsShareModalOpen(true)}
            className="w-full py-4 bg-gradient-to-r from-amber-700 to-amber-800 text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
          >
            <Share2 className="w-5 h-5" />
            <span>Share This Fact</span>
          </button>

          <div className="flex justify-center">
            <a
              href="https://amzn.to/4ra1yqL"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg font-bold shadow-md hover:shadow-lg hover:scale-[1.02] transition-all text-center"
            >
          Today's Book Deals on Amazon
            </a>
          </div>
        </div>
       
      </div>

      <FactShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        factText={fact.content}
        subcategory={fact.subcategory}
      />
    </>
  );
}
