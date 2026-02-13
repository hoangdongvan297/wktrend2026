import AdminNav from '@/components/admin/AdminNav';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-neon-blue selection:text-white">
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-black opacity-80" />
                <div className="absolute top-[-20%] right-[0%] w-[500px] h-[500px] rounded-full bg-neon-purple/20 blur-[100px]" />
                <div className="absolute bottom-[0%] left-[-10%] w-[500px] h-[500px] rounded-full bg-neon-blue/20 blur-[100px]" />
            </div>

            <div className="relative z-10">
                <AdminNav />
                <main className="container-custom py-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
