'use client';

interface MusicCategoryBarProps {
    selectedCategory: string;
    onSelect: (id: string) => void;
    region?: string;
}

const GLOBAL_GENRES = [
    { id: 'all', name: 'All Trending' },
    { id: 'pop', name: 'Pop' },
    { id: 'hiphop', name: 'Hip Hop' },
    { id: 'rap', name: 'Rap' },
    { id: 'rnb', name: 'R&B' },
    { id: 'latin', name: 'Latin' },
    { id: 'electronic', name: 'EDM / Electronic' },
    { id: 'rock', name: 'Rock' },
    { id: 'country', name: 'Country' },
    { id: 'jazz', name: 'Jazz' },
    { id: 'classical', name: 'Classical' },
];

const REGIONAL_GENRES: Record<string, { id: string; name: string }[]> = {
    'VN': [{ id: 'vpop', name: 'V-Pop (Nhạc Trẻ)' }, { id: 'bolero', name: 'Bolero' }, { id: 'rap-viet', name: 'Rap Việt' }],
    'KR': [{ id: 'kpop', name: 'K-Pop' }, { id: 'k-rnb', name: 'K-R&B' }, { id: 'ost', name: 'K-Drama OST' }],
    'JP': [{ id: 'jpop', name: 'J-Pop' }, { id: 'anime', name: 'Anime Music' }, { id: 'vocaloid', name: 'Vocaloid' }],
    'IN': [{ id: 'bollywood', name: 'Bollywood' }, { id: 'punjabi', name: 'Punjabi Pop' }],
    'BR': [{ id: 'funk-carioca', name: 'Funk Carioca' }, { id: 'sertanejo', name: 'Sertanejo' }],
    'MX': [{ id: 'mariachi', name: 'Mariachi' }, { id: 'banda', name: 'Banda' }, { id: 'reggaeton', name: 'Reggaeton' }],
    'US': [{ id: 'country', name: 'Country' }, { id: 'rap', name: 'Rap' }],
    // Add other generic fallbacks or specific ones as needed
};

export default function MusicCategoryBar({ selectedCategory, onSelect, region = 'US' }: MusicCategoryBarProps) {

    // Merge global genres with regional specific ones
    // We insert regional ones after 'All Trending'
    const regional = REGIONAL_GENRES[region] || [{ id: 'kpop', name: 'K-Pop' }]; // Default fallback to include K-Pop as it's global

    // Filter duplicates if any
    const allGenres = [
        GLOBAL_GENRES[0], // All Trending
        ...regional,
        ...GLOBAL_GENRES.slice(1).filter(g => !regional.find(r => r.id === g.id))
    ];

    return (
        <div className="w-full mb-8">
            <div className="flex flex-wrap md:flex-nowrap items-center justify-center gap-2 md:gap-1 lg:gap-2 px-2 w-full mx-auto">
                {allGenres.map((genre) => (
                    <button
                        key={genre.id}
                        onClick={() => onSelect(genre.id)}
                        className={`
                            relative whitespace-nowrap rounded-full font-bold transition-all duration-300 flex-shrink-0 border shadow-sm
                            px-3 py-1.5 text-xs text-center
                            md:px-1.5 md:py-1.5 md:text-[10px] 
                            lg:px-2 lg:py-1.5 lg:text-xs
                            xl:px-3 xl:py-2 xl:text-sm
                            ${selectedCategory === genre.id
                                ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-500/20'
                                : 'bg-white/60 dark:bg-white/5 backdrop-blur-md text-gray-500 dark:text-white/40 border-black/5 dark:border-white/10 hover:bg-white dark:hover:bg-white/10 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 hover:shadow-sm'
                            }`}
                    >
                        {genre.name}
                    </button>
                ))}
            </div>
        </div>
    );
}
