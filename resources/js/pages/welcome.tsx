import { Head, Link } from '@inertiajs/react';
import Brand from '@/components/brand';
import { login, register } from '@/routes';
import { login as adminLogin } from '@/routes/admin';

function ArrowIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="h-4 w-4 fill-none stroke-current"
            strokeWidth="1.8"
        >
            <path
                d="M4 10h11M10.5 4.5 16 10l-5.5 5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function CheckIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="h-5 w-5 fill-none stroke-current"
            strokeWidth="1.8"
        >
            <path
                d="m5 10.5 3.1 3.1L15.5 6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function Welcome() {
    return (
        <>
            <Head title="Fisherflok Services" />
            <div className="min-h-screen overflow-hidden bg-[#f4f1e8] text-[#102c3a] selection:bg-[#f3bc57] selection:text-[#102c3a]">
                <header className="relative z-10 border-b border-white/10 bg-[#102c3a] text-white">
                    <div className="mx-auto flex max-w-360 items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
                        <Brand inverse />
                        <nav
                            aria-label="Primary navigation"
                            className="flex items-center gap-2 sm:gap-5"
                        >
                            <Link
                                href={adminLogin.url()}
                                className="hidden rounded-full px-3 py-2 text-sm font-semibold text-[#c6d8d4] transition hover:bg-white/10 hover:text-white sm:inline-flex"
                            >
                                Admin portal
                            </Link>
                            <Link
                                href={login.url()}
                                className="rounded-full px-3 py-2 text-sm font-semibold text-[#dce8e4] transition hover:bg-white/10 hover:text-white"
                            >
                                Sign in
                            </Link>
                            <Link
                                href={register.url()}
                                className="inline-flex items-center gap-2 rounded-full bg-[#f3bc57] px-4 py-2.5 text-sm font-bold text-[#102c3a] shadow-[0_8px_20px_rgba(243,188,87,0.18)] transition hover:-translate-y-0.5 hover:bg-[#ffd27b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3bc57]"
                            >
                                Join the portal <ArrowIcon />
                            </Link>
                        </nav>
                    </div>
                </header>

                <main>
                    <section className="relative bg-[#102c3a] text-white">
                        <div className="pointer-events-none absolute -top-40 -right-36 h-96 w-96 rounded-full bg-[#1c6d6b]/30 blur-3xl" />
                        <div className="mx-auto grid max-w-360 items-center gap-14 px-5 py-16 sm:px-8 md:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:px-12 lg:py-28">
                            <div className="relative z-10 max-w-2xl">
                                <p className="mb-6 flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#f3bc57]">
                                    <span className="h-px w-8 bg-[#f3bc57]" />
                                    BUILT FOR COASTAL COMMUNITIES
                                </p>
                                <h1 className="max-w-xl text-5xl leading-[1.02] font-semibold tracking-[-0.04em] sm:text-6xl lg:text-[5.5rem]">
                                    Your work on the water.{' '}
                                    <span className="text-[#8fd0c3]">
                                        One calmer portal.
                                    </span>
                                </h1>
                                <p className="mt-7 max-w-xl text-lg leading-8 text-[#c6d8d4]">
                                    Register once, ask for support, discover
                                    services, and follow your requests without
                                    losing track of what comes next.
                                </p>
                                <div className="mt-9 flex flex-wrap items-center gap-4">
                                    <Link
                                        href={register.url()}
                                        className="inline-flex items-center gap-3 rounded-full bg-[#f3bc57] px-6 py-3.5 text-sm font-bold text-[#102c3a] transition hover:-translate-y-0.5 hover:bg-[#ffd27b]"
                                    >
                                        Create your account <ArrowIcon />
                                    </Link>
                                    <Link
                                        href={login.url()}
                                        className="rounded-full border border-white/20 px-5 py-3.5 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/10"
                                    >
                                        I already have an account
                                    </Link>
                                </div>
                                <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 text-sm text-[#c6d8d4]">
                                    <span className="inline-flex items-center gap-2">
                                        <CheckIcon /> Private account access
                                    </span>
                                    <span className="inline-flex items-center gap-2">
                                        <CheckIcon /> Clear request updates
                                    </span>
                                </div>
                            </div>

                            <div className="relative mx-auto w-full max-w-2xl [perspective:1600px]">
                                <div className="absolute -inset-7 rounded-[3rem] bg-[#55a99d]/15 blur-3xl" />
                                <div className="relative rotate-1 transform rounded-[2rem] border border-white/15 bg-[#163c4b]/90 p-3 shadow-[0_35px_80px_rgba(0,0,0,0.32)] transition duration-500 hover:rotate-0 sm:p-5">
                                    <div className="absolute -top-5 left-12 h-10 w-32 rounded-full border border-white/10 bg-[#f3bc57] shadow-lg shadow-black/20" />
                                    <div className="relative overflow-hidden rounded-[1.35rem] bg-[#d3e5df]">
                                        <img
                                            src="/images/fisherflok-logo.jpg"
                                            alt="Fisherflok community mark"
                                            className="h-64 w-full object-cover object-center opacity-90 mix-blend-multiply sm:h-80"
                                        />
                                        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(16,44,58,0.12),rgba(16,44,58,0.52))]" />
                                        <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 sm:inset-x-7 sm:bottom-7">
                                            <div>
                                                <p className="text-xs font-bold tracking-[0.18em] text-[#f8dda4]">
                                                    FISHERFLOK / 01
                                                </p>
                                                <p className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                                                    A steadier way forward.
                                                </p>
                                            </div>
                                            <span className="hidden rounded-full border border-white/30 bg-[#102c3a]/40 px-3 py-2 text-xs font-semibold text-white backdrop-blur sm:inline-flex">
                                                Community first
                                            </span>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-3 pt-4">
                                        {[
                                            ['01', 'Register'],
                                            ['02', 'Request help'],
                                            ['03', 'Stay updated'],
                                        ].map(([number, label]) => (
                                            <div
                                                key={number}
                                                className="rounded-xl border border-white/10 bg-white/10 px-3 py-3 backdrop-blur"
                                            >
                                                <span className="text-xs font-bold text-[#f3bc57]">
                                                    {number}
                                                </span>
                                                <p className="mt-1 text-sm font-semibold text-[#e9f1ed]">
                                                    {label}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="absolute -bottom-7 -left-4 hidden rounded-2xl border border-[#b5d4ca] bg-[#f7f3e9] p-4 text-[#102c3a] shadow-[0_18px_35px_rgba(16,44,58,0.18)] sm:block">
                                    <p className="text-[10px] font-bold tracking-[0.18em] text-[#387e76]">
                                        YOUR NEXT STEP
                                    </p>
                                    <p className="mt-1 text-sm font-semibold">
                                        Start with a profile
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="mx-auto max-w-360 px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
                        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
                            <div>
                                <p className="text-sm font-bold tracking-[0.16em] text-[#387e76]">
                                    WHAT YOU CAN DO HERE
                                </p>
                                <h2 className="mt-4 max-w-md text-4xl leading-tight font-semibold tracking-[-0.03em] text-[#102c3a]">
                                    Less chasing. More time focused on the next
                                    trip.
                                </h2>
                            </div>
                            <p className="max-w-2xl text-lg leading-8 text-[#5b6d70]">
                                Fisherflok keeps the everyday essentials close:
                                your registration details, your support
                                requests, and the office updates that help you
                                plan with more confidence.
                            </p>
                        </div>
                        <div className="mt-12 grid gap-4 md:grid-cols-3">
                            {[
                                {
                                    title: 'Keep your details ready',
                                    text: 'Your registration gives the office the context it needs when you ask for help.',
                                    tone: 'bg-[#dcebe5]',
                                },
                                {
                                    title: 'Ask with confidence',
                                    text: 'Send an assistance request and include the details that matter to your situation.',
                                    tone: 'bg-[#f9e2b2]',
                                },
                                {
                                    title: 'See what happens next',
                                    text: 'Return to your dashboard for status changes, notes, services, and requests.',
                                    tone: 'bg-[#d9e5ee]',
                                },
                            ].map((feature) => (
                                <article
                                    key={feature.title}
                                    className={`min-h-48 rounded-[1.5rem] ${feature.tone} p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#102c3a]/10`}
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102c3a] text-sm font-bold text-[#f3bc57]">
                                        →
                                    </div>
                                    <h3 className="mt-9 text-lg font-semibold text-[#102c3a]">
                                        {feature.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-6 text-[#53686a]">
                                        {feature.text}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </section>

                    <section className="border-y border-[#d9dfd8] bg-[#e8efe9]">
                        <div className="mx-auto flex max-w-360 flex-col gap-6 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
                            <div>
                                <p className="text-sm font-bold tracking-[0.16em] text-[#387e76]">
                                    READY WHEN YOU ARE
                                </p>
                                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#102c3a]">
                                    Take the first step in a few minutes.
                                </h2>
                            </div>
                            <Link
                                href={register.url()}
                                className="inline-flex w-fit items-center gap-2 rounded-full bg-[#102c3a] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1d5362]"
                            >
                                Register as fisherfolk <ArrowIcon />
                            </Link>
                        </div>
                    </section>
                </main>

                <footer className="mx-auto flex max-w-360 flex-col gap-3 px-5 py-8 text-sm text-[#5b6d70] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
                    <Brand />
                    <p>
                        Fisherflok Registration &amp; Assistance Management
                        System
                    </p>
                </footer>
            </div>
        </>
    );
}
