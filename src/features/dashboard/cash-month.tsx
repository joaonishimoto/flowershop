"use client";

import { Download } from "lucide-react";
import { useState } from "react";

import { Button } from "@/design-system/components/button";
import { Segmented } from "@/design-system/components/segmented";
import { toast } from "@/design-system/components/toast";
import { formatCount, formatPrice } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { ordersCsv, ordersOfMonth, previousMonth, summarizeMonth } from "./metrics";
import { Section } from "./screen";

const monthNames = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];
const monthName = (month: string) => monthNames[Number(month.slice(5, 7)) - 1] ?? "";

/** What the month sold, and the same orders as a sheet for the accountant. */
export function MonthSummary() {
  const { orders, today, store } = useDashboard();
  const [which, setWhich] = useState<"this" | "last">("this");
  if (!today) return null;

  const thisMonth = today.slice(0, 7);
  const month = which === "this" ? thisMonth : previousMonth(thisMonth);
  const summary = summarizeMonth(orders, month);
  const ofMonth = ordersOfMonth(orders, month);

  const download = () => {
    // The mark at the start tells spreadsheet programs the accents are UTF-8.
    const file = new Blob([`﻿${ordersCsv(ofMonth)}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pedidos-${store.slug}-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast(`Planilha de ${monthName(month)} baixada`);
  };

  const rows: [string, string][] = [
    ["Pix", formatPrice(summary.byMethod.pix)],
    ["Cartão", formatPrice(summary.byMethod.card)],
    ["Dinheiro", formatPrice(summary.byMethod.cash)],
    ["A receber", formatPrice(summary.pending)],
    ["Taxas de entrega cobradas", formatPrice(summary.deliveryFees)],
    ["Descontos dados", formatPrice(summary.discounts)],
  ];

  return (
    <Section title="Resumo do mês">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          label="Mês do resumo"
          value={which}
          onChange={setWhich}
          options={[
            { value: "this", label: "Este mês" },
            { value: "last", label: "Mês passado" },
          ]}
        />
        <Button variant="secondary" size="sm" disabled={ofMonth.length === 0} onClick={download}>
          <Download aria-hidden />
          Baixar planilha
        </Button>
      </div>
      <div className="rounded-lg border border-border bg-surface p-4">
        <p className="text-body-sm text-text-muted">
          Recebido em {monthName(month)} · {formatCount(summary.count, "pedido", "pedidos")}
        </p>
        <p className="text-title font-semibold tabular-nums">{formatPrice(summary.total)}</p>
        <dl className="mt-3 flex flex-col gap-1.5 border-t border-border pt-3 text-body-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-text-muted">{label}</dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="text-body-sm text-text-muted">
        Conta os pedidos feitos no mês. Pedidos cancelados ficam de fora.
      </p>
    </Section>
  );
}
