"use client";

import { Keyboard } from "lucide-react";

import { Dialog, DialogContent } from "@/design-system/components/dialog";
import { Kbd } from "@/design-system/components/kbd";

/** Every shortcut of the orders screen, grouped as the person thinks of them. */
export const orderShortcuts: { group: string; keys: [string[], string][] }[] = [
  {
    group: "Em qualquer tela",
    keys: [[["⌘", "K"], "Buscar pedido, cliente ou produto"]],
  },
  {
    group: "Pedidos",
    keys: [
      [["N"], "Novo pedido"],
      [["/"], "Buscar pedido, cliente ou produto"],
      [["J"], "Abrir o próximo pedido"],
      [["K"], "Abrir o pedido anterior"],
      [["A"], "Avançar a etapa do pedido aberto"],
      [["Esc"], "Fechar o pedido"],
      [["?"], "Ver estes atalhos"],
    ],
  },
];

type ShortcutsDialogProps = { open: boolean; onOpenChange: (open: boolean) => void };

/** The list of shortcuts, opened with "?". */
export function ShortcutsDialog({ open, onOpenChange }: ShortcutsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Atalhos de teclado" icon={<Keyboard />}>
        <div className="flex flex-col gap-5">
          {orderShortcuts.map(({ group, keys }) => (
            <section key={group} className="flex flex-col gap-1">
              <h3 className="text-caption font-medium text-text-muted">{group}</h3>
              <ul className="flex flex-col divide-y divide-border">
                {keys.map(([combo, what]) => (
                  <li key={what} className="flex items-center gap-3 py-2 text-body-sm">
                    <span className="flex-1">{what}</span>
                    <span className="flex gap-1">
                      {combo.map((key) => (
                        <Kbd key={key}>{key}</Kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
