
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Privacy Policy | TrendzWorld',
    description: 'Privacy Policy for TrendzWorld. Learn how we collect, use, and protect your data.',
};

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen pt-24 pb-16 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-black">
            <div className="container-custom max-w-4xl">
                <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl rounded-3xl p-8 md:p-12 border border-white/20 shadow-xl">
                    <h1 className="text-4xl font-black mb-8 text-gray-900 dark:text-white">Privacy Policy</h1>
                    <div className="prose prose-lg dark:prose-invert max-w-none">
                        <p className="text-gray-600 dark:text-gray-300">
                            Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>

                        <h2>1. Introduction</h2>
                        <p>
                            Welcome to TrendzWorld ("we," "our," or "us"). We are committed to protecting your privacy and ensuring you have a positive experience on our website. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website trendzworld.com.
                        </p>

                        <h2>2. Information We Collect</h2>
                        <p>
                            We may collect information about you in a variety of ways. The information we may collect on the Site includes:
                        </p>
                        <ul>
                            <li>
                                <strong>Personal Data:</strong> Personally identifiable information, such as your name, shipping address, email address, and telephone number, and demographic information, such as your age, gender, hometown, and interests, that you voluntarily give to us when you register with the Site or when you choose to participate in various activities related to the Site.
                            </li>
                            <li>
                                <strong>Derivative Data:</strong> Information our servers automatically collect when you access the Site, such as your IP address, your browser type, your operating system, your access times, and the pages you have viewed directly before and after accessing the Site.
                            </li>
                        </ul>

                        <h2>3. Use of Your Information</h2>
                        <p>
                            Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Site to:
                        </p>
                        <ul>
                            <li>Compile anonymous statistical data and analysis for use internally or with third parties.</li>
                            <li>Deliver targeted advertising, coupons, newsletters, and other information regarding promotions and the Site to you.</li>
                            <li>Email you regarding your account or order.</li>
                            <li>Enable user-to-user communications.</li>
                            <li>Generate a personal profile about you to make future visits to the Site more personalized.</li>
                        </ul>

                        <h2>4. Third-Party Websites</h2>
                        <p>
                            The Site may contain links to third-party websites and applications of interest, including advertisements and external services such as YouTube, TikTok, Spotify, and Apple Music. Once you have used these links to leave the Site, any information you provide to these third parties is not covered by this Privacy Policy, and we cannot guarantee the safety and privacy of your information.
                        </p>

                        <h2>5. Security of Your Information</h2>
                        <p>
                            We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.
                        </p>

                        <h2>6. Contact Us</h2>
                        <p>
                            If you have questions or comments about this Privacy Policy, please contact us at:
                        </p>
                        <p className="font-bold">
                            Email: contact@trendzworld.com
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
