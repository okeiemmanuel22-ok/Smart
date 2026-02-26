import { useState } from "react";
import { useInvoices } from "@/hooks/use-invoices";
import { useCustomers } from "@/hooks/use-customers";
import { Button } from "@/components/ui/button";
import { Plus, FileText, CalendarDays } from "lucide-react";
import { InvoiceFormDialog } from "./invoice-form";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { z } from "zod";
import { api } from "@shared/routes";

type Invoice = z.infer<typeof api.invoices.list.responses[200]>[0];

function formatCurrency(amount: string | number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(amount));
}

export default function Invoices() {
  const { data: invoices, isLoading: loadingInvoices } = useInvoices();
  const { data: customers, isLoading: loadingCustomers } = useCustomers();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);

  const openEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setDialogOpen(true);
  };

  const openCreate = () => {
    setEditingInvoice(null);
    setDialogOpen(true);
  };

  const isLoading = loadingInvoices || loadingCustomers;

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'paid': return 'bg-green-100 text-green-700 hover:bg-green-100';
      case 'overdue': return 'bg-red-100 text-red-700 hover:bg-red-100';
      default: return 'bg-slate-100 text-slate-700 hover:bg-slate-100';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
          <p className="text-muted-foreground mt-1">Bill your clients and track payments</p>
        </div>
        <Button onClick={openCreate} className="rounded-xl shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4 mr-2" />
          Create Invoice
        </Button>
      </div>

      <div className="bg-card rounded-2xl border border-border/50 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground bg-muted/50 uppercase">
              <tr>
                <th className="px-6 py-4 font-medium">Invoice ID</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Issue Date</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Loading...</td></tr>
              ) : invoices?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
                    <p className="font-medium text-foreground">No invoices yet</p>
                  </td>
                </tr>
              ) : (
                invoices?.map((invoice) => {
                  const customer = customers?.find(c => c.id === invoice.customerId);
                  return (
                    <tr key={invoice.id} className="hover:bg-muted/30 transition-colors group">
                      <td className="px-6 py-4 font-medium text-foreground">
                        INV-{invoice.id.toString().padStart(4, '0')}
                      </td>
                      <td className="px-6 py-4 font-medium">
                        {customer?.name || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        <div className="flex items-center">
                          <CalendarDays className="w-3.5 h-3.5 mr-2 opacity-70" />
                          {invoice.issueDate ? format(new Date(invoice.issueDate), 'MMM d, yyyy') : '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-foreground">
                        {formatCurrency(invoice.amount)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="secondary" className={`capitalize rounded-md px-2.5 py-0.5 ${getStatusColor(invoice.status)}`}>
                          {invoice.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(invoice)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                          Edit
                        </Button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <InvoiceFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        invoice={editingInvoice}
      />
    </div>
  );
}
