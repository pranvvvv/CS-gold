"use client"

import { useState } from "react"
import ExcelJS from "exceljs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Plus, Trash2, Calculator, Save, PrinterIcon as Print } from "lucide-react"
import { CustomerSelector } from "@/components/customer-selector"
import { exportInvoiceToPDF, formatInvoiceForExport } from "@/lib/export-utils"

interface Customer {
  id: string
  name: string
  phone?: string
  email?: string
  address?: string
  gst_number?: string
}

interface Product {
  id: string
  name: string
  category_id: string
  hsn_code?: string
  unit: string
}

interface InvoiceItem {
  id: string
  product_id?: string
  description: string
  quantity: number
  unit: string
  purity?: number
  gross_weight?: number
  net_weight?: number
  wastage_percentage: number
  wastage_weight: number
  making_charges: number
  rate_per_unit: number
  amount: number
  hsn_code?: string
  tax_rate: number
  tax_amount: number
}

export function InvoiceCreator() {
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0])
  const [items, setItems] = useState<InvoiceItem[]>([])
  const [notes, setNotes] = useState("")
  const [paymentStatus, setPaymentStatus] = useState<string>("pending")
  const [isLoading, setIsLoading] = useState(false)

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Math.random().toString(36).substr(2, 9),
      description: "",
      quantity: 0,
      unit: "grams",
      purity: 22.0,
      gross_weight: 0,
      net_weight: 0,
      wastage_percentage: 0,
      wastage_weight: 0,
      making_charges: 0,
      rate_per_unit: 0,
      amount: 0,
      hsn_code: "",
      tax_rate: 3,
      tax_amount: 0,
    }
    setItems([...items, newItem])
  }

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id))
  }

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value }

          // Auto-calculate fields
          if (field === "gross_weight" || field === "wastage_percentage") {
            const grossWeight = field === "gross_weight" ? value : updatedItem.gross_weight || 0
            const wastagePercentage = field === "wastage_percentage" ? value : updatedItem.wastage_percentage || 0
            updatedItem.wastage_weight = (grossWeight * wastagePercentage) / 100
            updatedItem.net_weight = grossWeight - updatedItem.wastage_weight
            updatedItem.quantity = updatedItem.net_weight
          }

          // Calculate amount
          const baseAmount = (updatedItem.quantity || 0) * (updatedItem.rate_per_unit || 0)
          const totalAmount = baseAmount + (updatedItem.making_charges || 0)
          updatedItem.amount = totalAmount
          updatedItem.tax_amount = (totalAmount * (updatedItem.tax_rate || 0)) / 100

          return updatedItem
        }
        return item
      }),
    )
  }

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0)
    const totalTax = items.reduce((sum, item) => sum + item.tax_amount, 0)
    const total = subtotal + totalTax

    return { subtotal, totalTax, total }
  }

  const saveInvoice = async () => {
    if (!customer || items.length === 0) {
      alert("Please select a customer and add at least one item")
      return
    }

    setIsLoading(true)
    try {
      const { subtotal, totalTax, total } = calculateTotals()
      const invoiceNumber = `INV-${Date.now()}`
      const now = new Date()

      // Save invoice to localStorage, add id and customer_id for compatibility
      const invoiceData = {
        id: Math.random().toString(36).substr(2, 9),
        customer_id: customer.id,
        invoice_number: invoiceNumber,
        customer, // keep full customer for legacy/exports
        items,
        invoice_date: invoiceDate,
        created_at: now.toISOString(),
        notes,
        subtotal,
        cgst: totalTax / 2,
        sgst: totalTax / 2,
        total_tax: totalTax,
        total_amount: total,
        payment_status: paymentStatus,
      }
      const invoices = JSON.parse(localStorage.getItem("invoices") || "[]")
      localStorage.setItem("invoices", JSON.stringify([invoiceData, ...invoices]))

      // Create a new workbook and worksheet
      const workbook = new ExcelJS.Workbook()
      const worksheet = workbook.addWorksheet("Invoice")

      // Add invoice details
      worksheet.addRow(["Invoice Number", invoiceNumber])
      worksheet.addRow(["Customer Name", customer.name])
      worksheet.addRow(["Customer Phone", customer.phone || ""]) 
      worksheet.addRow(["Customer Email", customer.email || ""]) 
      worksheet.addRow(["Customer Address", customer.address || ""]) 
      worksheet.addRow(["Invoice Date", invoiceDate])
      worksheet.addRow(["Created At", now.toLocaleString()])
      worksheet.addRow(["Notes", notes])
      worksheet.addRow(["Subtotal", subtotal])
      worksheet.addRow(["CGST", totalTax / 2])
      worksheet.addRow(["SGST", totalTax / 2])
      worksheet.addRow(["Total Tax", totalTax])
      worksheet.addRow(["Total Amount", total])
      worksheet.addRow([])
      worksheet.addRow(["Invoice Items"])

      // Add items header
      worksheet.addRow([
        "Description", "HSN Code", "Quantity", "Unit", "Purity", "Gross Weight", "Net Weight", "Wastage %", "Wastage Weight", "Making Charges", "Rate/Unit", "Amount", "Tax Rate", "Tax Amount"
      ])

      // Add each item
      items.forEach(item => {
        worksheet.addRow([
          item.description,
          item.hsn_code || "",
          item.quantity,
          item.unit,
          item.purity || "",
          item.gross_weight || "",
          item.net_weight || "",
          item.wastage_percentage,
          item.wastage_weight,
          item.making_charges,
          item.rate_per_unit,
          item.amount,
          item.tax_rate,
          item.tax_amount
        ])
      })

      // Generate and download Excel file
      const buffer = await workbook.xlsx.writeBuffer()
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${invoiceNumber}.xlsx`
      document.body.appendChild(a)
      a.click()
      setTimeout(() => {
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
      }, 100)

      alert(`Invoice ${invoiceNumber} saved as Excel file!`)

      // Reset form
  setCustomer(null)
  setItems([])
  setNotes("")
  setPaymentStatus("pending")
    } catch (error) {
      console.error("Error saving invoice:", error)
      alert("Error saving invoice. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const previewInvoice = () => {
    if (!customer || items.length === 0) {
      alert("Please select a customer and add at least one item")
      return
    }

    const { subtotal, totalTax, total } = calculateTotals()
    const invoiceData = formatInvoiceForExport({
      invoice_number: `PREVIEW-${Date.now()}`,
      created_at: invoiceDate,
      customers: customer,
      invoice_items: items.map((item) => ({
        description: item.description,
        hsn_code: item.hsn_code || "",
        quantity: item.quantity,
        gross_weight: item.gross_weight || 0,
        net_weight: item.net_weight || 0,
        wastage_percent: item.wastage_percentage,
        purity: item.purity?.toString() || "",
        rate_per_gram: item.rate_per_unit,
        making_charges: item.making_charges,
        subtotal: item.amount,
      })),
      subtotal,
      cgst: totalTax / 2,
      sgst: totalTax / 2,
      igst: 0,
      total_amount: total,
      payment_status: "pending",
      payment_method: "",
    })

    exportInvoiceToPDF(invoiceData)
  }

  const { subtotal, totalTax, total } = calculateTotals()

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-playfair font-semibold text-slate-800">Create Invoice</h1>
            <p className="text-sm text-slate-600">Generate a new sales invoice</p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" size="sm" onClick={previewInvoice}>
              <Print className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button onClick={saveInvoice} disabled={isLoading} size="sm">
              <Save className="w-4 h-4 mr-2" />
              {isLoading ? "Saving..." : "Save Invoice"}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Customer & Date */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Customer Information</CardTitle>
              </CardHeader>
              <CardContent>
                <CustomerSelector onCustomerSelect={setCustomer} selectedCustomer={customer} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Invoice Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="invoiceDate">Invoice Date</Label>
                  <Input
                    id="invoiceDate"
                    type="date"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="paymentStatus">Payment Status</Label>
                  <Select value={paymentStatus} onValueChange={setPaymentStatus}>
                    <SelectTrigger className="bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="done">Done</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Items */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Invoice Items</CardTitle>
                <Button onClick={addItem} size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item, index) => (
                  <div key={item.id} className="border border-slate-200 rounded-lg p-4 space-y-4">

                    <div className="flex items-center justify-between gap-2">
                      <Input
                        className="w-full max-w-xs"
                        value={item.description}
                        onChange={(e) => updateItem(item.id, "description", e.target.value)}
                        placeholder="Enter item name "
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(item.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="lg:col-span-2">
                        <Label>Description</Label>
                        <Input
                          value={item.description}
                          onChange={(e) => updateItem(item.id, "description", e.target.value)}
                          placeholder="Item description"
                        />
                      </div>

                      <div>
                        <Label>HSN Code</Label>
                        <Input
                          value={item.hsn_code || ""}
                          onChange={(e) => updateItem(item.id, "hsn_code", e.target.value)}
                          placeholder="HSN Code"
                        />
                      </div>

                      <div>
                        <Label>Unit</Label>
                        <Select value={item.unit} onValueChange={(value) => updateItem(item.id, "unit", value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="grams">Grams</SelectItem>
                            <SelectItem value="pieces">Pieces</SelectItem>
                            <SelectItem value="sets">Sets</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Weight and Purity Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                      <div>
                        <Label>Purity (K)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.purity || ""}
                          onChange={(e) => updateItem(item.id, "purity", Number.parseFloat(e.target.value) || 0)}
                          placeholder="22.00"
                        />
                      </div>

                      <div>
                        <Label>Gross Weight (g)</Label>
                        <Input
                          type="number"
                          step="0.001"
                          value={item.gross_weight || ""}
                          onChange={(e) => updateItem(item.id, "gross_weight", Number.parseFloat(e.target.value) || 0)}
                          placeholder="0.000"
                        />
                      </div>

                      <div>
                        <Label>Wastage (%)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.wastage_percentage}
                          onChange={(e) =>
                            updateItem(item.id, "wastage_percentage", Number.parseFloat(e.target.value) || 0)
                          }
                          placeholder="0.00"
                        />
                      </div>

                      <div>
                        <Label>Wastage Weight (g)</Label>
                        <Input
                          type="number"
                          step="0.001"
                          value={item.wastage_weight}
                          onChange={(e) => updateItem(item.id, "wastage_weight", Number.parseFloat(e.target.value) || 0)}
                          placeholder="0.000"
                        />
                      </div>

                      <div>
                        <Label>Net Weight (g)</Label>
                        <Input
                          type="number"
                          step="0.001"
                          value={item.net_weight?.toFixed(3) || "0.000"}
                          readOnly
                          className="bg-slate-50"
                        />
                      </div>
                    </div>

                    {/* Pricing Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                      <div>
                        <Label>Rate per {item.unit}</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.rate_per_unit}
                          onChange={(e) => updateItem(item.id, "rate_per_unit", Number.parseFloat(e.target.value) || 0)}
                          placeholder="0.00"
                        />
                      </div>

                      <div>
                        <Label>Making Charges</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.making_charges}
                          onChange={(e) =>
                            updateItem(item.id, "making_charges", Number.parseFloat(e.target.value) || 0)
                          }
                          placeholder="0.00"
                        />
                      </div>

                      <div>
                        <Label>Tax Rate (%)</Label>
                        <Select
                          value={item.tax_rate.toString()}
                          onValueChange={(value) => updateItem(item.id, "tax_rate", Number.parseFloat(value))}
                        >
                          <SelectTrigger className="bg-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0">0%</SelectItem>
                            <SelectItem value="3">3%</SelectItem>
                            <SelectItem value="5">5%</SelectItem>
                            <SelectItem value="12">12%</SelectItem>
                            <SelectItem value="18">18%</SelectItem>
                            <SelectItem value="28">28%</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Tax Amount</Label>
                        <Input type="number" value={item.tax_amount.toFixed(2)} readOnly className="bg-slate-50" />
                      </div>

                      <div>
                        <Label>Total Amount</Label>
                        <Input
                          type="number"
                          value={item.amount.toFixed(2)}
                          readOnly
                          className="bg-slate-50 font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {items.length === 0 && (
                  <div className="text-center py-12 text-slate-500">
                    <Calculator className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No items added yet. Click "Add Item" to get started.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Notes and Totals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Additional notes or terms..."
                  rows={4}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Invoice Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>CGST:</span>
                  <span>₹{(totalTax / 2).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>SGST:</span>
                  <span>₹{(totalTax / 2).toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total:</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
