import React from 'react';
import { getOrderById } from '@/actions/invoice';
import { format } from 'date-fns';
import PrintButton from '@/components/ui/print-button';

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
      return <div className="p-10 text-center">Order not found</div>;
  }

  const snapshot = order.product_snapshot as Record<string, unknown> | undefined;
  const productName = (snapshot?.game_title as string) || (snapshot?.name as string) || 'Manual Sale';
  const description = (snapshot?.account_id as string) || (snapshot?.item_name as string) || 'Custom Item';

  return (
    <div className="max-w-3xl mx-auto bg-white p-10 min-h-screen text-black">
      {/* HEADER */}
      <div className="flex justify-between items-start mb-10 border-b pb-8">
          <div>
              <h1 className="text-4xl font-bold text-slate-900">INVOICE</h1>
              <p className="text-sm text-slate-500 mt-1">Order #{order.id}</p>
          </div>
          <div className="text-right">
              <h2 className="text-xl font-bold">YANZ DIGITAL</h2>
              <p className="text-sm text-slate-500">Digital Commerce Solutions</p>
              <p className="text-sm text-slate-500">contact@yanz.com</p>
          </div>
      </div>

      {/* DETAILS */}
      <div className="grid grid-cols-2 gap-8 mb-10">
          <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Billed To</h3>
              <p className="font-medium text-lg">{order.customer_name || 'Valued Customer'}</p>
          </div>
          <div className="text-right">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Invoice Date</h3>
              <p className="font-medium">{format(new Date(order.created_at), 'MMMM d, yyyy')}</p>
          </div>
      </div>

      {/* TABLE */}
      <table className="w-full mb-10">
          <thead>
              <tr className="border-b-2 border-slate-200">
                  <th className="text-left py-3 font-bold text-slate-600">Description</th>
                  <th className="text-right py-3 font-bold text-slate-600">Qty</th>
                  <th className="text-right py-3 font-bold text-slate-600">Unit Price</th>
                  <th className="text-right py-3 font-bold text-slate-600">Amount</th>
              </tr>
          </thead>
          <tbody>
              <tr className="border-b border-slate-100">
                  <td className="py-4">
                      <p className="font-bold">{productName}</p>
                      <p className="text-sm text-slate-500">{description}</p>
                  </td>
                  <td className="text-right py-4">{order.quantity}</td>
                  <td className="text-right py-4">
                      {order.currency} {order.original_amount.toFixed(2)}
                  </td>
                  <td className="text-right py-4 font-bold">
                      {order.currency} {(order.original_amount * order.quantity).toFixed(2)}
                  </td>
              </tr>
          </tbody>
      </table>

      {/* TOTALS */}
      <div className="flex justify-end mb-20">
          <div className="w-64 space-y-3">
              <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{order.currency} {(order.original_amount * order.quantity).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                  <span>Tax (0%)</span>
                  <span>0.00</span>
              </div>
              <div className="flex justify-between text-xl font-bold border-t pt-3 mt-3">
                  <span>Total</span>
                  <span>{order.currency} {(order.original_amount * order.quantity).toFixed(2)}</span>
              </div>
              <div className="text-right text-xs text-muted-foreground mt-2">
                  (Converted: Rp {order.final_sale_idr.toLocaleString()})
              </div>
          </div>
      </div>

      {/* FOOTER */}
      <div className="text-center text-slate-400 text-sm border-t pt-8">
          <p>Thank you for your business.</p>
      </div>

      <div className="print:hidden mt-8 text-center">
          <PrintButton />
      </div>
    </div>
  );
}
