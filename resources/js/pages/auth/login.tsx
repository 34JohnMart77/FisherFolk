import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Brand from '@/components/brand';
import { home, login, register } from '@/routes';
import { store as storeClientLogin } from '@/routes/login';
import { store as storeAdminLogin } from '@/routes/admin/login';
import { redirect as socialRedirect } from '@/routes/social';

type LoginProps = {
    portal: 'admin' | 'client';
    socialError?: string | null;
};

function GoogleIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
            <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
            />
            <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"
            />
            <path
                fill="#FBBC05"
                d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.15a11 11 0 0 0 0 9.9l3.69-2.84Z"
            />
            <path
                fill="#EA4335"
                d="M12 4.36c1.62 0 3.07.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0a11 11 0 0 0-9.85 7.05l3.69 2.84c.87-2.6 3.3-5.53 6.16-5.53Z"
            />
        </svg>
    );
}

function FacebookIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
            <path
                fill="#1877F2"
                d="M24 12a12 12 0 1 0-13.88 11.86v-8.39H7.08V12h3.04V9.35c0-3 1.79-4.66 4.52-4.66 1.31 0 2.68.23 2.68.23v2.95h-1.51c-1.49 0-1.95.92-1.95 1.87V12h3.32l-.53 3.47h-2.79v8.39A12 12 0 0 0 24 12Z"
            />
        </svg>
    );
}

export default function Login({ portal, socialError }: LoginProps) {
    const isAdmin = portal === 'admin';
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(isAdmin ? storeAdminLogin.url() : storeClientLogin.url());
    }

    return (
        <>
            <Head
                title={isAdmin ? 'Administrator sign in' : 'Client sign in'}
            />
            <main className="grid min-h-screen bg-[#eef7ff] lg:grid-cols-[1fr_0.88fr]">
                <section className="flex flex-col px-6 py-6 sm:px-10 lg:px-14">
                    <Brand />
                    <div className="mx-auto my-auto w-full max-w-md rounded-[2rem] border border-white/90 bg-white/85 px-5 py-7 shadow-[0_24px_70px_rgba(22,87,145,0.12)] backdrop-blur-sm sm:px-8 sm:py-9">
                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-[#075f93]">
                            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
                            {isAdmin ? 'ADMINISTRATOR PORTAL' : 'CLIENT PORTAL'}
                        </span>
                        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[#082c5d]">
                            {isAdmin
                                ? 'Welcome back, admin'
                                : 'Good to see you again'}
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-[#496987]">
                            {isAdmin
                                ? 'Sign in to review registrations and assistance requests.'
                                : 'Sign in to check your fisherfolk profile and assistance requests.'}
                        </p>

                        {!isAdmin && (
                            <>
                                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                                    <a
                                        href={socialRedirect.url({
                                            provider: 'google',
                                        })}
                                        className="flex items-center justify-center gap-2.5 rounded-xl border border-sky-200 bg-white px-4 py-3 text-sm font-semibold text-[#153e69] shadow-sm transition hover:border-sky-300 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                                    >
                                        <GoogleIcon />
                                        Continue with Google
                                    </a>
                                    <a
                                        href={socialRedirect.url({
                                            provider: 'facebook',
                                        })}
                                        className="flex items-center justify-center gap-2.5 rounded-xl border border-sky-200 bg-white px-4 py-3 text-sm font-semibold text-[#153e69] shadow-sm transition hover:border-sky-300 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                                    >
                                        <FacebookIcon />
                                        Continue with Facebook
                                    </a>
                                </div>
                                {socialError && (
                                    <p
                                        role="alert"
                                        className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
                                    >
                                        {socialError}
                                    </p>
                                )}
                                <div className="my-6 flex items-center gap-4">
                                    <span className="h-px flex-1 bg-sky-200" />
                                    <span className="text-xs font-medium text-[#557492]">
                                        OR SIGN IN WITH EMAIL
                                    </span>
                                    <span className="h-px flex-1 bg-sky-200" />
                                </div>
                            </>
                        )}

                        <form
                            onSubmit={submit}
                            className={`${isAdmin ? 'mt-8' : 'mt-0'} space-y-5`}
                        >
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-semibold text-[#153e69]"
                                >
                                    Email address
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={form.data.email}
                                    onChange={(event) =>
                                        form.setData(
                                            'email',
                                            event.currentTarget.value,
                                        )
                                    }
                                    className="w-full rounded-xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-[#0876aa] focus:ring-4 focus:ring-sky-700/10"
                                    placeholder="you@example.com"
                                />
                                {form.errors.email && (
                                    <p className="mt-1.5 text-sm text-rose-600">
                                        {form.errors.email}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-2 block text-sm font-semibold text-[#153e69]"
                                >
                                    Password
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    value={form.data.password}
                                    onChange={(event) =>
                                        form.setData(
                                            'password',
                                            event.currentTarget.value,
                                        )
                                    }
                                    className="w-full rounded-xl border border-sky-200 bg-white px-4 py-3 text-sm text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-[#0876aa] focus:ring-4 focus:ring-sky-700/10"
                                    placeholder="Enter your password"
                                />
                                {form.errors.password && (
                                    <p className="mt-1.5 text-sm text-rose-600">
                                        {form.errors.password}
                                    </p>
                                )}
                            </div>
                            {!isAdmin && (
                                <label className="flex w-fit items-center gap-2 text-sm text-slate-600">
                                    <input
                                        type="checkbox"
                                        checked={form.data.remember}
                                        onChange={(event) =>
                                            form.setData(
                                                'remember',
                                                event.currentTarget.checked,
                                            )
                                        }
                                        className="h-4 w-4 rounded border-slate-300 accent-sea"
                                    />
                                    Keep me signed in
                                </label>
                            )}
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#087d9f] to-[#0756a5] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_9px_22px_rgba(8,94,153,0.24)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {form.processing
                                    ? 'Signing in…'
                                    : 'Sign in securely'}
                            </button>
                        </form>

                        {!isAdmin ? (
                            <p className="mt-7 text-center text-sm text-slate-500">
                                New to the portal?{' '}
                                <Link
                                    href={register.url()}
                                    className="font-semibold text-[#0874a9] hover:underline"
                                >
                                    Register as fisherfolk
                                </Link>
                            </p>
                        ) : (
                            <p className="mt-7 text-center text-sm text-slate-500">
                                Not an administrator?{' '}
                                <Link
                                    href={login.url()}
                                    className="font-semibold text-[#0874a9] hover:underline"
                                >
                                    Go to client sign in
                                </Link>
                            </p>
                        )}
                        <Link
                            href={home.url()}
                            className="mt-8 text-center text-sm font-medium text-slate-400 transition hover:text-slate-700"
                        >
                            ← Back to home
                        </Link>
                    </div>
                    <p className="text-center text-xs text-[#5f7f9b]">
                        Fisherfolk Registration &amp; Assistance Management
                        System
                    </p>
                </section>
                <aside className="relative hidden overflow-hidden bg-gradient-to-b from-[#d8efff] via-[#70b7ef] to-[#075ca5] p-12 lg:flex lg:flex-col lg:justify-between">
                    <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#063b79]/75 via-[#0b75b5]/35 to-transparent" />
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 900 280"
                        preserveAspectRatio="none"
                        className="absolute inset-x-0 bottom-0 h-64 w-full"
                    >
                        <path
                            d="M0 82c120-38 195-30 309 0s190 38 298 4 185-34 293 5v189H0V82Z"
                            fill="#0b68a8"
                            fillOpacity=".42"
                        />
                        <path
                            d="M0 133c111-36 198-23 307 8s193 28 300-5 189-27 293 9v135H0V133Z"
                            fill="#064982"
                            fillOpacity=".48"
                        />
                    </svg>
                    <div className="relative mt-10 max-w-xl">
                        <p className="text-xs font-bold tracking-[0.2em] text-[#0874a9]">
                            A PORTAL BUILT AROUND YOU
                        </p>
                        <h2 className="mt-5 text-4xl leading-tight font-semibold tracking-tight text-[#082c5d]">
                            Your community.
                            <br />
                            Your livelihood.
                            <br />
                            Your next step.
                        </h2>
                        <p className="mt-5 max-w-md leading-7 text-[#153e69]">
                            Manage your information and follow support requests
                            through a simple, secure account.
                        </p>
                    </div>
                    <div className="relative rounded-3xl border border-white/90 bg-white/85 p-6 shadow-[0_18px_48px_rgba(4,51,103,0.2)] backdrop-blur-md">
                        <p className="text-sm leading-6 text-[#153e69]">
                            “A good catch starts with steady hands — and steady
                            support.”
                        </p>
                        <p className="mt-4 text-xs font-semibold tracking-wide text-[#0874a9]">
                            FISHERFOLK COMMUNITY SERVICES
                        </p>
                    </div>
                </aside>
            </main>
        </>
    );
}
