import { Link } from '@inertiajs/react';
import { home } from '@/routes';

export default function Brand() {
    return (
        <Link
            href={home.url()}
            className="inline-flex items-center gap-3"
            aria-label="Fisherfolk Services home"
        >
            <img
                src="/images/fisherflok-logo.jpg"
                alt=""
                className="h-12 w-12 rounded-full object-cover shadow-sm"
            />
            <span>
                <span className="block text-sm leading-tight font-bold tracking-tight text-slate-900">
                    Fisherfolk
                </span>
                <span className="block text-xs leading-tight text-slate-500">
                    Community services
                </span>
            </span>
        </Link>
    );
}
