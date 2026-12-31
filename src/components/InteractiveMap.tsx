import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { LocateFixed, Loader2, Navigation } from 'lucide-react';
import type { HeritageCategory, HeritageSite } from '../types/heritage';
import { distanceKm } from '../lib/storage';
import { SafeImage } from './SafeImage';
import { useToast } from './Toast';

interface InteractiveMapProps {
  sites: HeritageSite[];
  focusedSite: HeritageSite | null;
  onFocusHandled: () => void;
}

const PROVINCE_FILTERS = ['All Provinces', 'Bagmati Province', 'Lumbini Province', 'Gandaki Province'];

const CATEGORY_COLORS: Record<HeritageCategory, string> = {
  temple: '#9E2A2B',
  stupa: '#1E3A8A',
  palace: '#14532D',
  festival: '#8A5A2B',
  pilgrimage: '#6B21A8',
};

const CATEGORY_LABELS: Record<HeritageCategory, string> = {
  temple: 'Hindu Temple',
  stupa: 'Buddhist Stupa',
  palace: 'Royal Palace',
  festival: 'Living Festival',
  pilgrimage: 'Pilgrimage',
};

export function InteractiveMap({ sites, focusedSite, onFocusHandled }: InteractiveMapProps) {
  const { notify } = useToast();
  const mapElRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);

  const [province, setProvince] = useState('All Provinces');
  const [categoryFilter, setCategoryFilter] = useState<'all' | HeritageCategory>('all');
  const [activeSite, setActiveSite] = useState<HeritageSite>(sites[0]);
  const [locating, setLocating] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  const filteredSites = useMemo(() => {
    return sites.filter((site) => {
      const okProv = province === 'All Provinces' || site.province === province;
      const okCat = categoryFilter === 'all' || site.category === categoryFilter;
      return okProv && okCat;
    });
  }, [sites, province, categoryFilter]);

  const nearestDist = useMemo(() => {
    if (!userCoords) return null;
    return distanceKm(userCoords, activeSite.coordinates);
  }, [userCoords, activeSite]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, {
      center: [27.705, 85.1],
      zoom: 8,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    // Ensure proper layout after render
    const timer = window.setTimeout(() => map.invalidateSize(), 200);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Sync markers with filters
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    filteredSites.forEach((site) => {
      const color = CATEGORY_COLORS[site.category];
      const isSelected = activeSite.id === site.id;

      const icon = L.divIcon({
        className: 'ncv-custom-pin',
        html: `<div class="ncv-marker" style="background:${color}; transform:${isSelected ? 'scale(1.22)' : 'scale(1)'};" title="${site.name}">
          <span style="width:7px;height:7px;border-radius:9999px;background:#FAF8F4;"></span>
        </div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([site.coordinates.lat, site.coordinates.lng], { icon });
      marker.on('click', () => {
        setActiveSite(site);
        map.flyTo([site.coordinates.lat, site.coordinates.lng], Math.max(map.getZoom(), 11), {
          duration: 0.7,
        });
      });

      marker.bindTooltip(site.name, {
        direction: 'top',
        offset: [0, -14],
      });

      marker.addTo(layer);
    });
  }, [filteredSites, activeSite.id]);

  // Handle external focus request from Heritage catalog
  useEffect(() => {
    if (!focusedSite || !mapRef.current) return;
    setProvince('All Provinces');
    setCategoryFilter('all');
    setActiveSite(focusedSite);
    mapRef.current.flyTo([focusedSite.coordinates.lat, focusedSite.coordinates.lng], 13, {
      duration: 0.9,
    });
    onFocusHandled();
  }, [focusedSite, onFocusHandled]);

  const handleSelectSite = (site: HeritageSite) => {
    setActiveSite(site);
    mapRef.current?.flyTo([site.coordinates.lat, site.coordinates.lng], 13, {
      duration: 0.8,
    });
  };

  const handleFindNearest = () => {
    if (!navigator.geolocation) {
      notify('Geolocation is not supported in this browser.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const current = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(current);
        setLocating(false);

        const sorted = [...sites].sort(
          (a, b) => distanceKm(current, a.coordinates) - distanceKm(current, b.coordinates)
        );
        const nearest = sorted[0];
        if (nearest && mapRef.current) {
          setProvince('All Provinces');
          setCategoryFilter('all');
          setActiveSite(nearest);

          if (userMarkerRef.current) {
            userMarkerRef.current.remove();
          }
          userMarkerRef.current = L.circleMarker([current.lat, current.lng], {
            radius: 7,
            fillColor: '#1C1917',
            fillOpacity: 1,
            color: '#FAF8F4',
            weight: 2,
          })
            .addTo(mapRef.current)
            .bindTooltip('Your location', { direction: 'top' });

          mapRef.current.flyTo([nearest.coordinates.lat, nearest.coordinates.lng], 11, {
            duration: 0.9,
          });
          const km = Math.round(distanceKm(current, nearest.coordinates));
          notify(`Nearest site: ${nearest.name} (${km.toLocaleString()} km away).`, 'success');
        }
      },
      () => {
        setLocating(false);
        notify('Location access was denied. You can still browse all mapped sites below.', 'info');
      },
      { timeout: 10000 }
    );
  };

  const handleResetView = () => {
    setProvince('All Provinces');
    setCategoryFilter('all');
    mapRef.current?.flyTo([27.705, 85.1], 8, { duration: 0.7 });
  };

  return (
    <section id="map" className="py-16 sm:py-24 bg-[#F2EDE4]/55 border-b border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#8A5A2B] mb-2">
              Spatial Index
            </p>
            <h2
              className="font-serif text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.12] text-[#1C1917]"
              style={{ textWrap: 'balance' }}
            >
              Interactive Cultural Map
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#57534E]">
              Navigate verified monument coordinates across Kathmandu Valley, Lumbini, and the Mustang corridor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleFindNearest}
              disabled={locating}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#FAF8F4] bg-[#1C1917] hover:bg-[#9E2A2B] disabled:opacity-60 rounded transition-colors cursor-pointer whitespace-nowrap"
            >
              {locating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              Find Sites Near Me
            </button>
            <button
              type="button"
              onClick={handleResetView}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#57534E] border border-[#D6CEBE] bg-[#FAF8F4] hover:text-[#1C1917] rounded transition-colors cursor-pointer whitespace-nowrap"
            >
              <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
              Reset View
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            {PROVINCE_FILTERS.map((prov) => {
              const active = province === prov;
              return (
                <button
                  key={prov}
                  type="button"
                  onClick={() => setProvince(prov)}
                  className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1C1917] text-[#FAF8F4] border-[#1C1917]'
                      : 'bg-[#FAF8F4] text-[#57534E] border-[#D6CEBE] hover:text-[#1C1917]'
                  }`}
                >
                  {prov}
                </button>
              );
            })}
          </div>

          <select
            aria-label="Filter map by heritage type"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | HeritageCategory)}
            className="px-3 py-1.5 text-xs font-medium bg-[#FAF8F4] border border-[#D6CEBE] rounded text-[#1C1917] focus:outline-none focus:border-[#9E2A2B]"
          >
            <option value="all">All monument types</option>
            {(Object.keys(CATEGORY_LABELS) as HeritageCategory[]).map((key) => (
              <option key={key} value={key}>
                {CATEGORY_LABELS[key]}
              </option>
            ))}
          </select>
        </div>

        {/* Map + Active record split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 ncv-map-container relative overflow-hidden rounded border border-[#D6CEBE] bg-[#EBE4D8] min-h-[380px] lg:min-h-[480px]">
            <div ref={mapElRef} className="w-full h-full min-h-[380px] lg:min-h-[480px] z-0" />
          </div>

          {/* Right rail: Selected site preview + quick jump list */}
          <div className="lg:col-span-4 flex flex-col bg-[#FAF8F4] border border-[#D6CEBE] rounded overflow-hidden">
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#EBE4D8] shrink-0">
              <SafeImage
                src={activeSite.image}
                alt={activeSite.imageAlt}
                fallbackTitle={activeSite.name}
              />
            </div>

            <div className="p-5 border-b border-[#E5DEC9]">
              <div className="flex items-center justify-between gap-2 text-xs text-[#78716C]">
                <span>{activeSite.categoryLabel}</span>
                <span className="font-mono tabular-nums text-[11px]">
                  {activeSite.coordinates.lat.toFixed(3)}°N, {activeSite.coordinates.lng.toFixed(3)}°E
                </span>
              </div>
              <h3 className="mt-1.5 font-serif text-2xl font-medium text-[#1C1917]">
                {activeSite.name}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#57534E] line-clamp-3">
                {activeSite.summary}
              </p>
              {nearestDist !== null && (
                <p className="mt-2.5 text-xs font-medium text-[#8A5A2B] tabular-nums">
                  Approx. {Math.round(nearestDist).toLocaleString()} km from your current location
                </p>
              )}
            </div>

            <div className="flex-1 overflow-y-auto max-h-56 divide-y divide-[#EBE4D8]">
              {filteredSites.length === 0 ? (
                <p className="p-5 text-sm text-[#78716C]">
                  No mapped sites match the selected filters.
                </p>
              ) : (
                filteredSites.map((site) => {
                  const selected = site.id === activeSite.id;
                  return (
                    <button
                      key={site.id}
                      type="button"
                      onClick={() => handleSelectSite(site)}
                      className={`w-full px-5 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        selected ? 'bg-[#F2EDE4]' : 'hover:bg-[#F2EDE4]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: CATEGORY_COLORS[site.category] }}
                          aria-hidden="true"
                        />
                        <span className="text-sm font-medium text-[#1C1917] truncate">
                          {site.name}
                        </span>
                      </div>
                      <span className="text-xs text-[#78716C] shrink-0">
                        {site.district}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Quiet legend */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#78716C]">
          {(Object.keys(CATEGORY_LABELS) as HeritageCategory[]).map((key) => (
            <span key={key} className="inline-flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: CATEGORY_COLORS[key] }}
                aria-hidden="true"
              />
              {CATEGORY_LABELS[key]}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
