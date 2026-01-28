"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { InvoiceTemplate } from "./invoice-template"
import { InvoiceData } from "@/types"
import { printInvoice } from "@/utils/invoice"
import { Printer, X } from "lucide-react"

interface InvoiceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoice: InvoiceData | null
}

export function InvoiceModal({ open, onOpenChange, invoice }: InvoiceModalProps) {
  const invoiceId = React.useId()

  const handlePrint = () => {
    if (invoice) {
      printInvoice(invoiceId)
    }
  }

  if (!invoice) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <DialogTitle className="text-2xl">Invoice</DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">{invoice.invoiceNumber}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handlePrint} className="gap-2">
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div id={invoiceId} className="bg-white p-8 -mx-6 -my-6">
          <InvoiceTemplate invoice={invoice} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
