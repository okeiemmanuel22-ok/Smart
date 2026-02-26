import { useState } from "react";
import { useExpenses } from "@/hooks/use-expenses";
import { Button } from "@/components/ui/button";
import { Plus, Receipt, CalendarDays, Tag } from "lucide-react";
import { ExpenseFormDialog } from "./expense-form";
import { format } from "date-fns";
import { z } from "zod";
import { api } from "@shared/routes";

type Expense = z.infer<typeof api.expenses.list.responses[200]>[0];

function formatCurrency(amount: string | number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(amount));
}

export default function Expenses() {
  const { data: expenses, isLoading } = useExpenses();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const openEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setDialogOpen(true);
  };

  const openCreate = () => {
    setEditingExpense(null);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Expenses</h1>
          <p className="text-muted-foreground mt-1">Track your outgoing costs</p>
        </div>
        <Button onClick={openCreate} variant="default" className="rounded-xl shadow-lg shadow-primary/20 bg-slate-900 hover:bg-slate-800 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Record Expense
        </Button>
      </div>

      <div className="bg-card rounded-2xl border border-border/50 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground bg-muted/50 uppercase">
              <tr>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Description</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Loading...</td></tr>
              ) : expenses?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Receipt className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
                    <p className="font-medium text-foreground">No expenses recorded</p>
                  </td>
                </tr>
              ) : (
                expenses?.map((expense) => (
                  <tr key={expense.id} className="hover:bg-muted/30 transition-colors group">
                    <td className="px-6 py-4 text-muted-foreground">
                      <div className="flex items-center">
                        <CalendarDays className="w-3.5 h-3.5 mr-2 opacity-70" />
                        {expense.date ? format(new Date(expense.date), 'MMM d, yyyy') : '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-foreground font-medium">
                        <Tag className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
                        {expense.category}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground max-w-xs truncate">
                      {expense.description || '-'}
                    </td>
                    <td className="px-6 py-4 font-bold text-red-600">
                      -{formatCurrency(expense.amount)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(expense)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ExpenseFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        expense={editingExpense}
      />
    </div>
  );
}
