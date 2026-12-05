import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { purchase as storePurchase } from '@/actions/App/Http/Controllers/MarketplaceController';
import { rent as storeRental } from '@/actions/App/Http/Controllers/MarketplaceController';
import LeafletMap, { type MapPoint } from '@/components/leaflet-map';
import PortalLayout from '@/components/portal-layout';
import RentalLocationShare from '@/components/rental-location-share';
import { store as storeAssistanceRequest } from '@/routes/assistance-requests';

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
};

type Office = {
    office_name: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    latitude: string | null;
    longitude: string | null;
} | null;

type Profile = {
    registration_number: string;
    phone: string;
    barangay: string;
    municipality: string;
    fishing_gear: string;
    vessel_name: string | null;
};

type AssistanceStatus =
    | 'pending'
    | 'under_review'
    | 'approved'
    | 'rejected'
    | 'completed';

type AssistanceRequest = {
    id: number;
    type: string;
    details: string;
    status: AssistanceStatus;
    admin_note: string | null;
    created_at: string;
};

type OrderStatus = 'pending' | 'approved' | 'rejected' | 'completed';

type PurchaseOrder = {
    id: number;
    quantity: number;
    total_price: string;
    status: OrderStatus;
    admin_note: string | null;
    created_at: string;
    listing: { id: number; name: string };
};

type RentalOrder = {
    id: number;
    quantity: number;
    start_date: string;
    return_date: string;
    daily_rate: string;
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
    listing: { id: number; name: string };
};

type DashboardProps = {
    auth: {
        user: {
            name: string;
            email: string;
            role: 'client';
        };
    };
    profile: Profile;
    requests: AssistanceRequest[];
    listings: Listing[];
    office: Office;
    purchaseOrders: PurchaseOrder[];
    rentalOrders: RentalOrder[];
    success: string | null;
};

const requestTypes = [
    { value: 'gear', label: 'Fishing gear' },
    { value: 'fuel', label: 'Fuel support' },
    { value: 'livelihood', label: 'Livelihood' },
    { value: 'emergency', label: 'Emergency assistance' },
    { value: 'other', label: 'Other' },
];

export default function Dashboard({
    auth,
    profile,
    requests,
    listings,
    office,
    purchaseOrders,
    rentalOrders,
    success,
}: DashboardProps) {
    const form = useForm({ type: 'gear', details: '' });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(storeAssistanceRequest.url(), {
            onSuccess: () => form.reset('details'),
        });
    }

    const activeRentals = rentalOrders.filter(
        (rental) => rental.status === 'active',
    );
    const locationPoints: MapPoint[] = [
        ...(office?.latitude && office.longitude
            ? [
                  {
                      label: office.office_name || 'Fisherfolk office',
                      latitude: office.latitude,
                      longitude: office.longitude,
                  },
              ]
            : []),
        ...activeRentals.flatMap((rental) =>
            rental.location_sharing_enabled && rental.location
                ? [
                      {
                          label: `Your boat: ${rental.listing.name}`,
                          latitude: rental.location.latitude,
                          longitude: rental.location.longitude,
                      },
                  ]
                : [],
        ),
    ];

    return (
        <PortalLayout title="My dashboard" user={auth.user} active="Dashboard">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-sm font-medium text-sea">
                        Fisherfolk client portal
                    </p>
                    <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
                        Welcome, {auth.user.name.split(' ')[0]}
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Your registration and support requests, all in one
                        place.
                    </p>
                </div>
                <a
                    href="#assistance"
                    className="inline-flex w-fit items-center gap-2 rounded-xl bg-sea px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115e59]"
                >
                    <span aria-hidden="true">+</span>
                    Request assistance
                </a>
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
                <InfoCard
                    label="Registration ID"
                    value={profile.registration_number}
                    note="Your fisherfolk reference"
                />
                <InfoCard
                    label="Requests submitted"
                    value={String(requests.length)}
                    note="Assistance applications"
                />
                <InfoCard
                    label="Profile status"
                    value="Registered"
                    note="Your client profile is active"
                />
            </section>

            <section className="mt-7 grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
                <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Your fisherfolk profile
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Information provided during registration
                            </p>
                        </div>
                        <span className="rounded-full bg-[#e6f2ed] px-3 py-1 text-xs font-semibold text-sea">
                            Active
                        </span>
                    </div>
                    <dl className="mt-6 divide-y divide-slate-100">
                        <ProfileRow label="Mobile" value={profile.phone} />
                        <ProfileRow
                            label="Location"
                            value={`${profile.barangay}, ${profile.municipality}`}
                        />
                        <ProfileRow
                            label="Fishing gear"
                            value={profile.fishing_gear}
                        />
                        {profile.vessel_name && (
                            <ProfileRow
                                label="Boat / vessel"
                                value={profile.vessel_name}
                            />
                        )}
                    </dl>
                </article>

                <article
                    id="assistance"
                    className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"
                >
                    <div>
                        <h2 className="font-semibold text-slate-900">
                            Request assistance
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Describe the support you need. Your local team will
                            review your request.
                        </p>
                    </div>
                    <form onSubmit={submit} className="mt-5 space-y-4">
                        <div>
                            <label
                                htmlFor="type"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Type of assistance
                            </label>
                            <select
                                id="type"
                                value={form.data.type}
                                onChange={(event) =>
                                    form.setData(
                                        'type',
                                        event.currentTarget.value,
                                    )
                                }
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-sea focus:ring-4 focus:ring-teal-900/5"
                            >
                                {requestTypes.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                            {form.errors.type && (
                                <p className="mt-1.5 text-sm text-rose-600">
                                    {form.errors.type}
                                </p>
                            )}
                        </div>
                        <div>
                            <label
                                htmlFor="details"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Tell us what you need
                            </label>
                            <textarea
                                id="details"
                                rows={4}
                                required
                                minLength={20}
                                maxLength={2000}
                                value={form.data.details}
                                onChange={(event) =>
                                    form.setData(
                                        'details',
                                        event.currentTarget.value,
                                    )
                                }
                                className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 transition outline-none placeholder:text-slate-400 focus:border-sea focus:ring-4 focus:ring-teal-900/5"
                                placeholder="Include any details that will help the team understand your request (20–2,000 characters)."
                            />
                            <div className="mt-1 flex justify-between gap-3">
                                {form.errors.details ? (
                                    <p className="text-sm text-rose-600">
                                        {form.errors.details}
                                    </p>
                                ) : (
                                    <span className="text-xs text-slate-400">
                                        Please provide at least 20 characters.
                                    </span>
                                )}
                                <span className="text-xs text-slate-400">
                                    {form.data.details.length}/2000
                                </span>
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-xl bg-sea px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#115e59] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {form.processing ? 'Submitting…' : 'Submit request'}
                        </button>
                    </form>
                </article>
            </section>

            <section className="mt-7 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="font-semibold text-slate-900">
                            Your assistance requests
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Track the latest status and review notes.
                        </p>
                    </div>
                    <span className="text-xs text-slate-400">
                        {requests.length} total
                    </span>
                </div>
                {requests.length === 0 ? (
                    <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center">
                        <p className="text-sm font-semibold text-slate-700">
                            No requests yet
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            When you submit a request, you can follow it here.
                        </p>
                    </div>
                ) : (
                    <div className="mt-5 space-y-3">
                        {requests.map((request) => (
                            <article
                                key={request.id}
                                className="rounded-xl border border-slate-100 p-4"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="font-semibold text-slate-800 capitalize">
                                            {request.type.replace('_', ' ')}{' '}
                                            assistance
                                        </p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            Submitted{' '}
                                            {formatDate(request.created_at)}
                                        </p>
                                    </div>
                                    <StatusBadge status={request.status} />
                                </div>
                                <p className="mt-3 text-sm leading-6 text-slate-600">
                                    {request.details}
                                </p>
                                {request.admin_note && (
                                    <div className="mt-3 rounded-lg bg-[#f2f7f4] px-3.5 py-3 text-sm leading-6 text-[#37675e]">
                                        <span className="font-semibold">
                                            Review note:
                                        </span>{' '}
                                        {request.admin_note}
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </section>

            <section
                id="contact"
                className="mt-7 scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"
            >
                <h2 className="text-lg font-semibold text-slate-900">
                    Contact the fisheries office
                </h2>
                <div className="mt-4 grid gap-5 text-sm sm:grid-cols-2">
                    <dl className="divide-y divide-slate-100">
                        <ProfileRow
                            label="Office"
                            value={
                                office?.office_name ||
                                'Contact details not added yet'
                            }
                        />
                        <ProfileRow
                            label="Phone"
                            value={office?.phone || 'Not provided'}
                        />
                        <ProfileRow
                            label="Email"
                            value={office?.email || 'Not provided'}
                        />
                        <ProfileRow
                            label="Address"
                            value={office?.address || 'Not provided'}
                        />
                    </dl>
                    <div className="flex items-start">
                        {office?.email ? (
                            <a
                                href={`mailto:${office.email}`}
                                className="rounded-lg bg-sea px-4 py-2.5 text-sm font-semibold text-white hover:bg-sea-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sea"
                            >
                                Email the office
                            </a>
                        ) : (
                            <p className="text-slate-600">
                                The administrator has not added contact details
                                yet.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            <section
                id="location"
                className="mt-7 scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"
            >
                <h2 className="text-lg font-semibold text-slate-900">
                    Office and rental locations
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                    The map shows the office location and, only while sharing is
                    enabled, your current position for an active rental.
                </p>
                <div className="mt-4">
                    <LeafletMap
                        points={locationPoints}
                        label="Office and active rental map"
                    />
                </div>
                {activeRentals.length > 0 && (
                    <div className="mt-5 divide-y divide-slate-100">
                        {activeRentals.map((rental) => (
                            <div key={rental.id} className="py-4 first:pt-0">
                                <p className="font-semibold text-slate-800">
                                    {rental.listing.name}
                                </p>
                                {rental.location_sharing_enabled &&
                                    rental.location && (
                                        <p className="mt-1 text-xs text-slate-500">
                                            Last location update:{' '}
                                            {formatDateTime(
                                                rental.location.recorded_at,
                                            )}
                                        </p>
                                    )}
                                <RentalLocationShare
                                    rentalOrderId={rental.id}
                                    sharingEnabled={
                                        rental.location_sharing_enabled
                                    }
                                />
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section
                id="services"
                className="mt-8 scroll-mt-24 overflow-hidden rounded-3xl border border-[#cfe2dc] bg-[#f8fbfa] shadow-sm"
            >
                <div className="border-b border-[#dcebe5] px-5 py-5 sm:px-7 sm:py-6">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                        <div>
                            <h2 className="text-xl font-semibold tracking-tight text-slate-950">
                                Office services
                            </h2>
                            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
                                Need help beyond equipment? Explore what the
                                fisheries office can arrange for you.
                            </p>
                        </div>
                        <span className="w-fit rounded-full bg-[#dcefe7] px-3 py-1.5 text-xs font-bold tracking-wide text-sea-dark uppercase">
                            Support & services
                        </span>
                    </div>
                </div>
                <div className="px-5 sm:px-7">
                    <ListingList
                        listings={listings.filter(
                            (listing) => listing.kind === 'service',
                        )}
                        emptyMessage="No services are listed yet."
                        officeEmail={office?.email ?? null}
                    />
                </div>
            </section>

            <section
                id="inventory"
                className="mt-8 scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7"
            >
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="text-xl font-semibold tracking-tight text-slate-950">
                            Equipment marketplace
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
                            Buy what you need or request a rental. The office
                            confirms availability and handles payment directly.
                        </p>
                    </div>
                    <span className="w-fit rounded-full bg-[#fff4d8] px-3 py-1.5 text-xs font-bold tracking-wide text-amber-800 uppercase">
                        Buy or rent
                    </span>
                </div>
                <div className="mt-6 grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
                    {listings.filter((listing) => listing.kind === 'product')
                        .length === 0 ? (
                        <p className="py-6 text-sm text-slate-600">
                            No products are listed yet.
                        </p>
                    ) : (
                        listings
                            .filter((listing) => listing.kind === 'product')
                            .map((listing) => (
                                <ProductListing
                                    key={listing.id}
                                    listing={listing}
                                />
                            ))
                    )}
                </div>
            </section>

            <section
                id="my-orders"
                className="mt-7 scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"
            >
                <h2 className="text-lg font-semibold text-slate-900">
                    My purchase and rental requests
                </h2>
                <div className="mt-4 grid gap-8 xl:grid-cols-2">
                    <div>
                        <h3 className="font-semibold text-slate-800">
                            Purchases
                        </h3>
                        {purchaseOrders.length === 0 ? (
                            <p className="mt-2 text-sm text-slate-600">
                                No purchase requests yet.
                            </p>
                        ) : (
                            <ul className="mt-3 divide-y divide-slate-100">
                                {purchaseOrders.map((order) => (
                                    <li key={order.id} className="py-3">
                                        <div className="flex flex-wrap justify-between gap-2">
                                            <p className="font-medium text-slate-800">
                                                {order.listing.name} ×{' '}
                                                {order.quantity}
                                            </p>
                                            <OrderStatusBadge
                                                status={order.status}
                                            />
                                        </div>
                                        <p className="mt-1 text-sm text-slate-600">
                                            {formatCurrency(order.total_price)}
                                            {' · '}
                                            {formatDate(order.created_at)}
                                        </p>
                                        {order.admin_note && (
                                            <p className="mt-1 text-sm text-sea-dark">
                                                Office note: {order.admin_note}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <div>
                        <h3 className="font-semibold text-slate-800">
                            Rentals
                        </h3>
                        {rentalOrders.length === 0 ? (
                            <p className="mt-2 text-sm text-slate-600">
                                No rental requests yet.
                            </p>
                        ) : (
                            <ul className="mt-3 divide-y divide-slate-100">
                                {rentalOrders.map((rental) => (
                                    <li key={rental.id} className="py-3">
                                        <div className="flex flex-wrap justify-between gap-2">
                                            <p className="font-medium text-slate-800">
                                                {rental.listing.name} ×{' '}
                                                {rental.quantity}
                                            </p>
                                            <OrderStatusBadge
                                                status={rental.status}
                                            />
                                        </div>
                                        <p className="mt-1 text-sm text-slate-600">
                                            {formatDate(rental.start_date)} –{' '}
                                            {formatDate(rental.return_date)}
                                            {' · '}
                                            {formatCurrency(rental.total_price)}
                                        </p>
                                        {rental.admin_note && (
                                            <p className="mt-1 text-sm text-sea-dark">
                                                Office note: {rental.admin_note}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </section>
        </PortalLayout>
    );
}

function RatingStars({ rating }: { rating: number }) {
    if (rating === 0) {
        return <p className="mt-1 text-xs text-slate-500">Not rated yet</p>;
    }

    return (
        <p
            className="mt-1 text-sm text-amber-500"
            aria-label={`${rating} out of 5 stars`}
        >
            {'★'.repeat(rating)}
            <span className="ml-2 text-xs font-medium text-slate-500">
                {rating}/5 rating
            </span>
        </p>
    );
}

function ListingList({
    listings,
    emptyMessage,
    officeEmail,
}: {
    listings: Listing[];
    emptyMessage: string;
    officeEmail: string | null;
}) {
    if (listings.length === 0) {
        return <p className="mt-4 text-sm text-slate-600">{emptyMessage}</p>;
    }

    return (
        <ul className="divide-y divide-[#dcebe5]">
            {listings.map((listing) => (
                <li
                    key={listing.id}
                    className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
                >
                    {listing.image_path && (
                        <img
                            src={`/storage/${listing.image_path}`}
                            alt=""
                            className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                        />
                    )}
                    <div>
                        <h3 className="font-semibold text-slate-800">
                            {listing.name}
                        </h3>
                        <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
                            {listing.description}
                        </p>
                    </div>
                    {officeEmail && (
                        <a
                            href={`mailto:${officeEmail}?subject=${encodeURIComponent(`Service inquiry: ${listing.name}`)}`}
                            className="w-fit shrink-0 rounded-xl border border-sea px-3.5 py-2 text-sm font-semibold text-sea transition hover:bg-[#e6f2ed] focus-visible:ring-2 focus-visible:ring-[#f3bc57] focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            Ask about service
                        </a>
                    )}
                </li>
            ))}
        </ul>
    );
}

function ProductListing({ listing }: { listing: Listing }) {
    return (
        <article className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#b8d5cb] hover:shadow-lg">
            <div className="relative bg-[#eef6f2]">
                {listing.image_path && (
                    <img
                        src={`/storage/${listing.image_path}`}
                        alt={listing.name}
                        className="h-60 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    />
                )}
                {!listing.image_path && (
                    <div className="flex h-60 items-center justify-center px-6 text-center text-sm font-medium text-sea-dark">
                        Product image coming soon
                    </div>
                )}
                <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-sea-dark shadow-sm">
                    {listing.stock > 0 ? 'Available' : 'Out of stock'}
                </span>
            </div>
            <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h3 className="text-lg font-semibold tracking-tight text-slate-950">
                            {listing.name}
                        </h3>
                        <RatingStars rating={listing.rating} />
                    </div>
                    <p className="shrink-0 text-xs text-slate-500">
                        {listing.stock} left
                    </p>
                </div>
                <p className="mt-3 min-h-12 text-sm leading-6 text-slate-600">
                    {listing.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                    {listing.sale_price !== null && (
                        <span className="rounded-lg bg-[#e6f2ed] px-2.5 py-1.5 text-sm font-semibold text-sea-dark">
                            Buy {formatCurrency(listing.sale_price)}
                        </span>
                    )}
                    {listing.daily_rate !== null && (
                        <span className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-sm font-semibold text-amber-800">
                            Rent {formatCurrency(listing.daily_rate)}/day
                        </span>
                    )}
                </div>
                {listing.stock > 0 && (
                    <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4">
                        {listing.sale_price !== null && (
                            <PurchaseRequestForm listing={listing} />
                        )}
                        {listing.daily_rate !== null && (
                            <RentalRequestForm listing={listing} />
                        )}
                    </div>
                )}
            </div>
        </article>
    );
}

function PurchaseRequestForm({ listing }: { listing: Listing }) {
    const form = useForm({
        marketplace_listing_id: listing.id,
        quantity: '1',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(storePurchase.url(), {
            preserveScroll: true,
            onSuccess: () => form.reset('quantity'),
        });
    }

    return (
        <form
            onSubmit={submit}
            className="flex flex-wrap items-end gap-3 rounded-xl bg-slate-50 p-3"
        >
            <div className="min-w-24">
                <label
                    htmlFor={`purchase-quantity-${listing.id}`}
                    className="mb-1 block text-xs font-semibold text-slate-600"
                >
                    Buy quantity
                </label>
                <input
                    id={`purchase-quantity-${listing.id}`}
                    type="number"
                    min="1"
                    max={listing.stock}
                    required
                    value={form.data.quantity}
                    onChange={(event) =>
                        form.setData('quantity', event.currentTarget.value)
                    }
                    className="w-24 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
            </div>
            <button
                type="submit"
                disabled={form.processing}
                className="rounded-lg bg-sea px-4 py-2 text-sm font-semibold text-white hover:bg-sea-dark disabled:opacity-60"
            >
                {form.processing ? 'Sending…' : 'Request purchase'}
            </button>
            {form.errors.quantity && (
                <p className="w-full text-xs text-rose-700">
                    {form.errors.quantity}
                </p>
            )}
        </form>
    );
}

function RentalRequestForm({ listing }: { listing: Listing }) {
    const today = new Date().toISOString().slice(0, 10);
    const form = useForm({
        marketplace_listing_id: listing.id,
        quantity: '1',
        start_date: '',
        return_date: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(storeRental.url(), { preserveScroll: true });
    }

    return (
        <form
            onSubmit={submit}
            className="grid gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2"
        >
            <div>
                <label
                    htmlFor={`rental-quantity-${listing.id}`}
                    className="mb-1 block text-xs font-semibold text-slate-600"
                >
                    Rent quantity
                </label>
                <input
                    id={`rental-quantity-${listing.id}`}
                    type="number"
                    min="1"
                    max={listing.stock}
                    required
                    value={form.data.quantity}
                    onChange={(event) =>
                        form.setData('quantity', event.currentTarget.value)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
            </div>
            <div>
                <label
                    htmlFor={`rental-start-${listing.id}`}
                    className="mb-1 block text-xs font-semibold text-slate-600"
                >
                    Start date
                </label>
                <input
                    id={`rental-start-${listing.id}`}
                    type="date"
                    min={today}
                    required
                    value={form.data.start_date}
                    onChange={(event) =>
                        form.setData('start_date', event.currentTarget.value)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
            </div>
            <div>
                <label
                    htmlFor={`rental-return-${listing.id}`}
                    className="mb-1 block text-xs font-semibold text-slate-600"
                >
                    Return date
                </label>
                <input
                    id={`rental-return-${listing.id}`}
                    type="date"
                    min={form.data.start_date || today}
                    required
                    value={form.data.return_date}
                    onChange={(event) =>
                        form.setData('return_date', event.currentTarget.value)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
            </div>
            <button
                type="submit"
                disabled={form.processing}
                className="self-end rounded-lg bg-sea px-4 py-2 text-sm font-semibold text-white hover:bg-sea-dark disabled:opacity-60"
            >
                {form.processing ? 'Sending…' : 'Request rental'}
            </button>
            {(form.errors.quantity ||
                form.errors.start_date ||
                form.errors.return_date) && (
                <p className="text-xs text-rose-700 sm:col-span-2">
                    {form.errors.quantity ||
                        form.errors.start_date ||
                        form.errors.return_date}
                </p>
            )}
        </form>
    );
}

function OrderStatusBadge({
    status,
}: {
    status: OrderStatus | RentalOrder['status'];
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

function InfoCard({
    label,
    value,
    note,
}: {
    label: string;
    value: string;
    note: string;
}) {
    return (
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <p className="mt-3 truncate text-2xl font-semibold tracking-tight text-slate-950">
                {value}
            </p>
            <p className="mt-1 text-xs text-slate-400">{note}</p>
        </article>
    );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between gap-4 py-3 text-sm">
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-right font-medium text-slate-800">{value}</dd>
        </div>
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

function formatDate(value: string): string {
    return new Date(value).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}
