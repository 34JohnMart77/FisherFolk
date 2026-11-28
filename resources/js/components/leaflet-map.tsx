import { useEffect, useRef, useState } from 'react';
import type * as Leaflet from 'leaflet';

export type MapPoint = {
    label: string;
    latitude: number | string | null;
    longitude: number | string | null;
};

type LeafletMapProps = {
    points: MapPoint[];
    label: string;
};

export default function LeafletMap({ points, label }: LeafletMapProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<Leaflet.Map | null>(null);
    const markerLayerRef = useRef<Leaflet.FeatureGroup | null>(null);
    const [mapError, setMapError] = useState<string | null>(null);
    const validPoints = points.filter(
        (point) =>
            point.latitude !== null &&
            point.longitude !== null &&
            Number.isFinite(Number(point.latitude)) &&
            Number.isFinite(Number(point.longitude)),
    );

    useEffect(() => {
        let cancelled = false;

        async function renderMap(): Promise<void> {
            if (!containerRef.current || validPoints.length === 0) {
                mapRef.current?.remove();
                mapRef.current = null;
                markerLayerRef.current = null;

                return;
            }

            const leaflet = await import('leaflet');

            if (cancelled || !containerRef.current) {
                return;
            }

            const L = leaflet.default;

            if (!mapRef.current) {
                mapRef.current = L.map(containerRef.current, {
                    scrollWheelZoom: false,
                });
                L.tileLayer(
                    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
                    {
                        maxZoom: 19,
                        attribution:
                            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                    },
                ).addTo(mapRef.current);
                markerLayerRef.current = L.featureGroup().addTo(mapRef.current);
            }

            const map = mapRef.current;
            const markerLayer = markerLayerRef.current;

            if (!map || !markerLayer) {
                return;
            }

            markerLayer.clearLayers();

            for (const point of validPoints) {
                const latitude = Number(point.latitude);
                const longitude = Number(point.longitude);
                const popup = document.createElement('span');

                popup.textContent = point.label;

                L.circleMarker([latitude, longitude], {
                    radius: 8,
                    color: '#104f4c',
                    weight: 2,
                    fillColor: '#f0b858',
                    fillOpacity: 0.95,
                })
                    .bindPopup(popup)
                    .addTo(markerLayer);
            }

            if (validPoints.length > 1) {
                map.fitBounds(markerLayer.getBounds(), { padding: [24, 24] });
            } else {
                const point = validPoints[0];
                map.setView(
                    [Number(point.latitude), Number(point.longitude)],
                    14,
                );
            }

            window.setTimeout(() => map.invalidateSize(), 0);
            setMapError(null);
        }

        void renderMap().catch(() => {
            setMapError(
                'The map could not be loaded. Check your connection and try again.',
            );
        });

        return () => {
            cancelled = true;
        };
    }, [validPoints]);

    useEffect(
        () => () => {
            mapRef.current?.remove();
            mapRef.current = null;
            markerLayerRef.current = null;
        },
        [],
    );

    return (
        <div>
            {validPoints.length > 0 ? (
                <div
                    ref={containerRef}
                    className="h-80 w-full rounded-xl border border-slate-200"
                    role="region"
                    aria-label={label}
                />
            ) : (
                <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">
                    Map coordinates are not available yet.
                </p>
            )}
            {mapError && (
                <p role="alert" className="mt-2 text-sm text-rose-700">
                    {mapError}
                </p>
            )}
            <p className="mt-2 text-xs text-slate-500">
                Map tiles by OpenStreetMap contributors. Map requests may reveal
                the viewed area to the tile provider.
            </p>
        </div>
    );
}
