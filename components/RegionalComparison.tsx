import { TrendingUp, Eye } from 'lucide-react';

interface RegionalData {
    region: string;
    flag: string;
    rank: number;
    views: number;
    trending: boolean;
}

interface RegionalComparisonProps {
    data: RegionalData[];
}

export default function RegionalComparison({ data }: RegionalComparisonProps) {
    const formatNumber = (num: number): string => {
        if (num >= 1000000) {
            return `${(num / 1000000).toFixed(1)}M`;
        }
        if (num >= 1000) {
            return `${(num / 1000).toFixed(0)}K`;
        }
        return num.toString();
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-gray-200">
                        <th className="text-left text-gray-500 font-semibold py-3 px-4">Region</th>
                        <th className="text-center text-gray-500 font-semibold py-3 px-4">Rank</th>
                        <th className="text-right text-gray-500 font-semibold py-3 px-4">Views</th>
                        <th className="text-center text-gray-500 font-semibold py-3 px-4">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((region, index) => (
                        <tr
                            key={region.region}
                            className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                            <td className="py-4 px-4">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">{region.flag}</span>
                                    <span className="text-gray-900 font-medium">{region.region}</span>
                                </div>
                            </td>

                            <td className="py-4 px-4 text-center">
                                <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full ${region.rank <= 3
                                    ? 'gradient-primary text-white font-bold'
                                    : 'bg-gray-100 text-gray-600'
                                    }`}>
                                    #{region.rank}
                                </div>
                            </td>

                            <td className="py-4 px-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                    <Eye className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-900 font-semibold">
                                        {formatNumber(region.views)}
                                    </span>
                                </div>
                            </td>

                            <td className="py-4 px-4 text-center">
                                {region.trending ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-primary text-white text-sm font-medium">
                                        <TrendingUp className="w-3 h-3" />
                                        Trending
                                    </span>
                                ) : (
                                    <span className="text-gray-400 text-sm">Not trending</span>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {data.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                    No regional data available
                </div>
            )}
        </div>
    );
}
