import { useState, useEffect, useCallback, useRef } from 'react';
import { X, Download, RefreshCw, ChevronLeft, ChevronRight, Share2, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { generateQuoteImageWithBackground } from '../services/canvasImageGenerator';
import { getTopMatchedImageUrls } from '../lib/quoteImageMatcher';

interface QuoteShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  quoteText: string;
  quoteAuthor?: string;
}

const CYCLE_INTERVAL_MS = 12000;

export function QuoteShareModal({ isOpen, onClose, quoteText, quoteAuthor }: QuoteShareModalProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [matchedUrls, setMatchedUrls] = useState<string[]>([]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const urlRef = useRef<string | null>(null);

  const generateForIndex = useCallback(async (urls: string[], index: number) => {
    setIsGenerating(true);
    const bgUrl = urls[index];
    const file = await generateQuoteImageWithBackground(quoteText, quoteAuthor, bgUrl);
    if (file) {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const objUrl = URL.createObjectURL(file);
      urlRef.current = objUrl;
      setImageUrl(objUrl);
      setImageFile(file);
    }
    setIsGenerating(false);
  }, [quoteText, quoteAuthor]);

  useEffect(() => {
    if (!isOpen) return;

    const urls = getTopMatchedImageUrls(quoteText, 20);
    setMatchedUrls(urls);
    setCurrentIndex(0);

    if (urls.length > 0) {
      generateForIndex(urls, 0);
    }

    return () => {
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }
      setImageUrl(null);
      setImageFile(null);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, quoteText, quoteAuthor, generateForIndex]);

  // Option 1: Share Link (Triggers Rich Preview in iMessage/WhatsApp)
  const handleShareLink = useCallback(async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({
        title: 'Quote of the Day',
        text: `"${quoteText}"\n\n— ${quoteAuthor || 'Unknown'}\n\nShared via QuoteofDay.com`,
        url: 'https://www.quoteofday.com',
      });
    } catch (error) {
      if ((error as Error).name !== 'AbortError') console.error('Link share failed');
    }
  }, [quoteText, quoteAuthor]);

  // Option 2: Share the Custom Image
  const handleSharePhoto = useCallback(async () => {
    if (!navigator.share || !imageFile) return;
    try {
      await navigator.share({
        files: [imageFile],
        title: 'Quote Design',
        text: `Check out this quote design from QuoteofDay.com!`
      });
    } catch (error) {
      if ((error as Error).name !== 'AbortError') console.error('Photo share failed');
    }
  }, [imageFile]);

  const handleDownloadImage = () => {
    if (imageUrl) {
      const a = document.createElement('a');
      a.href = imageUrl;
      a.download = 'quote-of-the-day.png';
      a.click();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 flex items-center justify-center z-50 p-3 sm:p-4">
        <div className="bg-white rounded-[2rem] shadow-2xl max-w-lg w-full flex flex-col overflow-hidden" style={{ maxHeight: '95dvh' }}>
          
          <div className="flex-shrink-0 flex justify-between items-center p-5 border-b bg-slate-50">
            <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">Share Quote</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition"><X size={24} /></button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            
            {/* OPTION 1: LINK SHARE */}
            <section className="space-y-3">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600 flex items-center gap-2">
                <ExternalLink size={14} /> Option 1: Rich Text Link
              </h3>
              <div className="rounded-xl overflow-hidden border-2 border-amber-100 bg-amber-50/30 p-4 text-center">
                <img src="https://quoteofday.com/img/Quoteofday_Full.png" alt="Logo" className="h-12 mx-auto mb-2 object-contain" />
                <p className="text-xs text-amber-800 font-medium">Shows a clickable preview in messages</p>
              </div>
              <button
                onClick={handleShareLink}
                className="w-full py-3 bg-amber-50 text-amber-700 rounded-xl font-bold text-sm hover:bg-amber-100 transition-colors flex items-center justify-center gap-2"
              >
                <Share2 size={18} /> Send As Text
              </button>
            </section>

            <div className="h-px bg-slate-100" />

            {/* OPTION 2: PHOTO SHARE */}
            <section className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-600 flex items-center gap-2">
                  <ImageIcon size={14} /> Option 2: Custom Photo Art
                </h3>
                <button 
                  onClick={() => generateForIndex(matchedUrls, (currentIndex + 1) % matchedUrls.length)}
                  className="text-[10px] font-bold text-slate-400 hover:text-cyan-600 flex items-center gap-1"
                >
                  <RefreshCw size={12} className={isGenerating ? 'animate-spin' : ''} /> NEW IMAGE
                </button>
              </div>
              <div className="relative rounded-2xl overflow-hidden border-2 border-cyan-100 shadow-lg group">
                {imageUrl ? (
                  <img src={imageUrl} alt="Custom Quote" className="w-full h-auto" />
                ) : (
                  <div className="aspect-[1200/630] bg-slate-50 flex items-center justify-center italic text-slate-300">Generating Art...</div>
                )}
                {imageUrl && (
                  <button
                    onClick={handleDownloadImage}
                    className="absolute bottom-3 right-3 bg-white/90 p-2 rounded-full shadow-lg text-cyan-600 hover:bg-white"
                  >
                    <Download size={18} />
                  </button>
                )}
              </div>
              <button
                onClick={handleSharePhoto}
                disabled={!imageFile || isGenerating}
                className="w-full py-3 bg-cyan-600 text-white rounded-xl font-bold text-sm hover:bg-cyan-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ImageIcon size={18} /> Send As Photo
              </button>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
