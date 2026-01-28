// Invoice Types

export type InvoiceLineItem = {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type InvoiceData = {
  // Invoice Info
  invoiceNumber: string;
  invoiceDate: string;
  dueDate?: string;

  // Gym Info (from settings)
  gymName: string;
  gymLogo?: string;
  gymAddress?: string;
  gymPhone?: string;
  gymEmail?: string;
  gymWebsite?: string;
  gymTaxId?: string;

  // Member Info
  memberName: string;
  memberCode?: string;
  memberAddress?: string;
  memberPhone?: string;
  memberEmail?: string;

  // Items
  items: InvoiceLineItem[];

  // Totals
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;

  // Notes
  footerNotes?: string;

  // Payment Info
  paymentMethod?: string;
  paidAmount?: number;
  remainingAmount?: number;
};

export type InvoiceType = 'membership' | 'pt_session' | 'product' | 'other';
