"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import type { Map as MapLibreMap, Marker } from "maplibre-gl";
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

// Pins closer than this (in degrees, about 150 m) would cover each other.
const TOO_CLOSE = 0.0015;

/**
 * Pins that land on the same spot (same district, street not found) are moved
 * out in a small spiral, so every pin can be seen.
 */
function spread(located: Located[]): Located[] {
  const placed: Point[] = [];
  return located.map((item) => {
    let point = item.point;
    for (let turn = 1; placed.some((other) => near(other, point)) && turn < 40; turn += 1) {
      const angle = turn * 2.4;
      const radius = 0.0018 * Math.sqrt(turn);
      point = {
        lat: item.point.lat + radius * Math.sin(angle),
        lng: item.point.lng + radius * Math.cos(angle),
      };
    }
    placed.push(point);
    return { ...item, point };
  });
}

// About 400 m: closer than this to the shop, a stop's pin is shifted aside.
const SHOP_RADIUS = 0.004;
const SIDE_OFFSET: [number, number] = [30, -26];
const nearShop = (a: Point, shop: Point) =>
  Math.abs(a.lat - shop.lat) < SHOP_RADIUS && Math.abs(a.lng - shop.lng) < SHOP_RADIUS;

const near = (a: Point, b: Point) =>
  Math.abs(a.lat - b.lat) < TOO_CLOSE && Math.abs(a.lng - b.lng) < TOO_CLOSE;

/**
 * The same base map as NishiStack's: OpenFreeMap's vector tiles (free, no key,
 * OpenStreetMap data), in a clean style with streets and few labels.
 */
const MAP_STYLE = {
  light: "https://tiles.openfreemap.org/styles/positron",
  dark: "https://tiles.openfreemap.org/styles/dark",
};

/** MapLibre, loaded only when the map opens; its worker is served from /public. */
async function loadMapLibre() {
  const lib = await import("maplibre-gl");
  lib.setWorkerUrl("/maplibre-gl-worker.mjs");
  return lib;
}

const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char,
  );

// Lucide's Store and Flower2 drawings, as text: the map's pins are plain HTML.
const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const storeSvg = svg(
  '<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/>',
);
const flowerSvg = svg(
  '<path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"/><circle cx="12" cy="8" r="2"/><path d="M12 10v12"/><path d="M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5"/><path d="M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5"/>',
);
const storePin = `<span class="delivery-pin delivery-pin-store">${storeSvg}</span>`;

/** A pin's element. MapLibre moves this wrapper; the pin inside can grow when picked. */
function pinElement(html: string, label: string): HTMLElement {
  const wrapper = document.createElement("button");
  wrapper.type = "button";
  wrapper.className = "delivery-pin-anchor";
  wrapper.setAttribute("aria-label", label);
  wrapper.innerHTML = html;
  return wrapper;
}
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
  const map = useRef<MapLibreMap | null>(null);
  const lib = useRef<typeof import("maplibre-gl") | null>(null);
  const shopMarker = useRef<Marker | null>(null);
  const [ready, setReady] = useState(false);
  const initialMode = useRef(mode);

  useEffect(() => {
    if (!found?.shop || !element.current || map.current) return;
    let live = true;
    (async () => {
      const maplibre = await loadMapLibre();
      if (!live || !element.current) return;
      lib.current = maplibre;
      const created = new maplibre.Map({
        container: element.current,
        style: MAP_STYLE[initialMode.current],
        center: [found.shop!.lng, found.shop!.lat],
        zoom: 13,
        attributionControl: { compact: true },
        dragRotate: false,
        pitchWithRotate: false,
        cooperativeGestures: false,
      });
      created.touchZoomRotate.disableRotation();
      created.keyboard.disableRotation();
      map.current = created;
      setReady(true);
    })();
    return () => {
      live = false;
    };
  }, [found]);

  // The base map follows the panel's light or dark mode.
  useEffect(() => {
    if (ready && initialMode.current !== mode) {
      map.current?.setStyle(MAP_STYLE[mode]);
      initialMode.current = mode;
    }
  }, [mode, ready]);

  // The pins: the shop, then each delivery found so far.
  useEffect(() => {
    const current = map.current;
    const maplibre = lib.current;
    if (!ready || !current || !maplibre || !found?.shop) return;
    const shop = found.shop;
    shopMarker.current?.remove();
    const shopElement = pinElement(storePin, store.name);
    // The shop sits under the deliveries, so a stop next door is never hidden.
    shopElement.style.zIndex = "0";
    shopMarker.current = new maplibre.Marker({ element: shopElement })
      .setLngLat([shop.lng, shop.lat])
      .setPopup(
        new maplibre.Popup({ offset: 22, closeButton: false, className: "delivery-popup" }).setHTML(
          `<strong>${escape(store.name)}</strong><br>${escape(address ? addressLine(address) : "")}`,
        ),
      )
      .addTo(current);

    markers.current.forEach((marker) => marker.remove());
    markers.current.clear();
    const pins = spread(found.located);
    for (const { stop, point } of pins) {
      const element = pinElement(flowerPin(stop.done, stop.number), stop.title);
      element.style.zIndex = "1";
      element.addEventListener("click", () => select.current?.(stop.id));
      // A stop next to the shop is drawn a little to the side, at any zoom, so
      // the two pins never cover each other.
      const besideShop = nearShop(point, shop);
      const marker = new maplibre.Marker({ element, offset: besideShop ? SIDE_OFFSET : [0, 0] })
        .setLngLat([point.lng, point.lat])
        .setPopup(
          new maplibre.Popup({
            offset: 22,
            closeButton: false,
            className: "delivery-popup",
          }).setHTML(`<strong>${escape(stop.title)}</strong><br>${escape(stop.detail)}`),
        )
        .addTo(current);
      markers.current.set(stop.id, marker);
    }

    const all = [shop, ...pins.map((pin) => pin.point)];
    fitAll.current = () => {
      if (all.length === 1) {
        current.easeTo({ center: [shop.lng, shop.lat], zoom: 15 });
        return;
      }
      const bounds = new maplibre.LngLatBounds();
      for (const point of all) bounds.extend([point.lng, point.lat]);
      current.fitBounds(bounds, { padding: 56, maxZoom: 15, duration: 600 });
    };
    fitAll.current();
  }, [ready, found, store.name, address]);

  // The stop picked in the list: raise its pin, open its card and bring it into view.
  useEffect(() => {
    for (const [id, marker] of markers.current) {
      const picked = id === selectedId;
      const element = marker.getElement();
      element.classList.toggle("is-selected", picked);
      element.style.zIndex = picked ? "2" : "1";
      const popup = marker.getPopup();
      if (picked) {
        if (popup && !popup.isOpen()) marker.togglePopup();
        map.current?.easeTo({ center: marker.getLngLat(), duration: 500 });
      } else if (popup?.isOpen()) {
        marker.togglePopup();
      }
    }
  }, [selectedId, found, ready]);

  useEffect(
    () => () => {
      markers.current.forEach((marker) => marker.remove());
      shopMarker.current?.remove();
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
                onClick={() => map.current?.zoomIn()}
                className={mapButton}
              >
                <Plus aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Afastar"
                onClick={() => map.current?.zoomOut()}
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
