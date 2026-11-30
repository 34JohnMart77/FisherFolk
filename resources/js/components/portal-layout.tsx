import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import Brand from '@/components/brand';
import { dashboard, logout } from '@/routes';
import { dashboard as adminDashboard } from '@/routes/admin';

type PortalUser = {
    name: string;
    email: string;
    role: 'admin' | 'client';
};

type PortalLayoutProps = {
    title: string;
    user: PortalUser;
    admin?: boolean;
    active?: string;
    children: ReactNode;
};

export default function PortalLayout({
    title,
    user,
    admin = false,
    active = 'Overview',
    children,
}: PortalLayoutProps) {
    const [selectedItem, setSelectedItem] = useState(active);

    useEffect(() => {
        setSelectedItem(active);
    }, [active]);

    const navigation = admin
        ? [
              { label: 'Overview', href: adminDashboard.url() },
              {
                  label: 'Registrations',
                  href: `${adminDashboard.url()}#registrations`,
              },
              {
                  label: 'Listings',
                  href: `${adminDashboard.url()}#listings`,
              },
              {
                  label: 'Orders',
                  href: `${adminDashboard.url()}#orders`,
              },
              {
                  label: 'Rentals',
                  href: `${adminDashboard.url()}#rentals`,
              },
              {
                  label: 'Office contact',
                  href: `${adminDashboard.url()}#office`,
              },
          ]
        : [
              { label: 'Overview', href: dashboard.url() },
              { label: 'Assistance', href: `${dashboard.url()}#assistance` },
              { label: 'Contact', href: `${dashboard.url()}#contact` },
              { label: 'Location', href: `${dashboard.url()}#location` },
              { label: 'Services', href: `${dashboard.url()}#services` },
              { label: 'Inventory', href: `${dashboard.url()}#inventory` },
              { label: 'My orders', href: `${dashboard.url()}#my-orders` },
          ];

    return (
        <>
            <Head title={title} />
            <div className="min-h-screen bg-[#f5f7f6] text-slate-900">
                <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex max-w-360 items-center justify-between px-5 py-3.5 sm:px-8">
                        <Brand />
                        <div className="flex items-center gap-3 sm:gap-5">
                            <span className="hidden text-right sm:block">
                                <span className="block text-sm font-semibold text-slate-800">
                                    {user.name}
                                </span>
                                <span className="block text-xs text-slate-500">
                                    {admin
                                        ? 'Administrator'
                                        : 'Fisherfolk account'}
                                </span>
                            </span>
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e2f0eb] text-sm font-bold text-sea">
                                {user.name
                                    .split(' ')
                                    .map((part) => part[0])
                                    .slice(0, 2)
                                    .join('')
                                    .toUpperCase()}
                            </span>
                            <button
                                type="button"
                                onClick={() => router.post(logout.url())}
                                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                            >
                                Sign out
                            </button>
                        </div>
                    </div>
                </header>

                <div className="mx-auto grid max-w-360 gap-8 px-5 py-7 sm:px-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 lg:py-10">
                    <aside className="rounded-2xl bg-gradient-to-b from-[#15599a] to-[#0b3a78] p-4 text-white shadow-[0_12px_30px_rgba(16,65,123,0.16)] lg:sticky lg:top-24 lg:h-fit">
                        <p className="px-3 text-[11px] font-bold tracking-[0.16em] text-blue-200">
                            {admin ? 'ADMINISTRATION' : 'YOUR PORTAL'}
                        </p>
                        <nav className="mt-3 flex gap-2 overflow-x-auto lg:flex-col">
                            {navigation.map((item) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    onClick={() => setSelectedItem(item.label)}
                                    className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                                        selectedItem === item.label
                                            ? 'bg-white text-[#123b72]'
                                            : 'text-blue-50 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                        <div className="mt-8 hidden rounded-2xl border border-white/20 bg-white/10 p-4 lg:block">
                            <p className="text-sm font-semibold text-white">
                                Need a hand?
                            </p>
                            <p className="mt-1 text-xs leading-5 text-blue-100">
                                Contact your local fisheries office for help
                                with your account or application.
                            </p>
                        </div>
                    </aside>
                    <main className="min-w-0">{children}</main>
                </div>
            </div>
        </>
    );
}
