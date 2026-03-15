import { supabase } from '../lib/supabase';

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function getGradientFallback(category: string = 'quotes'): string {
  const gradients: Record<string, [string, string]> = {
    'quotes': ['#0ea5e9', '#0284c7'],
    'jokes': ['#a855f7', '#9333ea'],
    'facts': ['#10b981', '#059669'],
    'songs': ['#f43f5e', '#e11d48'],
    'scores': ['#ef4444', '#dc2626'],
  };
  return gradients[category]?.[0] || '#0ea5e9';
}

async function getSmartMatchedImage(category: string = 'quotes'): Promise<string | null> {
  try {
    const { data: bgImages, error } = await supabase
      .from('background_images')
      .select('url')
      .eq('category', category)
      .limit(100);

    if (!error && bgImages && bgImages.length > 0) {
      const randomIndex = Math.floor(Math.random() * bgImages.length);
      return bgImages[randomIndex].url;
    }

    return null;
  } catch (error) {
    console.error('Failed to fetch background images:', error);
    return null;
  }
}

export async function generateQuoteImageWithBackground(
  quoteText: string,
  quoteAuthor?: string,
  backgroundUrl?: string,
  category: string = 'quotes'
): Promise<File | null> {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    canvas.width = 1200;
    canvas.height = 630;

    let imageUrl = backgroundUrl;
    if (!imageUrl) {
      imageUrl = await getSmartMatchedImage(category);
    }

    const bgImg = imageUrl ? await loadImage(imageUrl) : null;

    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
    } else {
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      const startColor = getGradientFallback(category);
      gradient.addColorStop(0, startColor);
      gradient.addColorStop(1, '#333333');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxWidth = 1000;
    const words = quoteText.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    words.forEach(word => {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    });
    if (currentLine) lines.push(currentLine);

    const lineHeight = 60;
    const startY = canvas.height / 2 - (lines.length * lineHeight) / 2;

    ctx.font = 'bold 52px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    lines.forEach((line, index) => {
      const prefix = index === 0 ? '\u201C' : '';
      const suffix = index === lines.length - 1 ? '\u201D' : '';
      ctx.fillText(prefix + line + suffix, canvas.width / 2, startY + index * lineHeight);
    });

    if (quoteAuthor) {
      ctx.font = 'italic 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#f0f9ff';
      ctx.fillText(`\u2014 ${quoteAuthor}`, canvas.width / 2, startY + lines.length * lineHeight + 40);
    }

    ctx.font = 'bold 48px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.fillText('QuoteoftheDay.com', canvas.width - 40, canvas.height - 40);

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(new File([blob], 'quote-share.png', { type: 'image/png' }));
        } else {
          resolve(null);
        }
      }, 'image/png');
    });
  } catch (error) {
    console.error('Failed to generate quote image:', error);
    return null;
  }
}
