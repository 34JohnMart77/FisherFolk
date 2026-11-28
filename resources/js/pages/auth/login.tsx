import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import Brand from '@/components/brand';
import { home, login, register } from '@/routes';
import { store as storeClientLogin } from '@/routes/login';
import { store as storeAdminLogin } from '@/routes/admin/login';

type LoginProps = {
    portal: 'admin' | 'client';
};

export default function Login({ portal }: LoginProps) {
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
            <main className="grid min-h-screen bg-[#f5f7f6] lg:grid-cols-[1fr_0.88fr]">
                <section className="flex flex-col px-6 py-6 sm:px-10 lg:px-14">
                    <Brand />
                    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
                        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#e6f2ed] px-3 py-1.5 text-xs font-semibold text-sea">
                            <span className="h-1.5 w-1.5 rounded-full bg-sea" />
                            {isAdmin ? 'ADMINISTRATOR PORTAL' : 'CLIENT PORTAL'}
                        </span>
                        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-950">
                            {isAdmin
                                ? 'Welcome back, admin'
                                : 'Good to see you again'}
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            {isAdmin
                                ? 'Sign in to review registrations and assistance requests.'
                                : 'Sign in to check your fisherfolk profile and assistance requests.'}
                        </p>

                        <form onSubmit={submit} className="mt-8 space-y-5">
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-semibold text-slate-700"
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
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-sea focus:ring-4 focus:ring-teal-900/5"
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
                                    className="mb-2 block text-sm font-semibold text-slate-700"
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
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-sea focus:ring-4 focus:ring-teal-900/5"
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
                                className="flex w-full items-center justify-center rounded-xl bg-sea px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#115e59] disabled:cursor-not-allowed disabled:opacity-60"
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
                                    className="font-semibold text-sea hover:underline"
                                >
                                    Register as fisherfolk
                                </Link>
                            </p>
                        ) : (
                            <p className="mt-7 text-center text-sm text-slate-500">
                                Not an administrator?{' '}
                                <Link
                                    href={login.url()}
                                    className="font-semibold text-sea hover:underline"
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
                    <p className="text-center text-xs text-slate-400">
                        Fisherfolk Registration &amp; Assistance Management
                        System
                    </p>
                </section>
                <aside className="relative hidden overflow-hidden bg-sea-dark p-12 text-white lg:flex lg:flex-col lg:justify-between">
                    <div className="absolute -top-24 -right-28 h-96 w-96 rounded-full bg-[#2f8175]/50 blur-3xl" />
                    <div className="absolute -bottom-36 -left-28 h-120 w-120 rounded-full bg-[#f0b858]/15 blur-3xl" />
                    <div className="relative mt-10 max-w-xl">
                        <p className="text-xs font-bold tracking-[0.2em] text-[#b8ddd2]">
                            A PORTAL BUILT AROUND YOU
                        </p>
                        <h2 className="mt-5 text-4xl leading-tight font-semibold tracking-tight">
                            Your community.
                            <br />
                            Your livelihood.
                            <br />
                            Your next step.
                        </h2>
                        <p className="mt-5 max-w-md leading-7 text-teal-50/75">
                            Manage your information and follow support requests
                            through a simple, secure account.
                        </p>
                    </div>
                    <div className="relative rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm">
                        <p className="text-sm leading-6 text-white/85">
                            “A good catch starts with steady hands — and steady
                            support.”
                        </p>
                        <p className="mt-4 text-xs font-semibold tracking-wide text-[#b8ddd2]">
                            FISHERFOLK COMMUNITY SERVICES
                        </p>
                    </div>
                </aside>
            </main>
        </>
    );
}
