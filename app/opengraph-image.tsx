import { ImageResponse } from 'next/og';

// Route segment config
export const runtime = 'edge';

// Image metadata
export const alt = 'TrendzWorld - YouTube Trending Analytics';
export const size = {
    width: 1200,
    height: 630,
};

export const contentType = 'image/png';

// Image generation
export default async function Image() {
    return new ImageResponse(
        (
            // ImageResponse JSX element
            <div
                style={{
                    fontSize: 48,
                    background: 'linear-gradient(to bottom right, #000000, #1a1a1a)',
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column',
                    position: 'relative',
                }}
            >
                {/* Aurora Effect */}
                <div
                    style={{
                        position: 'absolute',
                        top: '-20%',
                        left: '-20%',
                        width: '80%',
                        height: '80%',
                        background: 'radial-gradient(circle, rgba(239, 68, 68, 0.15) 0%, transparent 70%)',
                        filter: 'blur(100px)',
                    }}
                />
                <div
                    style={{
                        position: 'absolute',
                        bottom: '-20%',
                        right: '-20%',
                        width: '80%',
                        height: '80%',
                        background: 'radial-gradient(circle, rgba(147, 51, 234, 0.15) 0%, transparent 70%)',
                        filter: 'blur(100px)',
                    }}
                />

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 20,
                        marginBottom: 20,
                    }}
                >
                    <div
                        style={{
                            width: 80,
                            height: 80,
                            borderRadius: '50%',
                            background: 'linear-gradient(to right, #ef4444, #9333ea)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <div style={{ color: 'white', fontWeight: 900, fontSize: 40 }}>TW</div>
                    </div>
                    <div
                        style={{
                            fontSize: 72,
                            fontWeight: 900,
                            color: 'white',
                            letterSpacing: '-2px',
                        }}
                    >
                        Trendz<span style={{ color: '#ef4444' }}>World</span>
                    </div>
                </div>
                <div
                    style={{
                        fontSize: 32,
                        color: 'rgba(255, 255, 255, 0.6)',
                        fontWeight: 500,
                        maxWidth: 800,
                        textAlign: 'center',
                    }}
                >
                    Real-time YouTube Trending Analytics & Viral Velocity Tracking
                </div>

                {/* Glossy Border Effect */}
                <div
                    style={{
                        position: 'absolute',
                        inset: 40,
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: 40,
                        pointerEvents: 'none',
                    }}
                />
            </div>
        ),
        // ImageResponse options
        {
            ...size,
        }
    );
}
