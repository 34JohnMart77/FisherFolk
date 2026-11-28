import { Head, Link } from '@inertiajs/react';
import Brand from '@/components/brand';
import { login, register } from '@/routes';
import { login as adminLogin } from '@/routes/admin';

export default function Welcome() {
    return (
        <>
            <Head title="Fisherfolk Services" />
            <div className="min-h-screen bg-[#f7f8f5] text-slate-900">
                <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
                    <Brand />
                    <nav className="flex items-center gap-3">
                        <Link
                            href={adminLogin.url()}
                            className="hidden px-4 py-2 text-sm font-semibold text-slate-600 transition hover:text-[#0f766e] sm:inline-flex"
                        >
                            Admin portal
                        </Link>
                        <Link
                            href={login.url()}
                            className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white"
                        >
                            Sign in
                        </Link>
                        <Link
                            href={register.url()}
                            className="rounded-full bg-[#0f766e] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#115e59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
                        >
                            Get started
                        </Link>
                    </nav>
                </header>

                <main>
                    <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pt-10 pb-20 md:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:pb-28">
                        <div className="max-w-2xl">
                            <span className="inline-flex items-center gap-2 rounded-full border border-teal-900/10 bg-white px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#0f766e] shadow-sm">
                                <span className="h-2 w-2 rounded-full bg-[#f59e0b]" />
                                SUPPORTING OUR COASTAL COMMUNITIES
                            </span>
                            <h1 className="mt-7 text-5xl leading-[1.06] font-semibold tracking-tight text-slate-950 sm:text-6xl lg:text-[4.4rem]">
                                Stronger seas.
                                <br />
                                <span className="text-[#0f766e]">
                                    Stronger livelihoods.
                                </span>
                            </h1>
                            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                                A simpler way for fisherfolk to register,
                                request assistance, and keep track of every
                                update — all in one place.
                            </p>
                            <div className="mt-9 flex flex-wrap items-center gap-4">
                                <Link
                                    href={register.url()}
                                    className="inline-flex items-center gap-3 rounded-full bg-[#0f766e] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-900/15 transition hover:-translate-y-0.5 hover:bg-[#115e59]"
                                >
                                    Register as fisherfolk
                                    <span aria-hidden="true">→</span>
                                </Link>
                                <Link
                                    href={login.url()}
                                    className="rounded-full px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-slate-950"
                                >
                                    Already registered? Sign in
                                </Link>
                            </div>
                            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-slate-200 pt-6 text-sm text-slate-500">
                                <span className="inline-flex items-center gap-2">
                                    <span className="text-[#0f766e]">✓</span>
                                    Your own secure account
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <span className="text-[#0f766e]">✓</span>
                                    Clear request updates
                                </span>
                            </div>
                        </div>

                        <div className="relative mx-auto w-full max-w-xl">
                            <div className="absolute -inset-5 rounded-[2.5rem] bg-[#dbece6] blur-2xl" />
                            <div className="relative overflow-hidden rounded-[2rem] bg-[#d9e8df] p-5 shadow-xl shadow-slate-900/10 sm:p-8">
                                <div className="absolute -top-14 -right-8 h-52 w-52 rounded-full bg-[#f3c778]/60 blur-2xl" />
                                <div className="relative flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-bold tracking-[0.18em] text-[#35645c]">
                                            YOUR COMMUNITY PORTAL
                                        </p>
                                        <p className="mt-1 text-sm text-[#4c7068]">
                                            Made for life by the water
                                        </p>
                                    </div>
                                    <div className="rounded-full bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#35645c]">
                                        Welcome aboard
                                    </div>
                                </div>
                                <div className="relative mt-5 overflow-hidden rounded-[1.5rem] bg-gradient-to-b from-[#f6dfa7] via-[#dbe8d5] to-[#91c5b7]">
                                    <svg
                                        viewBox="0 0 640 410"
                                        className="h-auto w-full"
                                        role="img"
                                        aria-label="Illustration of a fishing boat at sunrise"
                                    >
                                        <circle
                                            cx="468"
                                            cy="119"
                                            r="55"
                                            fill="#f3b94f"
                                        />
                                        <path
                                            d="M0 235c76-23 125-27 192-5s112 20 175-1 134-28 273 11v170H0V235Z"
                                            fill="#78b8aa"
                                        />
                                        <path
                                            d="M0 286c86-16 154-7 224 13s137 25 206 4 136-20 210-4v111H0V286Z"
                                            fill="#428f83"
                                        />
                                        <path
                                            d="M158 275h328l-37 57H203l-45-57Z"
                                            fill="#174f4d"
                                        />
                                        <path
                                            d="M269 209h105l44 66H221l48-66Z"
                                            fill="#f7f5e8"
                                        />
                                        <path
                                            d="M315 143h8v66h-8z"
                                            fill="#174f4d"
                                        />
                                        <path
                                            d="M331 151v53l42-3-42-50Z"
                                            fill="#fffdf3"
                                        />
                                        <path
                                            d="M306 158v42l-33-2 33-40Z"
                                            fill="#f4b94f"
                                        />
                                        <path
                                            d="M0 346c49-9 77-8 124 1m387-12c41-8 79-6 129 4"
                                            fill="none"
                                            stroke="#d7efe5"
                                            strokeLinecap="round"
                                            strokeWidth="7"
                                            opacity=".8"
                                        />
                                        <path
                                            d="M47 383c58-8 99-7 144 3m238-17c51-8 103-5 161 7"
                                            fill="none"
                                            stroke="#bce0d4"
                                            strokeLinecap="round"
                                            strokeWidth="5"
                                            opacity=".8"
                                        />
                                    </svg>
                                    <div className="absolute bottom-4 left-4 rounded-2xl border border-white/60 bg-white/85 px-4 py-3 shadow-lg backdrop-blur">
                                        <p className="text-[11px] font-semibold tracking-wide text-slate-500">
                                            HERE WHEN YOU NEED US
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            Registration to assistance
                                        </p>
                                    </div>
                                </div>
                                <div className="relative grid grid-cols-3 gap-3 pt-5">
                                    {[
                                        ['01', 'Register'],
                                        ['02', 'Request'],
                                        ['03', 'Follow up'],
                                    ].map(([number, label]) => (
                                        <div
                                            key={number}
                                            className="rounded-2xl border border-white/80 bg-white/75 px-3 py-3.5"
                                        >
                                            <span className="text-xs font-bold text-[#0f766e]">
                                                {number}
                                            </span>
                                            <p className="mt-1 text-sm font-semibold text-slate-700">
                                                {label}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="border-y border-slate-200/80 bg-white">
                        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 md:grid-cols-3 lg:px-10">
                            {[
                                {
                                    number: '01',
                                    title: 'Create your profile',
                                    description:
                                        'Share your contact details and fishing information in a secure registration.',
                                },
                                {
                                    number: '02',
                                    title: 'Ask for assistance',
                                    description:
                                        'Tell your local program team what support you need and why.',
                                },
                                {
                                    number: '03',
                                    title: 'Follow every update',
                                    description:
                                        'Check the status and latest notes on your requests from your dashboard.',
                                },
                            ].map((step) => (
                                <article
                                    key={step.number}
                                    className="flex gap-4"
                                >
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e6f2ed] text-sm font-bold text-[#0f766e]">
                                        {step.number}
                                    </span>
                                    <div>
                                        <h2 className="font-semibold text-slate-900">
                                            {step.title}
                                        </h2>
                                        <p className="mt-2 text-sm leading-6 text-slate-500">
                                            {step.description}
                                        </p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                </main>

                <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-10">
                    <Brand />
                    <p>
                        Fisherfolk Registration &amp; Assistance Management
                        System
                    </p>
                </footer>
            </div>
        </>
    );
}
