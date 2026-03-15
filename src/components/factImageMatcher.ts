// Collection of high-quality stock photo URLs from Pexels for various quote themes
const THEMATIC_IMAGES: Record<string, string[]> = {
  success: [
    'https://images.pexels.com/photos/3807517/pexels-photo-3807517.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/3583447/pexels-photo-3583447.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/3962280/pexels-photo-3962280.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  motivation: [
    'https://images.pexels.com/photos/355863/pexels-photo-355863.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/2422915/pexels-photo-2422915.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/3184298/pexels-photo-3184298.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  nature: [
    'https://images.pexels.com/photos/3714896/pexels-photo-3714896.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  peace: [
    'https://images.pexels.com/photos/1537904/pexels-photo-1537904.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  learning: [
    'https://images.pexels.com/photos/3712682/pexels-photo-3712682.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/3769714/pexels-photo-3769714.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/590016/pexels-photo-590016.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  love: [
    'https://images.pexels.com/photos/1755577/pexels-photo-1755577.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/3094215/pexels-photo-3094215.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/1587014/pexels-photo-1587014.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  art: [
    'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/3651197/pexels-photo-3651197.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/2220316/pexels-photo-2220316.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  journey: [
    'https://images.pexels.com/photos/1670582/pexels-photo-1670582.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/2398220/pexels-photo-2398220.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  default: [
    'https://images.pexels.com/photos/3729557/pexels-photo-3729557.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/3938023/pexels-photo-3938023.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/3962280/pexels-photo-3962280.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
};

const THEME_KEYWORDS: Record<string, string[]> = {
  success: ['success', 'win', 'achieve', 'goal', 'accomplish', 'triumph'],
  motivation: ['motivation', 'inspire', 'believe', 'courage', 'strength', 'persever'],
  nature: ['nature', 'tree', 'forest', 'mountain', 'ocean', 'sky', 'sun', 'water'],
  peace: ['peace', 'calm', 'quiet', 'harmony', 'serenity', 'mindful', 'meditation'],
  learning: ['learn', 'knowledge', 'education', 'grow', 'develop', 'study', 'wisdom'],
  love: ['love', 'heart', 'care', 'compassion', 'kindness', 'relationship', 'family'],
  art: ['art', 'beauty', 'creative', 'imagine', 'expression', 'design'],
  journey: ['journey', 'path', 'travel', 'adventure', 'begin', 'start'],
};

function calculateThemeScore(quoteText: string): Record<string, number> {
  const lowerText = quoteText.toLowerCase();
  const scores: Record<string, number> = {};

  for (const [theme, keywords] of Object.entries(THEME_KEYWORDS)) {
    let score = 0;
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        score += 1;
      }
    }
    scores[theme] = score;
  }

  return scores;
}

function getTopTheme(scores: Record<string, number>): string {
  const maxScore = Math.max(...Object.values(scores));
  if (maxScore === 0) return 'default';
  return Object.entries(scores).find(([_, score]) => score === maxScore)?.[0] || 'default';
}

export function getTopMatchedImageUrls(quoteText: string, limit: number = 20): string[] {
  const scores = calculateThemeScore(quoteText);
  const topTheme = getTopTheme(scores);

  const themeImages = THEMATIC_IMAGES[topTheme] || THEMATIC_IMAGES.default;
  const result: string[] = [];

  // Add primary theme images
  for (let i = 0; i < Math.min(limit / 2, themeImages.length); i++) {
    result.push(themeImages[i]);
  }

  // Add secondary and default images to reach limit
  const allThemes = Object.keys(THEMATIC_IMAGES).filter(t => t !== topTheme);
  for (const theme of allThemes) {
    if (result.length >= limit) break;
    const images = THEMATIC_IMAGES[theme];
    for (const image of images) {
      if (result.length >= limit) break;
      if (!result.includes(image)) {
        result.push(image);
      }
    }
  }

  // Shuffle result for variety
  return result.sort(() => Math.random() - 0.5).slice(0, limit);
}
