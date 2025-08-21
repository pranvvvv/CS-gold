"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Filter, Receipt } from "lucide-react"
import Link from "next/link"
import { ExportButton } from "@/components/export-button"
import { exportToCSV, exportToExcel, exportReportToPDF } from "@/lib/export-utils"

interface SalesReport {
  id: string
  invoice_number: string
  customer_name: string
  invoice_date: string
  subtotal: number
  cgst_amount: number
  sgst_amount: number
  total_amount: number
  payment_status: string
  items_count: number
}

interface SalesSummary {
  totalSales: number
  totalRevenue: number
  totalTax: number
  averageOrderValue: number
}

export function SalesReports() {
  const [reports, setReports] = useState<SalesReport[]>([])
  const [summary, setSummary] = useState<SalesSummary>({
    totalSales: 0,
    totalRevenue: 0,
    totalTax: 0,
    averageOrderValue: 0,
  })
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Set default date range (last 30 days)
    const end = new Date()
    const start = new Date()
    start.setDate(end.getDate() - 30)

    setStartDate(start.toISOString().split("T")[0])
    setEndDate(end.toISOString().split("T")[0])
  }, [])

  useEffect(() => {
    if (startDate && endDate) {
      fetchSalesReports()
    }
  }, [startDate, endDate])

  const fetchSalesReports = () => {
    setIsLoading(true)
    try {
      // Fetch invoices from localStorage
      const allInvoices = JSON.parse(localStorage.getItem("invoices") || "[]")
      // Filter by date range
      const invoices = allInvoices.filter((inv: any) => {
        const invDate = new Date(inv.invoice_date)
        return invDate >= new Date(startDate) && invDate <= new Date(endDate)
      })

      const salesReports: SalesReport[] = invoices.map((invoice: any, idx: number) => ({
        id: invoice.invoice_number || `local-${idx}`,
        invoice_number: invoice.invoice_number,
        customer_name: invoice.customer?.name || "Walk-in Customer",
        invoice_date: invoice.invoice_date,
        subtotal: invoice.subtotal || 0,
        cgst_amount: invoice.cgst || 0,
        sgst_amount: invoice.sgst || 0,
        total_amount: invoice.total_amount || 0,
        payment_status: invoice.payment_status || "pending",
        items_count: (invoice.items && invoice.items.length) || 0,
      }))

      setReports(salesReports)

      // Calculate summary
      const totalSales = salesReports.length
      const totalRevenue = salesReports.reduce((sum, report) => sum + report.total_amount, 0)
      const totalTax = salesReports.reduce((sum, report) => sum + report.cgst_amount + report.sgst_amount, 0)
      const averageOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0

      setSummary({
        totalSales,
        totalRevenue,
        totalTax,
        averageOrderValue,
      })
    } catch (error) {
      console.error("Error fetching sales reports:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "done":
        return <Badge className="bg-green-100 text-green-800">Done</Badge>
      case "pending":
      default:
        return <Badge className="bg-red-100 text-red-800">Pending</Badge>
    }
  }

  const formatCurrency = (amount: number) => `₹${amount.toFixed(2)}`

  const handleExport = async (format: "csv" | "excel" | "pdf") => {
    if (reports.length === 0) {
      alert("No data to export")
      return
    }

    try {
      if (format === "pdf") {
        const columns = ["Invoice Number", "Customer", "Date", "Items", "Subtotal", "Tax", "Total", "Status"]
        const data = reports.map((report) => ({
          "Invoice Number": report.invoice_number,
          Customer: report.customer_name,
          Date: new Date(report.invoice_date).toLocaleDateString(),
          Items: report.items_count.toString(),
          Subtotal: `₹${report.subtotal.toFixed(2)}`,
          Tax: `₹${(report.cgst_amount + report.sgst_amount).toFixed(2)}`,
          Total: `₹${report.total_amount.toFixed(2)}`,
          Status: report.payment_status,
        }))
        exportReportToPDF("Sales Report", data, columns)
      } else {
        const exportData = reports.map((report) => ({
          invoice_number: report.invoice_number,
          customer_name: report.customer_name,
          invoice_date: new Date(report.invoice_date).toLocaleDateString(),
          items_count: report.items_count,
          subtotal: report.subtotal,
          cgst_amount: report.cgst_amount,
          sgst_amount: report.sgst_amount,
          total_amount: report.total_amount,
          payment_status: report.payment_status,
        }))

        if (format === "csv") {
          exportToCSV(exportData, `sales-report-${startDate}-to-${endDate}`)
        } else {
          exportToExcel(exportData, `sales-report-${startDate}-to-${endDate}`)
        }
      }
    } catch (error) {
      console.error("Export failed:", error)
      alert("Export failed. Please try again.")
    }
  }

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/reports">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-playfair font-semibold text-slate-800">Sales Reports</h1>
              <p className="text-sm text-slate-600">Detailed sales analytics and performance</p>
            </div>
          </div>
          <ExportButton onExport={handleExport} disabled={reports.length === 0} showPDF={true} />
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Filter className="w-5 h-5 mr-2" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <Input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
                <div className="flex items-end">
                  <Button onClick={fetchSalesReports} disabled={isLoading}>
                    {isLoading ? "Loading..." : "Apply Filters"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary.totalSales}</div>
                <p className="text-xs text-muted-foreground">Number of transactions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(summary.totalRevenue)}</div>
                <p className="text-xs text-muted-foreground">Gross sales amount</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Tax</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(summary.totalTax)}</div>
                <p className="text-xs text-muted-foreground">CGST + SGST collected</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Order</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(summary.averageOrderValue)}</div>
                <p className="text-xs text-muted-foreground">Per transaction</p>
              </CardContent>
            </Card>
          </div>

          {/* Sales Table */}
          <Card>
            <CardHeader>
              <CardTitle>Sales Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center">
                        <Receipt className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-medium text-slate-900">{report.invoice_number}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-sm text-slate-600">{report.customer_name}</span>
                          <span className="text-xs text-slate-500">•</span>
                          <span className="text-xs text-slate-500">{report.items_count} items</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-6">
                      <div className="text-right">
                        <div className="text-lg font-semibold">{formatCurrency(report.total_amount)}</div>
                        <div className="text-xs text-slate-500">
                          Tax: {formatCurrency(report.cgst_amount + report.sgst_amount)}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-medium">{new Date(report.invoice_date).toLocaleDateString()}</div>
                        <div className="mt-1">{getPaymentStatusBadge(report.payment_status)}</div>
                      </div>
                    </div>
                  </div>
                ))}

                {reports.length === 0 && !isLoading && (
                  <div className="text-center py-12 text-slate-500">
                    <Receipt className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No sales data found for the selected period</p>
                  </div>
                )}

                {isLoading && (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-600 mx-auto"></div>
                    <p className="mt-2 text-slate-600">Loading sales reports...</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
