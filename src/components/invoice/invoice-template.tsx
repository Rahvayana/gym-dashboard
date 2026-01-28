import React from 'react';
import { InvoiceData } from '@/types';
import { formatInvoiceCurrency } from '@/utils/invoice';
import { formatDate } from '@/utils/format';

interface InvoiceTemplateProps {
  invoice: InvoiceData;
}

export function InvoiceTemplate({ invoice }: InvoiceTemplateProps) {
  return (
    <div className="invoice-container bg-white text-gray-900">
      {/* Header */}
      <div className="invoice-header flex justify-between items-start pb-6 mb-8 border-b-2 border-gray-900">
        <div>
          {invoice.gymLogo && (
            <img src={invoice.gymLogo} alt="Gym Logo" className="h-16 w-auto mb-2" />
          )}
          <h1 className="text-3xl font-bold">{invoice.gymName}</h1>
          {invoice.gymAddress && <p className="text-sm text-gray-600">{invoice.gymAddress}</p>}
          <div className="text-sm text-gray-600 mt-1">
            {invoice.gymPhone && <span>{invoice.gymPhone}</span>}
            {invoice.gymPhone && invoice.gymEmail && <span> • </span>}
            {invoice.gymEmail && <span>{invoice.gymEmail}</span>}
          </div>
          {invoice.gymWebsite && (
            <p className="text-sm text-blue-600">{invoice.gymWebsite}</p>
          )}
        </div>
        <div className="text-right">
          <h2 className="text-4xl font-bold text-gray-400">INVOICE</h2>
          <p className="text-xl mt-2 font-semibold">{invoice.invoiceNumber}</p>
          <p className="text-sm text-gray-600 mt-1">
            {t('date') || 'Date'}: {formatDate(invoice.invoiceDate)}
          </p>
          {invoice.dueDate && (
            <p className="text-sm text-gray-600">
              {t('due_date') || 'Due Date'}: {formatDate(invoice.dueDate)}
            </p>
          )}
        </div>
      </div>

      {/* Bill To */}
      <div className="invoice-info-grid grid grid-cols-2 gap-10 mb-10">
        <div className="info-section">
          <h3 className="text-sm font-bold text-gray-600 uppercase mb-3">
            {t('bill_to') || 'Bill To'}
          </h3>
          <p className="font-semibold text-base">{invoice.memberName}</p>
          {invoice.memberCode && (
            <p className="text-sm text-gray-600">
              {t('member_code') || 'Member Code'}: {invoice.memberCode}
            </p>
          )}
          {invoice.memberAddress && <p className="text-sm">{invoice.memberAddress}</p>}
          <div className="text-sm text-gray-600 mt-1">
            {invoice.memberPhone && <p>{invoice.memberPhone}</p>}
            {invoice.memberEmail && <p>{invoice.memberEmail}</p>}
          </div>
        </div>

        <div className="info-section">
          <h3 className="text-sm font-bold text-gray-600 uppercase mb-3">
            {t('payment_details') || 'Payment Details'}
          </h3>
          {invoice.paymentMethod && (
            <p className="text-sm">
              <span className="font-semibold">{t('method') || 'Method'}:</span>{' '}
              {invoice.paymentMethod}
            </p>
          )}
          {invoice.paidAmount !== undefined && (
            <p className="text-sm">
              <span className="font-semibold">{t('paid') || 'Paid'}:</span>{' '}
              {formatInvoiceCurrency(invoice.paidAmount)}
            </p>
          )}
          {invoice.remainingAmount !== undefined && invoice.remainingAmount > 0 && (
            <p className="text-sm">
              <span className="font-semibold">{t('remaining') || 'Remaining'}:</span>{' '}
              {formatInvoiceCurrency(invoice.remainingAmount)}
            </p>
          )}
        </div>
      </div>

      {/* Invoice Items */}
      <table className="invoice-table w-full border-collapse mb-8">
        <thead>
          <tr className="border-b-2 border-gray-900">
            <th className="text-left p-3 bg-gray-50 font-semibold">{t('description') || 'Description'}</th>
            <th className="text-center p-3 bg-gray-50 font-semibold w-24">{t('quantity') || 'Qty'}</th>
            <th className="text-right p-3 bg-gray-50 font-semibold w-32">{t('unit_price') || 'Unit Price'}</th>
            <th className="text-right p-3 bg-gray-50 font-semibold w-32">{t('total') || 'Total'}</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => (
            <tr key={index} className="border-b border-gray-200">
              <td className="p-3">{item.description}</td>
              <td className="p-3 text-center">{item.quantity}</td>
              <td className="p-3 text-right">{formatInvoiceCurrency(item.unitPrice)}</td>
              <td className="p-3 text-right font-semibold">{formatInvoiceCurrency(item.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="invoice-totals ml-auto w-72">
        <div className="total-row flex justify-between py-2 border-b border-gray-200">
          <span>{t('subtotal') || 'Subtotal'}</span>
          <span>{formatInvoiceCurrency(invoice.subtotal)}</span>
        </div>

        <div className="total-row flex justify-between py-2 border-b border-gray-200">
          <span>
            {t('tax') || 'Tax'} ({invoice.taxRate}%)
          </span>
          <span>{formatInvoiceCurrency(invoice.taxAmount)}</span>
        </div>

        <div className="total-row grand-total flex justify-between py-4 border-t-2 border-gray-900 font-bold text-lg">
          <span>{t('total') || 'Total'}</span>
          <span className="text-primary">{formatInvoiceCurrency(invoice.total)}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="invoice-footer mt-12 pt-6 border-t border-gray-200 text-gray-600 text-xs">
        {invoice.footerNotes && (
          <div className="invoice-footer-notes mb-4">
            <p className="whitespace-pre-line">{invoice.footerNotes}</p>
          </div>
        )}

        <div className="tax-info flex justify-between text-xs">
          <p>
            {t('tax_id') || 'Tax ID'}: {invoice.gymTaxId || 'N/A'}
          </p>
          <p>{t('invoice_generated') || 'Invoice generated by Gym Management System'}</p>
        </div>
      </div>
    </div>
  );
}

// Helper function to get translations
function t(key: string): string | undefined {
  // This will be replaced by useLanguage hook when used in a component
  return key;
}
