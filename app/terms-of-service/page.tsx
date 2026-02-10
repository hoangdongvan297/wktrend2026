
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Terms of Service | TrendzWorld',
    description: 'Terms of Service for TrendzWorld.',
};

export default function TermsPage() {
    return (
        <div className="min-h-screen pt-24 pb-16 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-black">
            <div className="container-custom max-w-4xl">
                <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-3xl p-8 md:p-12 border border-white/20 shadow-xl">
                    <h1 className="text-4xl font-black mb-8 text-gray-900 dark:text-white">Terms of Service</h1>
                    <div className="prose prose-lg dark:prose-invert max-w-none">
                        <p className="text-gray-600 dark:text-gray-300">
                            Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>

                        <h2>1. Agreement to Terms</h2>
                        <p>
                            These Terms of Service constitute a legally binding agreement made between you, whether personally or on behalf of an entity ("you") and TrendzWorld ("we," "us" or "our"), concerning your access to and use of the trendzworld.com website (the "Site"). You agree that by accessing the Site, you have read, understood, and agree to be bound by all of these Terms of Service.
                        </p>

                        <h2>2. Intellectual Property Rights</h2>
                        <p>
                            Unless otherwise indicated, the Site is our proprietary property and all source code, databases, functionality, software, website designs, audio, video, text, photographs, and graphics on the Site (collectively, the "Content") and the trademarks, service marks, and logos contained therein (the "Marks") are owned or controlled by us or licensed to us, and are protected by copyright and trademark laws.
                        </p>

                        <h2>3. User Data</h2>
                        <p>
                            We will maintain certain data that you transmit to the Site for the purpose of managing the performance of the Site, as well as data relating to your use of the Site. Although we perform regular routine backups of data, you are solely responsible for all data that you transmit or that relates to any activity you have undertaken using the Site.
                        </p>

                        <h2>4. Third-Party Data</h2>
                        <p>
                            TrendzWorld aggregates data from third-party services including but not limited to YouTube, TikTok, Spotify, and Apple Music. We do not claim ownership of this third-party data. By using our Site, you agree to comply with the Terms of Service of these third-party platforms.
                        </p>

                        <h2>5. Term and Termination</h2>
                        <p>
                            These Terms of Service shall remain in full force and effect while you use the Site. WITHOUT LIMITING ANY OTHER PROVISION OF THESE TERMS OF SERVICE, WE RESERVE THE RIGHT TO, IN OUR SOLE DISCRETION AND WITHOUT NOTICE OR LIABILITY, DENY ACCESS TO AND USE OF THE SITE (INCLUDING BLOCKING CERTAIN IP ADDRESSES), TO ANY PERSON FOR ANY REASON OR FOR NO REASON, INCLUDING WITHOUT LIMITATION FOR BREACH OF ANY REPRESENTATION, WARRANTY, OR COVENANT CONTAINED IN THESE TERMS OF SERVICE OR OF ANY APPLICABLE LAW OR REGULATION.
                        </p>

                        <h2>6. Modifications</h2>
                        <p>
                            We reserve the right to change, modify, or remove the contents of the Site at any time or for any reason at our sole discretion without notice. We also reserve the right to modify these Terms of Service at any time.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
