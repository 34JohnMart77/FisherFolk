import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import Brand from '@/components/brand';
import { login } from '@/routes';
import { store as storeRegistration } from '@/routes/register';

export default function Register() {
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        barangay: '',
        municipality: '',
        fishing_gear: '',
        vessel_name: '',
        password: '',
        password_confirmation: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(storeRegistration.url());
    }

    const inputClass =
        'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0f766e] focus:ring-4 focus:ring-teal-900/5';

    return (
        <>
            <Head title="Fisherfolk registration" />
            <main className="min-h-screen bg-[#f5f7f6] px-5 py-6 sm:px-8">
                <div className="mx-auto max-w-5xl">
                    <header className="flex items-center justify-between">
                        <Brand />
                        <p className="text-sm text-slate-500">
                            Already registered?{' '}
                            <Link
                                href={login.url()}
                                className="font-semibold text-sea hover:underline"
                            >
                                Sign in
                            </Link>
                        </p>
                    </header>

                    <section className="mx-auto my-9 max-w-3xl overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-xl shadow-slate-900/5">
                        <div className="bg-sea-dark px-6 py-7 text-white sm:px-9 sm:py-8">
                            <p className="text-xs font-bold tracking-[0.18em] text-[#b8ddd2]">
                                CLIENT ACCOUNT
                            </p>
                            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                                Fisherfolk registration
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-6 text-white/75">
                                Create your secure account and tell us a little
                                about your fishing activity.
                            </p>
                        </div>

                        <form
                            onSubmit={submit}
                            className="space-y-8 px-6 py-7 sm:px-9 sm:py-9"
                        >
                            <section>
                                <div className="mb-5 flex items-center gap-3">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e6f2ed] text-sm font-bold text-sea">
                                        1
                                    </span>
                                    <div>
                                        <h2 className="text-sm font-semibold text-slate-900">
                                            Account details
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Used to sign in to your portal
                                        </p>
                                    </div>
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field
                                        id="name"
                                        label="Full name"
                                        error={form.errors.name}
                                    >
                                        <input
                                            id="name"
                                            required
                                            autoComplete="name"
                                            value={form.data.name}
                                            onChange={(event) =>
                                                form.setData(
                                                    'name',
                                                    event.currentTarget.value,
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="Juan dela Cruz"
                                        />
                                    </Field>
                                    <Field
                                        id="email"
                                        label="Email address"
                                        error={form.errors.email}
                                    >
                                        <input
                                            id="email"
                                            type="email"
                                            required
                                            autoComplete="email"
                                            value={form.data.email}
                                            onChange={(event) =>
                                                form.setData(
                                                    'email',
                                                    event.currentTarget.value,
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="you@example.com"
                                        />
                                    </Field>
                                    <Field
                                        id="password"
                                        label="Password (12+ characters)"
                                        error={form.errors.password}
                                    >
                                        <input
                                            id="password"
                                            type="password"
                                            required
                                            autoComplete="new-password"
                                            value={form.data.password}
                                            onChange={(event) =>
                                                form.setData(
                                                    'password',
                                                    event.currentTarget.value,
                                                )
                                            }
                                            className={inputClass}
                                        />
                                    </Field>
                                    <Field
                                        id="password_confirmation"
                                        label="Confirm password"
                                        error={
                                            form.errors.password_confirmation
                                        }
                                    >
                                        <input
                                            id="password_confirmation"
                                            type="password"
                                            required
                                            autoComplete="new-password"
                                            value={
                                                form.data.password_confirmation
                                            }
                                            onChange={(event) =>
                                                form.setData(
                                                    'password_confirmation',
                                                    event.currentTarget.value,
                                                )
                                            }
                                            className={inputClass}
                                        />
                                    </Field>
                                </div>
                            </section>

                            <section className="border-t border-slate-100 pt-7">
                                <div className="mb-5 flex items-center gap-3">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e6f2ed] text-sm font-bold text-sea">
                                        2
                                    </span>
                                    <div>
                                        <h2 className="text-sm font-semibold text-slate-900">
                                            Fisherfolk information
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Used to identify your registration
                                        </p>
                                    </div>
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field
                                        id="phone"
                                        label="Mobile number"
                                        error={form.errors.phone}
                                    >
                                        <input
                                            id="phone"
                                            type="tel"
                                            required
                                            autoComplete="tel"
                                            value={form.data.phone}
                                            onChange={(event) =>
                                                form.setData(
                                                    'phone',
                                                    event.currentTarget.value,
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="09XX XXX XXXX"
                                        />
                                    </Field>
                                    <Field
                                        id="municipality"
                                        label="Municipality / city"
                                        error={form.errors.municipality}
                                    >
                                        <input
                                            id="municipality"
                                            required
                                            autoComplete="address-level2"
                                            value={form.data.municipality}
                                            onChange={(event) =>
                                                form.setData(
                                                    'municipality',
                                                    event.currentTarget.value,
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="Your municipality"
                                        />
                                    </Field>
                                    <Field
                                        id="barangay"
                                        label="Barangay"
                                        error={form.errors.barangay}
                                    >
                                        <input
                                            id="barangay"
                                            required
                                            autoComplete="address-level3"
                                            value={form.data.barangay}
                                            onChange={(event) =>
                                                form.setData(
                                                    'barangay',
                                                    event.currentTarget.value,
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="Your barangay"
                                        />
                                    </Field>
                                    <Field
                                        id="fishing_gear"
                                        label="Primary fishing gear"
                                        error={form.errors.fishing_gear}
                                    >
                                        <input
                                            id="fishing_gear"
                                            required
                                            value={form.data.fishing_gear}
                                            onChange={(event) =>
                                                form.setData(
                                                    'fishing_gear',
                                                    event.currentTarget.value,
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="e.g. Gill net, hook and line"
                                        />
                                    </Field>
                                    <Field
                                        id="vessel_name"
                                        label="Boat / vessel name (optional)"
                                        error={form.errors.vessel_name}
                                        className="sm:col-span-2"
                                    >
                                        <input
                                            id="vessel_name"
                                            value={form.data.vessel_name}
                                            onChange={(event) =>
                                                form.setData(
                                                    'vessel_name',
                                                    event.currentTarget.value,
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="If applicable"
                                        />
                                    </Field>
                                </div>
                            </section>

                            <div className="border-t border-slate-100 pt-6">
                                <p className="text-xs leading-5 text-slate-500">
                                    Your information is used to manage your
                                    registration and assistance requests. Never
                                    share your password with anyone.
                                </p>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="mt-5 flex w-full items-center justify-center rounded-xl bg-sea px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#115e59] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {form.processing
                                        ? 'Creating your account…'
                                        : 'Create my account'}
                                </button>
                            </div>
                        </form>
                    </section>
                    <p className="pb-6 text-center text-xs text-slate-400">
                        Fisherfolk Registration &amp; Assistance Management
                        System
                    </p>
                </div>
            </main>
        </>
    );
}

function Field({
    id,
    label,
    error,
    className = '',
    children,
}: {
    id: string;
    label: string;
    error?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={className}>
            <label
                htmlFor={id}
                className="mb-2 block text-sm font-semibold text-slate-700"
            >
                {label}
            </label>
            {children}
            {error && <p className="mt-1.5 text-sm text-rose-600">{error}</p>}
        </div>
    );
}
