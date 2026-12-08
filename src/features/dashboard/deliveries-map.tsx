"use client";

import "leaflet/dist/leaflet.css";

import type { Map as LeafletMap, Marker, TileLayer } from "leaflet";
import { LocateFixed, MapPinOff, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import type { Store } from "@/data/schemas/store";
import { buttonVariants } from "@/design-system/components/button";
import { useMode } from "@/design-system/mode";
import { addressLine, geocode, searchesFor, type Point } from "@/lib/geocode";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";

/** One place the flowers go to. */
export type MapStop = {
  id: string;
  title: string;
  detail: string;
  street?: string;
  district: string;
  done: boolean;
  /** The stop's place in the route, shown on the pin and in the list. */
  number?: number;
};

type Located = { stop: MapStop; point: Point };

// Pins that land on the same spot (same district, street not found) are spread in a small circle.
function spread(located: Located[]): Located[] {
  const seen = new Map<string, number>();
  return located.map((item) => {
    const key = `${item.point.lat.toFixed(4)},${item.point.lng.toFixed(4)}`;
    const turn = seen.get(key) ?? 0;
    seen.set(key, turn + 1);
    if (turn === 0) return item;
    const angle = turn * 2.4;
    const radius = 0.0012 * Math.sqrt(turn);
    return {
      ...item,
      point: {
        lat: item.point.lat + radius * Math.sin(angle),
        lng: item.point.lng + radius * Math.cos(angle),
      },
    };
  });
}

const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char,
  );

// Lucide's Store and Flower2 drawings, as text: Leaflet's pins are plain HTML.
const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const storeSvg = svg(
  '<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/>',
);
const flowerSvg = svg(
  '<path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"/><circle cx="12" cy="8" r="2"/><path d="M12 10v12"/><path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5"/><path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5"/>',
);
const storePin = `<span class="delivery-pin delivery-pin-store">${storeSvg}</span>`;
const flowerPin = (done: boolean, number?: number) =>
  `<span class="delivery-pin ${done ? "delivery-pin-done" : "delivery-pin-flower"}">${flowerSvg}${
    number ? `<span class="delivery-pin-number">${number}</span>` : ""
  }</span>`;

type DeliveriesMapProps = {
  store: Store;
  stops: MapStop[];
  /** The stop picked in the list: its pin is raised and its card opened. */
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** Height of the map; the default fits a section of a page. */
  className?: string;
};

const mapButton =
  "flex size-(--c-control-height-md) items-center justify-center text-text focus-ring transition-colors duration-fast hover:bg-surface-sunken [&_svg]:size-5";

/** The shop and the day's delivery addresses on an OpenStreetMap map. */
export function DeliveriesMap({
  store,
  stops,
  selectedId,
  onSelect,
  className = "h-(--c-map-height) sm:h-(--c-map-height-lg)",
}: DeliveriesMapProps) {
  const markers = useRef(new Map<string, Marker>());
  const fitAll = useRef<() => void>(() => {});
  const mode = useMode();
  const tiles = useRef<TileLayer | null>(null);
  const tileMode = useRef<string | null>(null);
  const select = useRef(onSelect);
  useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);
  const element = useRef<HTMLDivElement>(null);
  const [found, setFound] = useState<{ shop: Point | null; located: Located[] } | null>(null);
  const [missing, setMissing] = useState(0);
  const address = store.address;
  const stopsKey = JSON.stringify(stops);

  // Finds the shop and each address, one after the other (the free search allows one a second).
  useEffect(() => {
    if (!address) return;
    let live = true;
    (async () => {
      const shop = await geocode(
        searchesFor({
          street: [address.street, address.number].filter(Boolean).join(", "),
          district: address.district,
          city: address.city,
          state: address.state,
        }),
      );
      if (!live) return;
      setFound({ shop, located: [] });
      const located: Located[] = [];
      let lost = 0;
      for (const stop of JSON.parse(stopsKey) as MapStop[]) {
        const point = await geocode(
          searchesFor({
            street: stop.street,
            district: stop.district,
            city: address.city,
            state: address.state,
          }),
        );
        if (!live) return;
        if (point) located.push({ stop, point });
        else lost += 1;
        setFound({ shop, located: [...located] });
        setMissing(lost);
      }
    })();
    return () => {
      live = false;
    };
  }, [address, stopsKey]);

  // Draws the map once, then redraws the pins as addresses are found.
  const map = useRef<LeafletMap | null>(null);
  useEffect(() => {
    if (!found?.shop || !element.current) return;
    let live = true;
    (async () => {
      const L = await import("leaflet");
      if (!live || !element.current) return;
      if (!map.current) {
        map.current = L.map(element.current, {
          // Smooth zoom: half steps, with the wheel, a pinch or the buttons over the map.
          zoomControl: false,
          scrollWheelZoom: true,
          wheelPxPerZoomLevel: 90,
          wheelDebounceTime: 20,
          zoomSnap: 0.25,
          zoomDelta: 0.5,
          touchZoom: true,
          bounceAtZoomLimits: false,
          attributionControl: true,
        });
      }
      // A clean base map (CARTO Positron / Dark Matter, free, no key): streets and
      // a few names, no shops or points of interest, so only the shop and the
      // deliveries stand out. It follows the panel's light or dark mode.
      if (tileMode.current !== mode) {
        tiles.current?.remove();
        tiles.current = L.tileLayer(
          `https://{s}.basemaps.cartocdn.com/${mode === "dark" ? "dark_all" : "light_all"}/{z}/{x}/{y}{r}.png`,
          {
            maxZoom: 19,
            subdomains: "abcd",
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
          },
        ).addTo(map.current);
        tileMode.current = mode;
      }
      const current = map.current;
      current.eachLayer((layer) => {
        if (layer instanceof L.Marker) layer.remove();
      });
      markers.current.clear();
      const icon = (html: string) =>
        L.divIcon({
          html,
          className: "delivery-pin-anchor",
          iconSize: undefined,
          popupAnchor: [0, -16],
        });
      const shop = found.shop!;
      L.marker([shop.lat, shop.lng], {
        icon: icon(storePin),
        zIndexOffset: 1000,
        title: store.name,
      })
        .bindPopup(
          `<strong>${escape(store.name)}</strong><br>${escape(address ? addressLine(address) : "")}`,
        )
        .addTo(current);
      const pins = spread(found.located);
      for (const { stop, point } of pins) {
        const marker = L.marker([point.lat, point.lng], {
          icon: icon(flowerPin(stop.done, stop.number)),
          title: stop.title,
        })
          .bindPopup(`<strong>${escape(stop.title)}</strong><br>${escape(stop.detail)}`)
          .on("click", () => select.current?.(stop.id))
          .addTo(current);
        markers.current.set(stop.id, marker);
      }
      const all = [shop, ...pins.map((pin) => pin.point)];
      fitAll.current = () => {
        if (all.length === 1) current.setView([shop.lat, shop.lng], 15);
        else
          current.fitBounds(L.latLngBounds(all.map((p) => [p.lat, p.lng])), {
            padding: [40, 40],
            maxZoom: 15,
          });
      };
      fitAll.current();
    })();
    return () => {
      live = false;
    };
  }, [found, store.name, address, mode]);

  // The stop picked in the list: raise its pin, open its card and bring it into view.
  useEffect(() => {
    for (const [id, marker] of markers.current) {
      const picked = id === selectedId;
      marker.getElement()?.classList.toggle("is-selected", picked);
      marker.setZIndexOffset(picked ? 2000 : 0);
      if (picked) {
        marker.openPopup();
        map.current?.panTo(marker.getLatLng());
      }
    }
  }, [selectedId, found]);

  useEffect(
    () => () => {
      map.current?.remove();
      map.current = null;
    },
    [],
  );

  if (!address) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-border-strong bg-surface p-5 sm:flex-row sm:items-center">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-subtle text-brand-text">
          <MapPinOff className="size-5" aria-hidden />
        </span>
        <div className="flex flex-1 flex-col text-body-sm">
          <p className="font-semibold">Coloque o endereço da loja para ver o mapa</p>
          <p className="text-text-muted">
            Com ele, as entregas do dia aparecem no mapa a partir da loja.
          </p>
        </div>
        <Link
          href={`${routes.dashboardSettings}?aba=loja`}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          Informar endereço
        </Link>
      </div>
    );
  }

  const searching = found === null || found.located.length + missing < stops.length;
  return (
    <div className="flex flex-col gap-2">
      <div className="relative isolate overflow-hidden rounded-lg border border-border bg-surface-sunken">
        <div
          ref={element}
          className={cn("delivery-map isolate w-full", className)}
          aria-label="Mapa das entregas"
        />
        {found?.shop ? (
          <div className="absolute top-3 right-3 z-overlay flex flex-col gap-2">
            <div className="flex flex-col overflow-hidden rounded-md border border-border bg-surface-raised shadow-md">
              <button
                type="button"
                aria-label="Aproximar"
                onClick={() => map.current?.zoomIn(1)}
                className={mapButton}
              >
                <Plus aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Afastar"
                onClick={() => map.current?.zoomOut(1)}
                className={cn(mapButton, "border-t border-border")}
              >
                <Minus aria-hidden />
              </button>
            </div>
            <button
              type="button"
              aria-label="Centralizar nas entregas"
              title="Centralizar nas entregas"
              onClick={() => fitAll.current()}
              className={cn(
                mapButton,
                "rounded-md border border-border bg-surface-raised shadow-md",
              )}
            >
              <LocateFixed aria-hidden />
            </button>
          </div>
        ) : null}
        {found && !found.shop ? (
          <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-body-sm text-text-muted">
            Não foi possível achar o endereço da loja no mapa. Confira o endereço em Configurações.
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-brand" aria-hidden />
          Loja
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-accent-solid" aria-hidden />A entregar
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-text-muted" aria-hidden />
          Entregue
        </span>
        <span className="ml-auto" aria-live="polite">
          {searching
            ? `Localizando endereços… ${found?.located.length ?? 0} de ${stops.length}`
            : missing > 0
              ? `${missing} ${missing === 1 ? "endereço não foi achado" : "endereços não foram achados"} no mapa`
              : null}
        </span>
      </div>
    </div>
  );
}
