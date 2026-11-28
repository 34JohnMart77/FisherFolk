import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import {
    store as storeRentalLocation,
    toggleSharing as toggleRentalLocationSharing,
} from '@/actions/App/Http/Controllers/RentalLocationController';

type RentalLocationShareProps = {
    rentalOrderId: number;
    sharingEnabled: boolean;
};

export default function RentalLocationShare({
    rentalOrderId,
    sharingEnabled,
}: RentalLocationShareProps) {
    const watchId = useRef<number | null>(null);
    const lastSentAt = useRef(0);
    const [sharing, setSharing] = useState(sharingEnabled);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function stopWatching(): void {
        if (watchId.current !== null && navigator.geolocation) {
            navigator.geolocation.clearWatch(watchId.current);
            watchId.current = null;
        }
    }

    useEffect(() => {
        if (!sharing || !navigator.geolocation) {
            return;
        }

        watchId.current = navigator.geolocation.watchPosition(
            (position) => {
                const now = Date.now();

                if (now - lastSentAt.current < 15_000) {
                    return;
                }

                lastSentAt.current = now;
                setError(null);
                router.post(
                    storeRentalLocation.url(rentalOrderId),
                    {
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                    },
                    {
                        preserveScroll: true,
                        preserveState: true,
                        showProgress: false,
                        onError: () => {
                            setError(
                                'Location could not be shared. Try stopping and starting again.',
                            );
                        },
                    },
                );
            },
            (locationError) => {
                setError(
                    locationError.code === locationError.PERMISSION_DENIED
                        ? 'Location permission was denied. Allow location access in your browser to share your position.'
                        : 'Your phone could not determine a location. Check location services and try again.',
                );
            },
            {
                enableHighAccuracy: true,
                maximumAge: 10_000,
                timeout: 20_000,
            },
        );

        return stopWatching;
    }, [rentalOrderId, sharing]);

    useEffect(() => {
        if (!sharingEnabled) {
            setSharing(false);
        }
    }, [sharingEnabled]);

    function enableSharing(): void {
        if (!navigator.geolocation) {
            setError('This browser does not support location sharing.');

            return;
        }

        setError(null);
        setUpdating(true);
        router.put(
            toggleRentalLocationSharing.url(rentalOrderId),
            { enabled: true },
            {
                preserveScroll: true,
                onSuccess: () => setSharing(true),
                onError: () => {
                    setError(
                        'Location sharing could not be enabled. Please try again.',
                    );
                },
                onFinish: () => setUpdating(false),
            },
        );
    }

    function disableSharing(): void {
        stopWatching();
        setSharing(false);
        setError(null);
        setUpdating(true);
        router.put(
            toggleRentalLocationSharing.url(rentalOrderId),
            { enabled: false },
            {
                preserveScroll: true,
                onError: () => {
                    setSharing(true);
                    setError(
                        'Location sharing could not be stopped. Please retry.',
                    );
                },
                onFinish: () => setUpdating(false),
            },
        );
    }

    return (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm leading-6 text-slate-700">
                Sharing is optional. While enabled, this page sends the latest
                phone location to the client and admin portals only. Keep this
                page open; background tracking is not supported. The latest
                location is cleared when you stop sharing or the rental is
                returned. Location access requires HTTPS or local testing.
            </p>
            <button
                type="button"
                onClick={sharing ? disableSharing : enableSharing}
                disabled={updating}
                className="mt-3 rounded-lg bg-sea px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sea-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sea"
            >
                {updating
                    ? 'Updating…'
                    : sharing
                      ? 'Stop sharing and clear location'
                      : 'Share my phone location'}
            </button>
            {error && (
                <p role="alert" className="mt-2 text-sm text-rose-700">
                    {error}
                </p>
            )}
        </div>
    );
}
