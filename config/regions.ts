/**
 * Supported regions configuration for YouTube Trending
 * 43 countries with flags and metadata
 */

export interface Region {
  code: string;
  name: string;
  flag: string;
  continent: string;
  timezone: string;
  language: string;
}

export const SUPPORTED_REGIONS: Region[] = [
  // North America
  { code: 'US', name: 'United States', flag: '🇺🇸', continent: 'North America', timezone: 'America/New_York', language: 'en' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', continent: 'North America', timezone: 'America/Toronto', language: 'en' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽', continent: 'North America', timezone: 'America/Mexico_City', language: 'es' },

  // South America
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', continent: 'South America', timezone: 'America/Sao_Paulo', language: 'pt' },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷', continent: 'South America', timezone: 'America/Argentina/Buenos_Aires', language: 'es' },
  { code: 'CL', name: 'Chile', flag: '🇨🇱', continent: 'South America', timezone: 'America/Santiago', language: 'es' },
  { code: 'CO', name: 'Colombia', flag: '🇨🇴', continent: 'South America', timezone: 'America/Bogota', language: 'es' },
  { code: 'PE', name: 'Peru', flag: '🇵🇪', continent: 'South America', timezone: 'America/Lima', language: 'es' },

  // Europe
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', continent: 'Europe', timezone: 'Europe/London', language: 'en' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', continent: 'Europe', timezone: 'Europe/Berlin', language: 'de' },
  { code: 'FR', name: 'France', flag: '🇫🇷', continent: 'Europe', timezone: 'Europe/Paris', language: 'fr' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', continent: 'Europe', timezone: 'Europe/Madrid', language: 'es' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', continent: 'Europe', timezone: 'Europe/Rome', language: 'it' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱', continent: 'Europe', timezone: 'Europe/Amsterdam', language: 'nl' },
  { code: 'BE', name: 'Belgium', flag: '🇧🇪', continent: 'Europe', timezone: 'Europe/Brussels', language: 'fr' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭', continent: 'Europe', timezone: 'Europe/Zurich', language: 'de' },
  { code: 'AT', name: 'Austria', flag: '🇦🇹', continent: 'Europe', timezone: 'Europe/Vienna', language: 'de' },
  { code: 'IE', name: 'Ireland', flag: '🇮🇪', continent: 'Europe', timezone: 'Europe/Dublin', language: 'en' },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹', continent: 'Europe', timezone: 'Europe/Lisbon', language: 'pt' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪', continent: 'Europe', timezone: 'Europe/Stockholm', language: 'sv' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴', continent: 'Europe', timezone: 'Europe/Oslo', language: 'no' },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰', continent: 'Europe', timezone: 'Europe/Copenhagen', language: 'da' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮', continent: 'Europe', timezone: 'Europe/Helsinki', language: 'fi' },
  { code: 'PL', name: 'Poland', flag: '🇵🇱', continent: 'Europe', timezone: 'Europe/Warsaw', language: 'pl' },
  { code: 'RU', name: 'Russia', flag: '🇷🇺', continent: 'Europe', timezone: 'Europe/Moscow', language: 'ru' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷', continent: 'Europe', timezone: 'Europe/Istanbul', language: 'tr' },

  // Asia
  { code: 'JP', name: 'Japan', flag: '🇯🇵', continent: 'Asia', timezone: 'Asia/Tokyo', language: 'ja' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷', continent: 'Asia', timezone: 'Asia/Seoul', language: 'ko' },
  { code: 'IN', name: 'India', flag: '🇮🇳', continent: 'Asia', timezone: 'Asia/Kolkata', language: 'hi' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬', continent: 'Asia', timezone: 'Asia/Singapore', language: 'en' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭', continent: 'Asia', timezone: 'Asia/Bangkok', language: 'th' },
  { code: 'VN', name: 'Vietnam', flag: '🇻🇳', continent: 'Asia', timezone: 'Asia/Ho_Chi_Minh', language: 'vi' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩', continent: 'Asia', timezone: 'Asia/Jakarta', language: 'id' },
  { code: 'TW', name: 'Taiwan', flag: '🇹🇼', continent: 'Asia', timezone: 'Asia/Taipei', language: 'zh' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭', continent: 'Asia', timezone: 'Asia/Manila', language: 'en' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', continent: 'Asia', timezone: 'Asia/Riyadh', language: 'ar' },
  { code: 'AE', name: 'UAE', flag: '🇦🇪', continent: 'Asia', timezone: 'Asia/Dubai', language: 'ar' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾', continent: 'Asia', timezone: 'Asia/Kuala_Lumpur', language: 'ms' },
  { code: 'HK', name: 'Hong Kong', flag: '🇭🇰', continent: 'Asia', timezone: 'Asia/Hong_Kong', language: 'zh' },

  // Oceania
  { code: 'AU', name: 'Australia', flag: '🇦🇺', continent: 'Oceania', timezone: 'Australia/Sydney', language: 'en' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', continent: 'Oceania', timezone: 'Pacific/Auckland', language: 'en' },

  // Africa
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦', continent: 'Africa', timezone: 'Africa/Johannesburg', language: 'en' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬', continent: 'Africa', timezone: 'Africa/Cairo', language: 'ar' },
];

/**
 * YouTube Video Categories
 * https://developers.google.com/youtube/v3/docs/videoCategories/list
 */
export interface VideoCategory {
  id: string;
  name: string;
  icon: string;
}

export const VIDEO_CATEGORIES: VideoCategory[] = [
  { id: '1', name: 'Film & Animation', icon: '🎬' },
  { id: '2', name: 'Autos & Vehicles', icon: '🚗' },
  { id: '10', name: 'Music', icon: '🎵' },
  { id: '15', name: 'Pets & Animals', icon: '🐾' },
  { id: '17', name: 'Sports', icon: '⚽' },
  { id: '19', name: 'Travel & Events', icon: '✈️' },
  { id: '20', name: 'Gaming', icon: '🎮' },
  { id: '22', name: 'People & Blogs', icon: '👥' },
  { id: '23', name: 'Comedy', icon: '😂' },
  { id: '24', name: 'Entertainment', icon: '🎭' },
  { id: '25', name: 'News & Politics', icon: '📰' },
  { id: '26', name: 'Howto & Style', icon: '💄' },
  { id: '27', name: 'Education', icon: '📚' },
  { id: '28', name: 'Science & Technology', icon: '🔬' },
];

/**
 * Helper functions
 */
export const getRegionByCode = (code: string): Region | undefined => {
  return SUPPORTED_REGIONS.find(r => r.code === code);
};

export const getCategoryById = (id: string): VideoCategory | undefined => {
  return VIDEO_CATEGORIES.find(c => c.id === id);
};

export const getRegionsByContinent = (continent: string): Region[] => {
  return SUPPORTED_REGIONS.filter(r => r.continent === continent);
};

export const getAllContinents = (): string[] => {
  return [...new Set(SUPPORTED_REGIONS.map(r => r.continent))];
};
