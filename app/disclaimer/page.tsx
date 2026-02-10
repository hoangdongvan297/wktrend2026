
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Disclaimer | TrendzWorld',
    description: 'Disclaimer and liability statement for TrendzWorld.',
};

export default function DisclaimerPage() {
    return (
        <div className="min-h-screen pt-24 pb-16 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-black">
            <div className="container-custom max-w-4xl">
                <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-2xl p-8 md:p-12 border border-white/20 shadow-xl">
                    <h1 className="text-4xl font-black mb-8 text-gray-900 dark:text-white">Disclaimer</h1>
                    <div className="prose prose-lg dark:prose-invert max-w-none">
                        <p className="text-gray-600 dark:text-gray-300">
                            Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>

                        <h2>1. General Information</h2>
                        <p>
                            The information provided by TrendzWorld ("we," "us", or "our") on trendzworld.com (the "Site") is for general informational purposes only. All information on the Site is provided in good faith, however we make no representation or warranty of any kind, express or implied, regarding the accuracy, adequacy, validity, reliability, availability, or completeness of any information on the Site.
                        </p>

                        <h2>2. External Links Disclaimer</h2>
                        <p>
                            The Site may contain (or you may be sent through the Site) links to other websites or content belonging to or originating from third parties or links to websites and features in banners or other advertising. Such external links are not investigated, monitored, or checked for accuracy, adequacy, validity, reliability, availability, or completeness by us. WE DO NOT WARRANT, ENDORSE, GUARANTEE, OR ASSUME RESPONSIBILITY FOR THE ACCURACY OR RELIABILITY OF ANY INFORMATION OFFERED BY THIRD-PARTY WEBSITES LINKED THROUGH THE SITE.
                        </p>

                        <h2>3. Use of Third-Party Logos and Trademarks</h2>
                        <p>
                            All third-party trademarks (including logos and icons) referenced by TrendzWorld remain the property of their respective owners. Unless specifically identified as such, TrendzWorld’s use of third-party trademarks does not indicate any relationship, sponsorship, or endorsement between TrendzWorld and the owners of these trademarks. References to these trademarks are solely to identify the corresponding third-party goods and/or services.
                        </p>

                        <h2>4. API Usage Disclaimer</h2>
                        <p>
                            TrendzWorld uses publicly available APIs from services such as YouTube Data API, Spotify Web API, Apple Music API, and others to display trending content. We do not claim ownership of the content displayed. All video titles, descriptions, thumbnails, and statistics are the property of their respective content creators and platforms. By using this Site, you agree to be bound by the YouTube Terms of Service and other respective platform policies.
                        </p>

                        <h2>5. No Professional Advice</h2>
                        <p>
                            The Site cannot and does not contain professional financial or investment advice. The financial or trending information is provided for general informational and educational purposes only and is not a substitute for professional advice.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
