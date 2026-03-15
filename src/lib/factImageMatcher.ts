const THEMATIC_IMAGES: Record<string, string[]> = {
  science: [
    'https://images.pexels.com/photos/2280549/pexels-photo-2280549.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/256262/pexels-photo-256262.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/2280571/pexels-photo-2280571.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  history: [
    'https://images.pexels.com/photos/301703/pexels-photo-301703.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/2832382/pexels-photo-2832382.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/4031867/pexels-photo-4031867.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  nature: [
    'https://images.pexels.com/photos/3714896/pexels-photo-3714896.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  technology: [
    'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/373543/pexels-photo-373543.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/159299/graphic-design-studio-tracfone-programming-html-159299.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  space: [
    'https://images.pexels.com/photos/127577/pexels-photo-127577.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/2150/sky-space-dark-galaxy.jpg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/41951/solar-system-emergence-spitzer-telescope-telescope-41951.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  geography: [
    'https://images.pexels.com/photos/335393/pexels-photo-335393.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/1078850/pexels-photo-1078850.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/1366909/pexels-photo-1366909.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
  default: [
    'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/256262/pexels-photo-256262.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://images.pexels.com/photos/3729557/pexels-photo-3729557.jpeg?auto=compress&cs=tinysrgb&w=1200',
  ],
};

const THEME_KEYWORDS: Record<string, string[]> = {
  science: ['science', 'biology', 'chemistry', 'physics', 'experiment', 'research', 'study'],
  history: ['history', 'historical', 'ancient', 'war', 'empire', 'civilization', 'century'],
  nature: ['nature', 'animal', 'wildlife', 'plant', 'ocean', 'forest', 'species'],
  technology: ['technology', 'computer', 'digital', 'internet', 'software', 'innovation'],
  space: ['space', 'planet', 'star', 'galaxy', 'universe', 'astronomy', 'cosmic'],
  geography: ['geography', 'country', 'mountain', 'river', 'continent', 'earth', 'world'],
};

function calculateThemeScore(factText: string): Record<string, number> {
  const lowerText = factText.toLowerCase();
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

export function getTopMatchedImageUrls(factText: string, limit: number = 20): string[] {
  const scores = calculateThemeScore(factText);
  const topTheme = getTopTheme(scores);

  const themeImages = THEMATIC_IMAGES[topTheme] || THEMATIC_IMAGES.default;
  const result: string[] = [];

  for (let i = 0; i < Math.min(limit / 2, themeImages.length); i++) {
    result.push(themeImages[i]);
  }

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

  return result.sort(() => Math.random() - 0.5).slice(0, limit);
}
