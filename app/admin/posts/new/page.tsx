'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NewPostRedirect() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/admin/posts/edit/new');
    }, [router]);

    return <div className="p-8 text-white">Redirecting to editor...</div>;
}
