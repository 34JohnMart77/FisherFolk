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
    active = 'Dashboard',
    children,
}: PortalLayoutProps) {
    const [selectedItem, setSelectedItem] = useState(active);

    useEffect(() => {
        const sectionLabels = navigationLabels(admin);
        const updateSelectedItem = (): void => {
            const hash = window.location.hash.slice(1);
            setSelectedItem(sectionLabels[hash] ?? active);
        };

        updateSelectedItem();
        window.addEventListener('hashchange', updateSelectedItem);
        window.addEventListener('popstate', updateSelectedItem);

        return () => {
            window.removeEventListener('hashchange', updateSelectedItem);
            window.removeEventListener('popstate', updateSelectedItem);
        };
    }, [active, admin]);

    const navigation = admin
        ? [
              { label: 'Dashboard', href: adminDashboard.url() },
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
              { label: 'Dashboard', href: dashboard.url() },
              { label: 'Assistance', href: `${dashboard.url()}#assistance` },
              { label: 'Services', href: `${dashboard.url()}#services` },
              { label: 'Inventory', href: `${dashboard.url()}#inventory` },
              { label: 'My orders', href: `${dashboard.url()}#my-orders` },
              { label: 'Location', href: `${dashboard.url()}#location` },
              { label: 'Contact', href: `${dashboard.url()}#contact` },
          ];

    return (
        <>
            <Head title={title} />
            <div className="min-h-screen bg-[#eef3f1] text-slate-900 selection:bg-[#f3bc57] selection:text-[#102c3a]">
                <header className="sticky top-0 z-20 border-b border-[#2d5d68] bg-[#102c3a] text-white shadow-[0_10px_30px_rgba(16,44,58,0.16)]">
                    <div className="mx-auto flex max-w-360 items-center justify-between px-5 py-3.5 sm:px-8">
                        <Brand inverse />
                        <div className="flex items-center gap-3 sm:gap-5">
                            <span className="hidden text-right sm:block">
                                <span className="block text-sm font-semibold text-white">
                                    {user.name}
                                </span>
                                <span className="block text-xs text-[#b8d0ca]">
                                    {admin
                                        ? 'Administrator'
                                        : 'Fisherfolk account'}
                                </span>
                            </span>
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3bc57] text-sm font-bold text-[#102c3a] shadow-inner">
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
                                className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-[#e5efeb] transition hover:border-white/50 hover:bg-white/10 hover:text-white"
                            >
                                Sign out
                            </button>
                        </div>
                    </div>
                </header>

                <div className="mx-auto grid max-w-360 gap-8 px-5 py-7 sm:px-8 lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-10 lg:py-10">
                    <aside className="rounded-3xl bg-[#164552] p-4 text-white shadow-[0_18px_35px_rgba(16,44,58,0.16)] lg:sticky lg:top-24 lg:h-fit">
                        <p className="px-3 text-[11px] font-bold tracking-[0.16em] text-[#a8d6ca]">
                            {admin ? 'ADMINISTRATION' : 'YOUR PORTAL'}
                        </p>
                        <nav
                            aria-label={
                                admin ? 'Admin sections' : 'Portal sections'
                            }
                            className="mt-3 flex gap-2 overflow-x-auto lg:flex-col"
                        >
                            {navigation.map((item, index) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    onClick={() => setSelectedItem(item.label)}
                                    aria-current={
                                        selectedItem === item.label
                                            ? 'page'
                                            : undefined
                                    }
                                    className={`flex shrink-0 items-center gap-3 rounded-xl border-t border-white/10 px-3.5 py-3 text-sm font-semibold transition first:border-t-0 ${index === 0 ? 'pt-3' : 'lg:mt-1'} ${
                                        selectedItem === item.label
                                            ? 'bg-[#f3bc57] text-[#102c3a] shadow-[0_8px_18px_rgba(0,0,0,0.14)]'
                                            : 'text-[#e5efeb] hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                        <div className="mt-8 hidden rounded-2xl border border-[#9bcfc2]/20 bg-[#0f3541] p-4 lg:block">
                            <p className="text-sm font-semibold text-white">
                                Need a hand?
                            </p>
                            <p className="mt-1 text-xs leading-5 text-[#b8d0ca]">
                                Contact your local fisheries office for help
                                with your account or application.
                            </p>
                            <a
                                href={admin ? '#office' : '#contact'}
                                className="mt-3 inline-flex text-xs font-bold text-[#f3bc57] hover:text-[#ffd27b]"
                            >
                                View contact details{' '}
                                <span aria-hidden="true" className="ml-1">
                                    →
                                </span>
                            </a>
                        </div>
                    </aside>
                    <main className="min-w-0">{children}</main>
                </div>
            </div>
        </>
    );
}

function navigationLabels(admin: boolean): Record<string, string> {
    return admin
        ? {
              registrations: 'Registrations',
              listings: 'Listings',
              orders: 'Orders',
              rentals: 'Rentals',
              office: 'Office contact',
          }
        : {
              assistance: 'Assistance',
              contact: 'Contact',
              location: 'Location',
              services: 'Services',
              inventory: 'Inventory',
              'my-orders': 'My orders',
          };
}
