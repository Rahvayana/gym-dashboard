import { format, format as formatDateFn } from 'date-fns';
import { InvoiceData, InvoiceLineItem, Membership } from '@/types';
import { settingsService } from '@/services';

/**
 * Generate invoice number based on prefix and date
 * Format: PREFIX-YYYYMM-SEQUENCE
 */
export function generateInvoiceNumber(prefix: string, sequence: number): string {
  const date = new Date();
  const yearMonth = formatDateFn(date, 'yyyyMM');
  const sequenceStr = sequence.toString().padStart(4, '0');
  return `${prefix}-${yearMonth}-${sequenceStr}`;
}

/**
 * Calculate invoice totals
 */
export function calculateTotals(items: InvoiceLineItem[], taxRate: number) {
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const taxAmount = (subtotal * taxRate) / 100;
  const total = subtotal + taxAmount;

  return {
    subtotal,
    taxAmount,
    total,
  };
}

/**
 * Create invoice for membership
 */
export async function createMembershipInvoice(
  membership: Membership & { package?: any },
  gymSettings?: any
): Promise<InvoiceData> {
  // Fetch settings if not provided
  if (!gymSettings) {
    gymSettings = await settingsService.getSettings();
  }

  const { gymProfile, taxSettings, invoiceSettings } = gymSettings;
  const packageData = membership.package;

  // Calculate invoice number
  const sequence = Math.floor(Math.random() * 10000); // In real app, get from backend
  const invoiceNumber = generateInvoiceNumber(invoiceSettings.prefix, sequence);

  // Create line items
  const items: InvoiceLineItem[] = [
    {
      description: `${packageData.packageName} - ${packageData.type}`,
      quantity: 1,
      unitPrice: packageData.price,
      total: packageData.price,
    },
  ];

  // Calculate totals
  const { subtotal, taxAmount, total } = calculateTotals(items, taxSettings.rate);

  return {
    invoiceNumber,
    invoiceDate: membership.startDate,
    dueDate: membership.startDate,
    gymName: gymProfile.name,
    gymLogo: gymProfile.logo,
    gymAddress: gymProfile.address,
    gymPhone: gymProfile.phone,
    gymEmail: gymProfile.email,
    gymWebsite: gymProfile.website,
    gymTaxId: taxSettings.taxId,
    memberName: membership.member?.name || 'Member',
    memberCode: membership.member?.memberCode,
    memberAddress: membership.member?.address,
    memberPhone: membership.member?.phone,
    memberEmail: membership.member?.email,
    items,
    subtotal,
    taxRate: taxSettings.rate,
    taxAmount,
    total,
    footerNotes: invoiceSettings.footer,
    paymentMethod: membership.paymentMethod,
    paidAmount: membership.amountPaid,
    remainingAmount: packageData.price - (membership.amountPaid || 0),
  };
}

/**
 * Format currency for invoice
 */
export function formatInvoiceCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Print invoice
 */
export function printInvoice(elementId: string) {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error('Invoice element not found');
    return;
  }

  // Create a new window for printing
  const printWindow = window.open('', '', 'width=800,height=600');
  if (!printWindow) {
    alert('Please allow popups to print invoice');
    return;
  }

  // Copy the invoice HTML
  const printContent = element.innerHTML;

  // Write to print window
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Invoice</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          body {
            font-family: Arial, sans-serif;
            font-size: 14px;
            line-height: 1.5;
            color: #333;
            padding: 20px;
            background: white;
          }

          .invoice-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
          }

          .invoice-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 40px;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
          }

          .invoice-title {
            font-size: 32px;
            font-weight: bold;
            color: #333;
          }

          .invoice-number {
            font-size: 18px;
            color: #666;
            margin-top: 5px;
          }

          .invoice-info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 40px;
            margin-bottom: 40px;
          }

          .info-section h3 {
            font-size: 14px;
            font-weight: bold;
            color: #666;
            margin-bottom: 10px;
            text-transform: uppercase;
          }

          .info-section p {
            margin-bottom: 5px;
          }

          .invoice-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }

          .invoice-table th {
            background: #f5f5f5;
            padding: 12px;
            text-align: left;
            font-weight: bold;
            border-bottom: 2px solid #333;
          }

          .invoice-table td {
            padding: 12px;
            border-bottom: 1px solid #ddd;
          }

          .invoice-table .text-right {
            text-align: right;
          }

          .invoice-totals {
            margin-left: auto;
            width: 300px;
          }

          .total-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #ddd;
          }

          .total-row.grand-total {
            font-size: 18px;
            font-weight: bold;
            border-top: 2px solid #333;
            border-bottom: none;
            margin-top: 10px;
            padding-top: 15px;
          }

          .invoice-footer {
            margin-top: 50px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #666;
            font-size: 12px;
          }

          .invoice-footer-notes {
            margin-bottom: 10px;
          }

          .tax-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
          }

          @media print {
            body {
              padding: 0;
            }

            .invoice-container {
              margin: 0;
            }
          }
        </style>
      </head>
      <body>
        ${printContent}
      </body>
    </html>
  `);

  printWindow.document.close();

  // Wait for content to load, then print
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };
}
