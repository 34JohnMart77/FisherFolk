import { router, useForm } from '@inertiajs/react';
import { useEffect, type FormEvent } from 'react';
import type { SubmitEvent } from 'react';
import {
    storeListing,
    updateListing,
    updatePurchase,
    updateRental,
} from '@/actions/App/Http/Controllers/MarketplaceController';
import { update as updateOfficeSettings } from '@/actions/App/Http/Controllers/OfficeSettingController';
import LeafletMap, { type MapPoint } from '@/components/leaflet-map';
import PortalLayout from '@/components/portal-layout';
import { update as updateAssistanceRequest } from '@/routes/admin/assistance-requests';

type Listing = {
    id: number;
    kind: 'product' | 'service';
    name: string;
    description: string;
    image_path: string | null;
    sale_price: string | null;
    daily_rate: string | null;
    stock: number;
    rating: number;
    is_active: boolean;
};

type Office = {
    office_name: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    latitude: string | null;
    longitude: string | null;
} | null;

type PurchaseOrder = {
    id: number;
    quantity: number;
    total_price: string;
    status: 'pending' | 'approved' | 'rejected' | 'completed';
    admin_note: string | null;
    created_at: string;
    user: { name: string; email: string };
    listing: { id: number; name: string };
};

type RentalOrder = {
    id: number;
    quantity: number;
    start_date: string;
    return_date: string;
    total_price: string;
    status: 'pending' | 'approved' | 'rejected' | 'active' | 'returned';
    admin_note: string | null;
    location_sharing_enabled: boolean;
    location: {
        latitude: string;
        longitude: string;
        accuracy: string | null;
        recorded_at: string;
    } | null;
    user: { name: string; email: string };
    listing: { id: number; name: string };
};

type AssistanceStatus =
    | 'pending'
    | 'under_review'
    | 'approved'
    | 'rejected'
    | 'completed';

type Profile = {
    registration_number: string;
    phone: string;
    barangay: string;
    municipality: string;
};

type RequestRecord = {
    id: number;
    type: string;
    details: string;
    status: AssistanceStatus;
    admin_note: string | null;
    created_at: string;
    user: {
        name: string;
        email: string;
        username: string | null;
        fisherfolk_profile: Profile | null;
    };
};

type FisherfolkRecord = {
    id: number;
    name: string;
    email: string;
    username: string | null;
    created_at: string;
    fisherfolk_profile: Profile | null;
};

type AdminDashboardProps = {
    auth: {
        user: {
            name: string;
            email: string;
            role: 'admin';
        };
    };
    stats: {
        fisherfolk: number;
        pending: number;
        approved: number;
    };
    fisherfolk: FisherfolkRecord[];
    requests: RequestRecord[];
    listings: Listing[];
    purchaseOrders: PurchaseOrder[];
    rentalOrders: RentalOrder[];
    office: Office;
    success: string | null;
};

const statuses: AssistanceStatus[] = [
    'pending',
    'under_review',
    'approved',
    'rejected',
    'completed',
];

export default function AdminDashboard({
    auth,
    stats,
    fisherfolk,
    requests,
    listings,
    purchaseOrders,
    rentalOrders,
    office,
    success,
}: AdminDashboardProps) {
    const hasSharedLocations = rentalOrders.some(
        (rental) =>
            rental.status === 'active' &&
            rental.location_sharing_enabled &&
            rental.location !== null,
    );
    const rentalLocationPoints: MapPoint[] = rentalOrders.flatMap((rental) =>
        rental.status === 'active' &&
        rental.location_sharing_enabled &&
        rental.location
            ? [
                  {
                      label: `${rental.listing.name} · ${rental.user.name}`,
                      latitude: rental.location.latitude,
                      longitude: rental.location.longitude,
                  },
              ]
            : [],
    );

    useEffect(() => {
        if (!hasSharedLocations) {
            return;
        }

        const timer = window.setInterval(() => {
            router.reload({
                only: ['rentalOrders'],
            });
        }, 15_000);

        return () => window.clearInterval(timer);
    }, [hasSharedLocations]);

    return (
        <PortalLayout
            title="Admin dashboard"
            user={auth.user}
            admin
            active="Dashboard"
        >
            <div>
                <p className="text-sm font-medium text-sea">Administration</p>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
                    Operations overview
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                    Review fisherfolk registrations and coordinate assistance.
                </p>
            </div>

            {success && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
                >
                    {success}
                </div>
            )}

            <section className="mt-7 grid gap-4 sm:grid-cols-3">
                <StatCard
                    label="Registered fisherfolk"
                    value={stats.fisherfolk}
                    tone="teal"
                />
                <StatCard
                    label="Awaiting review"
                    value={stats.pending}
                    tone="amber"
                />
                <StatCard
                    label="Approved requests"
                    value={stats.approved}
                    tone="blue"
                />
            </section>

            <section className="mt-7 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="font-semibold text-slate-900">
                            Assistance requests
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Review the latest submissions and update their
                            status.
                        </p>
                    </div>
                    <span className="text-xs text-slate-400">
                        Showing {requests.length} latest
                    </span>
                </div>

                {requests.length === 0 ? (
                    <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
                        <p className="text-sm font-semibold text-slate-700">
                            Nothing to review
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            New assistance requests will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="mt-5 space-y-4">
                        {requests.map((request) => (
                            <RequestReview key={request.id} request={request} />
                        ))}
                    </div>
                )}
            </section>

            <section
                id="registrations"
                className="mt-7 scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"
            >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="font-semibold text-slate-900">
                            Fisherfolk registrations
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Recently registered client accounts and their
                            profile details.
                        </p>
                    </div>
                    <span className="text-xs text-slate-400">
                        Showing {fisherfolk.length} latest
                    </span>
                </div>

                {fisherfolk.length === 0 ? (
                    <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-9 text-center">
                        <p className="text-sm font-semibold text-slate-700">
                            No registrations yet
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            New fisherfolk profiles will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="mt-5 overflow-x-auto">
                        <table className="w-full min-w-170 text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 text-xs font-semibold tracking-wide text-slate-400 uppercase">
                                    <th className="px-3 py-3">Fisherfolk</th>
                                    <th className="px-3 py-3">
                                        Registration ID
                                    </th>
                                    <th className="px-3 py-3">Location</th>
                                    <th className="px-3 py-3">Registered</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {fisherfolk.map((person) => (
                                    <tr key={person.id}>
                                        <td className="px-3 py-3.5">
                                            <p className="font-semibold text-slate-800">
                                                {person.name}
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {person.username}
                                            </p>
                                        </td>
                                        <td className="px-3 py-3.5 text-slate-600">
                                            {person.fisherfolk_profile
                                                ?.registration_number ?? '—'}
                                        </td>
                                        <td className="px-3 py-3.5 text-slate-600">
                                            {person.fisherfolk_profile
                                                ? `${person.fisherfolk_profile.barangay}, ${person.fisherfolk_profile.municipality}`
                                                : '—'}
                                        </td>
                                        <td className="px-3 py-3.5 text-slate-500">
                                            {formatDate(person.created_at)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section
                id="listings"
                className="mt-7 scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"
            >
                <h2 className="text-lg font-semibold text-slate-900">
                    Services and inventory
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                    Create and update public service and product listings.
                    Product stock is the quantity available to request.
                </p>
                <NewListingForm />
                <div className="mt-6">
                    <h3 className="font-semibold text-slate-800">
                        Current listings
                    </h3>
                    {listings.length === 0 ? (
                        <p className="mt-2 text-sm text-slate-600">
                            No listings yet. Add the first service or product
                            above.
                        </p>
                    ) : (
                        <div className="mt-3 divide-y divide-slate-100">
                            {listings.map((listing) => (
                                <ListingEditor
                                    key={listing.id}
                                    listing={listing}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section
                id="orders"
                className="mt-7 scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"
            >
                <h2 className="text-lg font-semibold text-slate-900">
                    Purchase requests
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                    Approving reserves stock. Mark an approved request completed
                    when the product has been handed over; no online payment is
                    taken.
                </p>
                {purchaseOrders.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-600">
                        No purchase requests yet.
                    </p>
                ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                        {purchaseOrders.map((order) => (
                            <PurchaseOrderReview key={order.id} order={order} />
                        ))}
                    </div>
                )}
            </section>

            <section
                id="rentals"
                className="mt-7 scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"
            >
                <h2 className="text-lg font-semibold text-slate-900">
                    Rental requests and active locations
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                    Approve to reserve stock, mark the handover to begin a
                    rental, and mark returned after the item is back. Location
                    appears only when the client opted in during an active
                    rental.
                </p>
                {hasSharedLocations && (
                    <div className="mt-4">
                        <LeafletMap
                            points={rentalLocationPoints}
                            label="Current locations shared for active rentals"
                        />
                    </div>
                )}
                {rentalOrders.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-600">
                        No rental requests yet.
                    </p>
                ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                        {rentalOrders.map((rental) => (
                            <RentalOrderReview
                                key={rental.id}
                                rental={rental}
                            />
                        ))}
                    </div>
                )}
            </section>

            <section
                id="office"
                className="mt-7 scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"
            >
                <h2 className="text-lg font-semibold text-slate-900">
                    Office contact and map
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                    These public details appear in the client portal. Add both
                    coordinates to show the office on the map.
                </p>
                <OfficeSettingsForm office={office} />
                {office?.latitude && office.longitude && (
                    <div className="mt-5">
                        <LeafletMap
                            points={[
                                {
                                    label:
                                        office.office_name ||
                                        'Fisherfolk office',
                                    latitude: office.latitude,
                                    longitude: office.longitude,
                                },
                            ]}
                            label="Configured fisheries office location"
                        />
                    </div>
                )}
            </section>
        </PortalLayout>
    );
}

function NewListingForm() {
    const form = useForm({
        kind: 'product' as 'product' | 'service',
        name: '',
        description: '',
        image: null as File | null,
        sale_price: '',
        daily_rate: '',
        stock: '0',
        rating: '0',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(storeListing.url(), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => form.reset(),
        });
    }

    return (
        <form
            onSubmit={submit}
            encType="multipart/form-data"
            className="mt-5 grid gap-4 border-y border-slate-100 py-5 sm:grid-cols-2"
        >
            <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Listing type
                </label>
                <select
                    value={form.data.kind}
                    onChange={(event) => {
                        const kind = event.currentTarget.value;
                        if (kind === 'product' || kind === 'service') {
                            form.setData('kind', kind);
                        }
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                >
                    <option value="product">Product / equipment</option>
                    <option value="service">Service</option>
                </select>
            </div>
            <div>
                <label
                    htmlFor="listing-name"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                    Name
                </label>
                <input
                    id="listing-name"
                    required
                    maxLength={160}
                    value={form.data.name}
                    onChange={(event) =>
                        form.setData('name', event.currentTarget.value)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                />
                {form.errors.name && <FieldError message={form.errors.name} />}
            </div>
            <div className="sm:col-span-2">
                <label
                    htmlFor="listing-description"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                    Description
                </label>
                <textarea
                    id="listing-description"
                    required
                    maxLength={5000}
                    rows={3}
                    value={form.data.description}
                    onChange={(event) =>
                        form.setData('description', event.currentTarget.value)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                />
                {form.errors.description && (
                    <FieldError message={form.errors.description} />
                )}
            </div>
            <div className="sm:col-span-2">
                <label
                    htmlFor="listing-image"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                    Product image
                </label>
                <input
                    id="listing-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) =>
                        form.setData(
                            'image',
                            event.currentTarget.files?.[0] ?? null,
                        )
                    }
                    className="block w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-sea"
                />
                <p className="mt-1 text-xs text-slate-500">
                    JPG, PNG, or WebP up to 5 MB.
                </p>
                {form.errors.image && (
                    <FieldError message={form.errors.image} />
                )}
            </div>
            {form.data.kind === 'product' && (
                <>
                    <MoneyField
                        id="listing-sale-price"
                        label="Purchase price (PHP)"
                        value={form.data.sale_price}
                        error={form.errors.sale_price}
                        onChange={(value) => form.setData('sale_price', value)}
                    />
                    <MoneyField
                        id="listing-daily-rate"
                        label="Rental rate per day (PHP)"
                        value={form.data.daily_rate}
                        error={form.errors.daily_rate}
                        onChange={(value) => form.setData('daily_rate', value)}
                    />
                    <RatingField
                        value={form.data.rating}
                        error={form.errors.rating}
                        onChange={(value) => form.setData('rating', value)}
                    />
                    <div>
                        <label
                            htmlFor="listing-stock"
                            className="mb-1.5 block text-sm font-semibold text-slate-700"
                        >
                            Available stock
                        </label>
                        <input
                            id="listing-stock"
                            type="number"
                            min="0"
                            max="1000000"
                            required
                            value={form.data.stock}
                            onChange={(event) =>
                                form.setData('stock', event.currentTarget.value)
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                        />
                        {form.errors.stock && (
                            <FieldError message={form.errors.stock} />
                        )}
                        {form.errors.sale_price && (
                            <FieldError message={form.errors.sale_price} />
                        )}
                    </div>
                </>
            )}
            <div className="flex items-end">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="rounded-lg bg-sea px-4 py-2.5 text-sm font-semibold text-white hover:bg-sea-dark disabled:opacity-60"
                >
                    {form.processing ? 'Saving…' : 'Add listing'}
                </button>
            </div>
        </form>
    );
}

function ListingEditor({ listing }: { listing: Listing }) {
    const form = useForm({
        name: listing.name,
        description: listing.description,
        image: null as File | null,
        sale_price: listing.sale_price ?? '',
        daily_rate: listing.daily_rate ?? '',
        stock: String(listing.stock),
        rating: String(listing.rating),
        is_active: listing.is_active,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.patch(updateListing.url(listing.id), {
            preserveScroll: true,
            forceFormData: true,
        });
    }

    return (
        <form
            onSubmit={submit}
            encType="multipart/form-data"
            className="grid gap-3 py-4 sm:grid-cols-2"
        >
            <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                <div>
                    <span className="text-xs font-semibold tracking-wide text-sea uppercase">
                        {listing.kind}
                    </span>
                    <span className="ml-2 text-xs text-slate-500">
                        {listing.is_active ? 'Visible to clients' : 'Hidden'}
                    </span>
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input
                        type="checkbox"
                        checked={form.data.is_active}
                        onChange={(event) =>
                            form.setData(
                                'is_active',
                                event.currentTarget.checked,
                            )
                        }
                    />
                    Active listing
                </label>
            </div>
            <label className="text-sm font-semibold text-slate-700">
                Name
                <input
                    required
                    maxLength={160}
                    value={form.data.name}
                    onChange={(event) =>
                        form.setData('name', event.currentTarget.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"
                />
            </label>
            <label className="text-sm font-semibold text-slate-700">
                Description
                <textarea
                    required
                    maxLength={5000}
                    rows={2}
                    value={form.data.description}
                    onChange={(event) =>
                        form.setData('description', event.currentTarget.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"
                />
            </label>
            <div className="flex items-center gap-3 sm:col-span-2">
                {listing.image_path && (
                    <img
                        src={`/storage/${listing.image_path}`}
                        alt=""
                        className="h-16 w-16 rounded-xl object-cover"
                    />
                )}
                <label className="flex-1 text-sm font-semibold text-slate-700">
                    Replace image
                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) =>
                            form.setData(
                                'image',
                                event.currentTarget.files?.[0] ?? null,
                            )
                        }
                        className="mt-1.5 block w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-sm font-normal text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-sea"
                    />
                    {form.errors.image && (
                        <FieldError message={form.errors.image} />
                    )}
                </label>
            </div>
            {listing.kind === 'product' && (
                <>
                    <MoneyField
                        id={`edit-sale-${listing.id}`}
                        label="Purchase price (PHP)"
                        value={form.data.sale_price}
                        error={form.errors.sale_price}
                        onChange={(value) => form.setData('sale_price', value)}
                    />
                    <MoneyField
                        id={`edit-daily-${listing.id}`}
                        label="Rental rate per day (PHP)"
                        value={form.data.daily_rate}
                        error={form.errors.daily_rate}
                        onChange={(value) => form.setData('daily_rate', value)}
                    />
                    <RatingField
                        value={form.data.rating}
                        error={form.errors.rating}
                        onChange={(value) => form.setData('rating', value)}
                    />
                    <label className="text-sm font-semibold text-slate-700">
                        Available stock
                        <input
                            type="number"
                            min="0"
                            max="1000000"
                            required
                            value={form.data.stock}
                            onChange={(event) =>
                                form.setData('stock', event.currentTarget.value)
                            }
                            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"
                        />
                        {form.errors.stock && (
                            <FieldError message={form.errors.stock} />
                        )}
                    </label>
                </>
            )}
            <div className="flex items-end">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="rounded-lg border border-sea px-4 py-2 text-sm font-semibold text-sea hover:bg-[#e6f2ed] disabled:opacity-60"
                >
                    {form.processing ? 'Saving…' : 'Save listing'}
                </button>
                {form.errors.sale_price && (
                    <FieldError message={form.errors.sale_price} />
                )}
            </div>
        </form>
    );
}

function PurchaseOrderReview({ order }: { order: PurchaseOrder }) {
    const form = useForm({
        status: 'approved' as PurchaseOrder['status'],
        admin_note: order.admin_note ?? '',
    });

    function updateStatus(status: PurchaseOrder['status']) {
        form.transform((data) => ({ ...data, status }));
        form.patch(updatePurchase.url(order.id), { preserveScroll: true });
    }

    return (
        <article className="py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="font-semibold text-slate-800">
                        {order.listing.name} × {order.quantity}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                        {order.user.name} · {order.user.email}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                        Requested {formatDate(order.created_at)} ·{' '}
                        {formatCurrency(order.total_price)}
                    </p>
                </div>
                <OrderStatusBadge status={order.status} />
            </div>
            <label className="mt-3 block text-sm font-semibold text-slate-700">
                Note for client
                <textarea
                    rows={2}
                    maxLength={1000}
                    value={form.data.admin_note}
                    onChange={(event) =>
                        form.setData('admin_note', event.currentTarget.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"
                />
            </label>
            {form.errors.status && <FieldError message={form.errors.status} />}
            <div className="mt-3 flex flex-wrap gap-2">
                {order.status === 'pending' && (
                    <>
                        <button
                            type="button"
                            onClick={() => updateStatus('approved')}
                            className="rounded-lg bg-sea px-3.5 py-2 text-sm font-semibold text-white hover:bg-sea-dark"
                        >
                            Approve and reserve stock
                        </button>
                        <button
                            type="button"
                            onClick={() => updateStatus('rejected')}
                            className="rounded-lg border border-rose-300 px-3.5 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50"
                        >
                            Reject
                        </button>
                    </>
                )}
                {order.status === 'approved' && (
                    <button
                        type="button"
                        onClick={() => updateStatus('completed')}
                        className="rounded-lg bg-sea px-3.5 py-2 text-sm font-semibold text-white hover:bg-sea-dark"
                    >
                        Mark handed over
                    </button>
                )}
            </div>
        </article>
    );
}

function RentalOrderReview({ rental }: { rental: RentalOrder }) {
    const form = useForm({
        status: 'approved' as RentalOrder['status'],
        admin_note: rental.admin_note ?? '',
    });

    function updateStatus(status: RentalOrder['status']) {
        form.transform((data) => ({ ...data, status }));
        form.patch(updateRental.url(rental.id), { preserveScroll: true });
    }

    return (
        <article className="py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="font-semibold text-slate-800">
                        {rental.listing.name} × {rental.quantity}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                        {rental.user.name} · {rental.user.email}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                        {formatDate(rental.start_date)} –{' '}
                        {formatDate(rental.return_date)} ·{' '}
                        {formatCurrency(rental.total_price)}
                    </p>
                    {rental.status === 'active' &&
                        rental.location_sharing_enabled && (
                            <p className="mt-1 text-xs text-sea-dark">
                                Sharing enabled
                                {rental.location
                                    ? ` · last update ${formatDateTime(rental.location.recorded_at)}`
                                    : ' · waiting for the client’s first location'}
                            </p>
                        )}
                </div>
                <OrderStatusBadge status={rental.status} />
            </div>
            <label className="mt-3 block text-sm font-semibold text-slate-700">
                Note for client
                <textarea
                    rows={2}
                    maxLength={1000}
                    value={form.data.admin_note}
                    onChange={(event) =>
                        form.setData('admin_note', event.currentTarget.value)
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"
                />
            </label>
            {form.errors.status && <FieldError message={form.errors.status} />}
            <div className="mt-3 flex flex-wrap gap-2">
                {rental.status === 'pending' && (
                    <>
                        <button
                            type="button"
                            onClick={() => updateStatus('approved')}
                            className="rounded-lg bg-sea px-3.5 py-2 text-sm font-semibold text-white hover:bg-sea-dark"
                        >
                            Approve and reserve stock
                        </button>
                        <button
                            type="button"
                            onClick={() => updateStatus('rejected')}
                            className="rounded-lg border border-rose-300 px-3.5 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50"
                        >
                            Reject
                        </button>
                    </>
                )}
                {rental.status === 'approved' && (
                    <button
                        type="button"
                        onClick={() => updateStatus('active')}
                        className="rounded-lg bg-sea px-3.5 py-2 text-sm font-semibold text-white hover:bg-sea-dark"
                    >
                        Mark handed over
                    </button>
                )}
                {rental.status === 'active' && (
                    <button
                        type="button"
                        onClick={() => updateStatus('returned')}
                        className="rounded-lg bg-sea px-3.5 py-2 text-sm font-semibold text-white hover:bg-sea-dark"
                    >
                        Mark returned and clear location
                    </button>
                )}
            </div>
        </article>
    );
}

function OfficeSettingsForm({ office }: { office: Office }) {
    const form = useForm({
        office_name: office?.office_name ?? '',
        phone: office?.phone ?? '',
        email: office?.email ?? '',
        address: office?.address ?? '',
        latitude: office?.latitude ?? '',
        longitude: office?.longitude ?? '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put(updateOfficeSettings.url(), { preserveScroll: true });
    }

    return (
        <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextField
                id="office-name"
                label="Office name"
                required
                value={form.data.office_name}
                error={form.errors.office_name}
                onChange={(value) => form.setData('office_name', value)}
            />
            <TextField
                id="office-phone"
                label="Public phone"
                value={form.data.phone}
                error={form.errors.phone}
                onChange={(value) => form.setData('phone', value)}
            />
            <TextField
                id="office-email"
                label="Public email"
                type="email"
                value={form.data.email}
                error={form.errors.email}
                onChange={(value) => form.setData('email', value)}
            />
            <TextField
                id="office-address"
                label="Address"
                value={form.data.address}
                error={form.errors.address}
                onChange={(value) => form.setData('address', value)}
            />
            <TextField
                id="office-latitude"
                label="Latitude"
                type="number"
                value={form.data.latitude}
                error={form.errors.latitude}
                onChange={(value) => form.setData('latitude', value)}
            />
            <TextField
                id="office-longitude"
                label="Longitude"
                type="number"
                value={form.data.longitude}
                error={form.errors.longitude}
                onChange={(value) => form.setData('longitude', value)}
            />
            <div className="sm:col-span-2">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="rounded-lg bg-sea px-4 py-2.5 text-sm font-semibold text-white hover:bg-sea-dark disabled:opacity-60"
                >
                    {form.processing ? 'Saving…' : 'Save office details'}
                </button>
            </div>
        </form>
    );
}

function MoneyField({
    id,
    label,
    value,
    error,
    onChange,
}: {
    id: string;
    label: string;
    value: string;
    error?: string;
    onChange: (value: string) => void;
}) {
    return (
        <div>
            <label
                htmlFor={id}
                className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
                {label}
            </label>
            <input
                id={id}
                type="number"
                min="0"
                max="99999999.99"
                step="0.01"
                value={value}
                onChange={(event) => onChange(event.currentTarget.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
            />
            {error && <FieldError message={error} />}
        </div>
    );
}

function RatingField({
    value,
    error,
    onChange,
}: {
    value: string;
    error?: string;
    onChange: (value: string) => void;
}) {
    const rating = Number(value);

    return (
        <div>
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                Product rating
            </span>
            <div
                className="flex items-center gap-1"
                role="radiogroup"
                aria-label="Product rating"
            >
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        role="radio"
                        aria-checked={rating === star}
                        aria-label={`${star} star${star === 1 ? '' : 's'}`}
                        onClick={() => onChange(String(star))}
                        className={`text-2xl leading-none transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sea ${star <= rating ? 'text-amber-400' : 'text-slate-300'}`}
                    >
                        ★
                    </button>
                ))}
                <button
                    type="button"
                    onClick={() => onChange('0')}
                    className="ml-2 text-xs font-medium text-slate-500 underline underline-offset-2 hover:text-slate-700"
                >
                    Clear
                </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
                Set the public rating shown to clients.
            </p>
            {error && <FieldError message={error} />}
        </div>
    );
}

function TextField({
    id,
    label,
    value,
    error,
    onChange,
    type = 'text',
    required = false,
}: {
    id: string;
    label: string;
    value: string;
    error?: string;
    onChange: (value: string) => void;
    type?: string;
    required?: boolean;
}) {
    return (
        <div>
            <label
                htmlFor={id}
                className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
                {label}
            </label>
            <input
                id={id}
                type={type}
                required={required}
                value={value}
                onChange={(event) => onChange(event.currentTarget.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
            />
            {error && <FieldError message={error} />}
        </div>
    );
}

function FieldError({ message }: { message: string }) {
    return <p className="mt-1 text-xs text-rose-700">{message}</p>;
}

function OrderStatusBadge({
    status,
}: {
    status: PurchaseOrder['status'] | RentalOrder['status'];
}) {
    const styles: Record<string, string> = {
        pending: 'bg-amber-50 text-amber-800',
        approved: 'bg-emerald-50 text-emerald-800',
        rejected: 'bg-rose-50 text-rose-800',
        completed: 'bg-slate-100 text-slate-700',
        active: 'bg-sky-50 text-sky-800',
        returned: 'bg-slate-100 text-slate-700',
    };

    return (
        <span
            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status]}`}
        >
            {status}
        </span>
    );
}

function formatCurrency(value: string | number): string {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(Number(value));
}

function formatDateTime(value: string): string {
    return new Date(value).toLocaleString('en-PH', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
}

function RequestReview({ request }: { request: RequestRecord }) {
    const form = useForm({
        status: request.status,
        admin_note: request.admin_note ?? '',
    });

    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        form.patch(updateAssistanceRequest.url(request.id));
    }

    return (
        <article className="rounded-2xl border border-slate-200 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900 capitalize">
                            {request.type.replace('_', ' ')} assistance
                        </h3>
                        <StatusBadge status={request.status} />
                    </div>
                    <p className="mt-1.5 text-sm text-slate-500">
                        Submitted {formatDate(request.created_at)}
                    </p>
                </div>
                <div className="rounded-xl bg-[#f3f7f5] px-3.5 py-2.5 text-sm">
                    <p className="font-semibold text-slate-800">
                        {request.user.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                        {request.user.username}
                    </p>
                    <p className="mt-1 text-xs text-sea">
                        {request.user.fisherfolk_profile?.registration_number ??
                            'Profile unavailable'}
                    </p>
                </div>
            </div>
            <p className="mt-4 text-sm leading-6 whitespace-pre-wrap text-slate-600">
                {request.details}
            </p>
            {request.user.fisherfolk_profile && (
                <p className="mt-3 text-xs text-slate-500">
                    {request.user.fisherfolk_profile.phone} ·{' '}
                    {request.user.fisherfolk_profile.barangay},{' '}
                    {request.user.fisherfolk_profile.municipality}
                </p>
            )}
            <form
                onSubmit={submit}
                className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[1fr_1.5fr_auto] sm:items-end"
            >
                <div>
                    <label
                        htmlFor={`status-${request.id}`}
                        className="mb-1.5 block text-xs font-semibold text-slate-600"
                    >
                        Update status
                    </label>
                    <select
                        id={`status-${request.id}`}
                        value={form.data.status}
                        onChange={(event) => {
                            const nextStatus = event.currentTarget.value;
                            if (isAssistanceStatus(nextStatus)) {
                                form.setData('status', nextStatus);
                            }
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-sea"
                    >
                        {statuses.map((status) => (
                            <option key={status} value={status}>
                                {status.replace('_', ' ')}
                            </option>
                        ))}
                    </select>
                    {form.errors.status && (
                        <p className="mt-1 text-xs text-rose-600">
                            {form.errors.status}
                        </p>
                    )}
                </div>
                <div>
                    <label
                        htmlFor={`note-${request.id}`}
                        className="mb-1.5 block text-xs font-semibold text-slate-600"
                    >
                        Note for the client
                    </label>
                    <input
                        id={`note-${request.id}`}
                        maxLength={1000}
                        value={form.data.admin_note}
                        onChange={(event) =>
                            form.setData(
                                'admin_note',
                                event.currentTarget.value,
                            )
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-sea"
                        placeholder="Optional update or next steps"
                    />
                    {form.errors.admin_note && (
                        <p className="mt-1 text-xs text-rose-600">
                            {form.errors.admin_note}
                        </p>
                    )}
                </div>
                <button
                    type="submit"
                    disabled={form.processing}
                    className="rounded-lg bg-sea px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115e59] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {form.processing ? 'Saving…' : 'Save update'}
                </button>
            </form>
        </article>
    );
}

function StatCard({
    label,
    value,
    tone,
}: {
    label: string;
    value: number;
    tone: 'teal' | 'amber' | 'blue';
}) {
    const tones = {
        teal: 'bg-[#e6f2ed] text-[#0f766e]',
        amber: 'bg-amber-50 text-amber-700',
        blue: 'bg-sky-50 text-sky-700',
    };

    return (
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <span
                    className={`h-2.5 w-2.5 rounded-full ${tones[tone].split(' ')[0]}`}
                />
            </div>
            <p
                className={`mt-4 text-3xl font-semibold tracking-tight ${tones[tone].split(' ')[1]}`}
            >
                {value.toLocaleString()}
            </p>
        </article>
    );
}

function StatusBadge({ status }: { status: AssistanceStatus }) {
    const styles: Record<AssistanceStatus, string> = {
        pending: 'bg-amber-50 text-amber-700',
        under_review: 'bg-sky-50 text-sky-700',
        approved: 'bg-emerald-50 text-emerald-700',
        rejected: 'bg-rose-50 text-rose-700',
        completed: 'bg-slate-100 text-slate-600',
    };

    return (
        <span
            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status]}`}
        >
            {status.replace('_', ' ')}
        </span>
    );
}

function isAssistanceStatus(value: string): value is AssistanceStatus {
    return (
        value === 'pending' ||
        value === 'under_review' ||
        value === 'approved' ||
        value === 'rejected' ||
        value === 'completed'
    );
}

function formatDate(value: string): string {
    return new Date(value).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}
