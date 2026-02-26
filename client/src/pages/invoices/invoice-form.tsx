import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateInvoice, useUpdateInvoice } from "@/hooks/use-invoices";
import { useCustomers } from "@/hooks/use-customers";
import { z } from "zod";
import { api } from "@shared/routes";
import { format } from "date-fns";

type Invoice = z.infer<typeof api.invoices.list.responses[200]>[0];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice?: Invoice | null;
}

export function InvoiceFormDialog({ open, onOpenChange, invoice }: Props) {
  const isEditing = !!invoice;
  const createMutation = useCreateInvoice();
  const updateMutation = useUpdateInvoice();
  const { data: customers } = useCustomers();

  const [formData, setFormData] = useState({
    customerId: "",
    amount: "",
    status: "draft",
    issueDate: format(new Date(), "yyyy-MM-dd"),
    dueDate: "",
    notes: "",
  });

  useEffect(() => {
    if (invoice && open) {
      setFormData({
        customerId: invoice.customerId.toString(),
        amount: invoice.amount.toString(),
        status: invoice.status,
        issueDate: invoice.issueDate ? format(new Date(invoice.issueDate), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        dueDate: invoice.dueDate ? format(new Date(invoice.dueDate), "yyyy-MM-dd") : "",
        notes: invoice.notes || "",
      });
    } else if (open && !invoice) {
      setFormData({
        customerId: "",
        amount: "",
        status: "draft",
        issueDate: format(new Date(), "yyyy-MM-dd"),
        dueDate: "",
        notes: "",
      });
    }
  }, [invoice, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      customerId: parseInt(formData.customerId),
      amount: formData.amount,
      status: formData.status,
      issueDate: new Date(formData.issueDate),
      dueDate: formData.dueDate ? new Date(formData.dueDate) : null,
      notes: formData.notes,
    };

    if (isEditing) {
      updateMutation.mutate({ id: invoice.id, ...payload }, {
        onSuccess: () => onOpenChange(false)
      });
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => onOpenChange(false)
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{isEditing ? "Edit Invoice" : "Create Invoice"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          
          <div className="space-y-2">
            <Label>Customer *</Label>
            <Select
              value={formData.customerId}
              onValueChange={(val) => setFormData({ ...formData, customerId: val })}
              required
            >
              <SelectTrigger className="rounded-xl h-10">
                <SelectValue placeholder="Select a customer" />
              </SelectTrigger>
              <SelectContent>
                {customers?.map(c => (
                  <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Amount ($) *</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="rounded-xl"
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(val) => setFormData({ ...formData, status: val })}
              >
                <SelectTrigger className="rounded-xl h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Issue Date *</Label>
              <Input
                type="date"
                required
                value={formData.issueDate}
                onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                className="rounded-xl block w-full"
              />
            </div>
            <div className="space-y-2">
              <Label>Due Date</Label>
              <Input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="rounded-xl block w-full"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="rounded-xl resize-none"
              placeholder="Payment terms, descriptions..."
            />
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !formData.customerId} className="rounded-xl shadow-lg shadow-primary/20">
              {isPending ? "Saving..." : "Save Invoice"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
