"use client";

import { Download } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { formatNumber } from "@/lib/format";

interface Invoice {
  id: string;
  date: string;
  plan: string;
  amount: number;
  status: string;
}

const INVOICES: Invoice[] = [
  { id: "BG-1042", date: "Nov 1, 2026", plan: "Ghost Pro", amount: 99, status: "Paid" },
  { id: "BG-1041", date: "Oct 1, 2026", plan: "Ghost Studio", amount: 149, status: "Paid" },
  { id: "BG-1040", date: "Sep 1, 2026", plan: "Ghost Studio", amount: 149, status: "Paid" },
  { id: "BG-1039", date: "Aug 1, 2026", plan: "Ghost Creator", amount: 49, status: "Paid" },
  { id: "BG-1038", date: "Jul 1, 2026", plan: "Ghost Creator", amount: 49, status: "Paid" },
];

function csvCell(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

export function InvoiceTable() {
  const { notify } = useApp();

  const downloadInvoice = (invoice: Invoice) => {
    const rows: (string | number)[][] = [
      ["BLACK GHOST", "Invoice"],
      ["Invoice", invoice.id],
      ["Date", invoice.date],
      ["Plan", invoice.plan],
      ["Status", invoice.status],
      ["Amount", `$${formatNumber(invoice.amount)}.00 USD`],
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `black-ghost-invoice-${invoice.id}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify(`Invoice ${invoice.id} downloaded.`);
  };

  return (
    <section className="glass overflow-hidden rounded-3xl">
      <div className="flex flex-wrap items-end justify-between gap-4 p-6 sm:p-7">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Invoices</p>
          <h2 className="mt-3 font-display text-2xl">Every charge, accounted for.</h2>
        </div>
        <p className="text-[10px] uppercase tracking-widest text-zinc-600">CSV statements</p>
      </div>
      <div className="ghost-scroll overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="border-y border-white/[0.08] bg-white/[0.02] text-[10px] uppercase tracking-widest text-zinc-600">
            <tr>
              <th scope="col" className="px-6 py-3 font-normal">Invoice</th>
              <th scope="col" className="px-6 py-3 font-normal">Date</th>
              <th scope="col" className="px-6 py-3 font-normal">Plan</th>
              <th scope="col" className="px-6 py-3 font-normal">Amount</th>
              <th scope="col" className="px-6 py-3 font-normal">Status</th>
              <th scope="col" className="px-6 py-3 text-right font-normal">Download</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {INVOICES.map((invoice) => (
              <tr key={invoice.id} className="transition-colors hover:bg-white/[0.02]">
                <td className="px-6 py-4 font-mono text-[11px] text-zinc-200">{invoice.id}</td>
                <td className="px-6 py-4 text-zinc-500">{invoice.date}</td>
                <td className="px-6 py-4 text-zinc-300">{invoice.plan}</td>
                <td className="px-6 py-4 tabular-nums text-zinc-200">${formatNumber(invoice.amount)}.00</td>
                <td className="px-6 py-4">
                  <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] uppercase tracking-widest text-zinc-300">
                    {invoice.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => downloadInvoice(invoice)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-zinc-400 transition-colors hover:border-white/30 hover:text-white"
                    aria-label={`Download invoice ${invoice.id}`}
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
