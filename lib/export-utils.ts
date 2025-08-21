// Export utilities for CSV, Excel, and PDF generation
import jsPDF from "jspdf"
import "jspdf-autotable"

export interface ExportOptions {
  filename?: string
  dateRange?: {
    from: Date
    to: Date
  }
  format: "csv" | "excel" | "pdf"
}

export interface InvoiceExportData {
  invoice_number: string
  date: string
  customer_name: string
  customer_phone: string
  customer_gst?: string
  items: Array<{
    description: string
    hsn_code: string
    quantity: number
    gross_weight: number
    net_weight: number
    wastage_percent: number
    purity: string
    rate_per_gram: number
    making_charges: number
    subtotal: number
  }>
  subtotal: number
  cgst: number
  sgst: number
  igst: number
  total_amount: number
  payment_status: string
  payment_method?: string
}

export interface CustomerExportData {
  name: string
  phone: string
  email?: string
  address?: string
  gst_number?: string
  customer_type: string
  total_purchases: number
  last_purchase_date?: string
  created_at: string
}

export interface ProductExportData {
  name: string
  category: string
  hsn_code: string
  current_stock: number
  unit: string
  rate_per_gram?: number
  purity?: string
  making_charges?: number
  description?: string
  low_stock_threshold: number
  created_at: string
}

export interface StockMovementExportData {
  product_name: string
  movement_type: string
  quantity: number
  unit: string
  reference_number?: string
  notes?: string
  created_at: string
  created_by: string
}

// CSV Export Functions
export const exportToCSV = (data: any[], filename: string) => {
  if (data.length === 0) return

  const headers = Object.keys(data[0])
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = row[header]
          // Handle values that might contain commas or quotes
          if (typeof value === "string" && (value.includes(",") || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`
          }
          return value || ""
        })
        .join(","),
    ),
  ].join("\n")

  downloadFile(csvContent, `${filename}.csv`, "text/csv")
}

// Excel Export (using CSV format for simplicity)
export const exportToExcel = (data: any[], filename: string) => {
  exportToCSV(data, filename)
}

// PDF Export for Invoices
export const exportInvoiceToPDF = (invoice: InvoiceExportData) => {
  const doc = new jsPDF()

  // Header
  doc.setFontSize(20)
  doc.text("INVOICE", 105, 20, { align: "center" })

  // Company details (placeholder)
  doc.setFontSize(12)
  doc.text("Chandrashekar gold Management System", 20, 40)
  doc.text("123 Jewelry Street, City, State - 123456", 20, 50)
  doc.text("Phone: +91 12345 67890 | Email: info@goldshop.com", 20, 60)

  // Invoice details
  doc.text(`Invoice No: ${invoice.invoice_number}`, 20, 80)
  doc.text(`Date: ${invoice.date}`, 20, 90)
  doc.text(`Payment Status: ${invoice.payment_status}`, 120, 80)
  if (invoice.payment_method) {
    doc.text(`Payment Method: ${invoice.payment_method}`, 120, 90)
  }

  // Customer details
  doc.text("Bill To:", 20, 110)
  doc.text(invoice.customer_name, 20, 120)
  doc.text(invoice.customer_phone, 20, 130)
  if (invoice.customer_gst) {
    doc.text(`GST: ${invoice.customer_gst}`, 20, 140)
  }

  // Items table
  const tableData = invoice.items.map((item) => [
    item.description,
    item.quantity.toString(),
    `${item.gross_weight}g`,
    `${item.net_weight}g`,
    `${item.wastage_percent}%`,
    item.purity,
    `₹${item.rate_per_gram}`,
    `₹${item.making_charges}`,
    `₹${item.subtotal.toFixed(2)}`,
  ])
  ;(doc as any).autoTable({
    head: [["Description", "Qty", "Gross Wt", "Net Wt", "Wastage", "Purity", "Rate/g", "Making", "Amount"]],
    body: tableData,
    startY: 160,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [184, 134, 11] },
  })

  // Totals
  const finalY = (doc as any).lastAutoTable.finalY + 20
  doc.text(`Subtotal: ₹${invoice.subtotal.toFixed(2)}`, 120, finalY)
  doc.text(`CGST: ₹${invoice.cgst.toFixed(2)}`, 120, finalY + 10)
  doc.text(`SGST: ₹${invoice.sgst.toFixed(2)}`, 120, finalY + 20)
  if (invoice.igst > 0) {
    doc.text(`IGST: ₹${invoice.igst.toFixed(2)}`, 120, finalY + 30)
  }
  doc.setFontSize(14)
  doc.text(`Total: ₹${invoice.total_amount.toFixed(2)}`, 120, finalY + 40)

  doc.save(`invoice-${invoice.invoice_number}.pdf`)
}

// PDF Export for Reports
export const exportReportToPDF = (title: string, data: any[], columns: string[]) => {
  const doc = new jsPDF()

  doc.setFontSize(16)
  doc.text(title, 105, 20, { align: "center" })
  doc.setFontSize(10)
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 30, { align: "center" })

  const tableData = data.map((row) => columns.map((col) => row[col]?.toString() || ""))
  ;(doc as any).autoTable({
    head: [columns],
    body: tableData,
    startY: 40,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [184, 134, 11] },
  })

  doc.save(`${title.toLowerCase().replace(/\s+/g, "-")}.pdf`)
}

// Utility function to download files
const downloadFile = (content: string, filename: string, contentType: string) => {
  const blob = new Blob([content], { type: contentType })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

// Format data for different export types
export const formatInvoiceForExport = (invoice: any): InvoiceExportData => {
  return {
    invoice_number: invoice.invoice_number,
    date: new Date(invoice.created_at).toLocaleDateString(),
    customer_name: invoice.customers?.name || "Walk-in Customer",
    customer_phone: invoice.customers?.phone || "",
    customer_gst: invoice.customers?.gst_number || "",
    items:
      invoice.invoice_items?.map((item: any) => ({
        description: item.description,
        hsn_code: item.hsn_code,
        quantity: item.quantity,
        gross_weight: item.gross_weight,
        net_weight: item.net_weight,
        wastage_percent: item.wastage_percent,
        purity: item.purity,
        rate_per_gram: item.rate_per_gram,
        making_charges: item.making_charges,
        subtotal: item.subtotal,
      })) || [],
    subtotal: invoice.subtotal,
    cgst: invoice.cgst,
    sgst: invoice.sgst,
    igst: invoice.igst,
    total_amount: invoice.total_amount,
    payment_status: invoice.payment_status,
    payment_method: invoice.payment_method,
  }
}

export const formatCustomerForExport = (customer: any): CustomerExportData => {
  return {
    name: customer.name,
    phone: customer.phone,
    email: customer.email || "",
    address: customer.address || "",
    gst_number: customer.gst_number || "",
    customer_type: customer.customer_type,
    total_purchases: customer.total_purchases || 0,
    last_purchase_date: customer.last_purchase_date ? new Date(customer.last_purchase_date).toLocaleDateString() : "",
    created_at: new Date(customer.created_at).toLocaleDateString(),
  }
}

export const formatProductForExport = (product: any): ProductExportData => {
  return {
    name: product.name,
    category: product.category,
    hsn_code: product.hsn_code,
    current_stock: product.current_stock,
    unit: product.unit,
    rate_per_gram: product.rate_per_gram || 0,
    purity: product.purity || "",
    making_charges: product.making_charges || 0,
    description: product.description || "",
    low_stock_threshold: product.low_stock_threshold,
    created_at: new Date(product.created_at).toLocaleDateString(),
  }
}

export const formatStockMovementForExport = (movement: any): StockMovementExportData => {
  return {
    product_name: movement.products?.name || "",
    movement_type: movement.movement_type,
    quantity: movement.quantity,
    unit: movement.products?.unit || "",
    reference_number: movement.reference_number || "",
    notes: movement.notes || "",
    created_at: new Date(movement.created_at).toLocaleDateString(),
    created_by: movement.created_by || "",
  }
}
