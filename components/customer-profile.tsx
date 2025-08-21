"use client"

import { useState, useEffect } from "react"
// Supabase removed; using localStorage instead
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, User, Phone, Mail, MapPin, Calendar, Receipt, TrendingUp } from "lucide-react"
import Link from "next/link"

interface Customer {
  id: string
  name: string
  phone?: string
  email?: string
  address?: string
  gst_number?: string
  created_at: string
  updated_at: string
}

interface Invoice {
  id: string
  customer_id: string
  invoice_number: string
  invoice_date: string
  total_amount: number
  payment_status: string
  created_at: string
}

interface CustomerStats {
  totalPurchases: number
  totalSpent: number
  averageOrderValue: number
  lastPurchase?: string
}

interface CustomerProfileProps {
  customerId: string
}

export function CustomerProfile({ customerId }: CustomerProfileProps) {
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [stats, setStats] = useState<CustomerStats>({
    totalPurchases: 0,
    totalSpent: 0,
    averageOrderValue: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchCustomerData()
  }, [customerId])

  const fetchCustomerData = () => {
    setIsLoading(true)
    try {
      // Get customers and invoices from localStorage (JSON)
      const customersRaw = localStorage.getItem("customers")
      const invoicesRaw = localStorage.getItem("invoices")
      let customers: Customer[] = []
      let invoicesAll: Invoice[] = []
      if (customersRaw) {
        customers = JSON.parse(customersRaw)
      } else {
        localStorage.setItem("customers", JSON.stringify([]))
      }
      if (invoicesRaw) {
        invoicesAll = JSON.parse(invoicesRaw)
      } else {
        localStorage.setItem("invoices", JSON.stringify([]))
      }
      const customerData = customers.find((c) => c.id === customerId) || null
      const invoicesData = invoicesAll.filter((inv) => inv.customer_id === customerId)
      setCustomer(customerData)
      setInvoices(invoicesData)
      // Calculate stats
      if (invoicesData && invoicesData.length > 0) {
        const totalSpent = invoicesData.reduce((sum, invoice) => sum + invoice.total_amount, 0)
        const totalPurchases = invoicesData.length
        const averageOrderValue = totalSpent / totalPurchases
        const lastPurchase = invoicesData[0]?.invoice_date
        setStats({
          totalPurchases,
          totalSpent,
          averageOrderValue,
          lastPurchase,
        })
      } else {
        setStats({
          totalPurchases: 0,
          totalSpent: 0,
          averageOrderValue: 0,
        })
      }
    } catch (error) {
      setCustomer(null)
      setInvoices([])
      setStats({ totalPurchases: 0, totalSpent: 0, averageOrderValue: 0 })
      console.error("Error fetching customer data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-600 mx-auto"></div>
          <p className="mt-2 text-slate-600">Loading customer profile...</p>
        </div>
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-slate-600">Customer not found</p>
          <Button asChild className="mt-4">
            <Link href="/customers">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Customers
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-800">Paid</Badge>
      case "partial":
        return <Badge className="bg-orange-100 text-orange-800">Partial</Badge>
      default:
        return <Badge className="bg-red-100 text-red-800">Pending</Badge>
    }
  }

  return (
  <div className="h-full flex flex-col bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/customers">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-playfair font-semibold text-slate-800">{customer.name}</h1>
              <p className="text-sm text-slate-600">Customer Profile</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Customer Info Card */}
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center mr-4">
                  <User className="w-6 h-6 text-white" />
                </div>
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-slate-600">
                    <User className="w-4 h-4 mr-2" />
                    Full Name
                  </div>
                  <p className="font-medium">{customer.name}</p>
                </div>

                {customer.phone && (
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-slate-600">
                      <Phone className="w-4 h-4 mr-2" />
                      Phone
                    </div>
                    <p className="font-medium">{customer.phone}</p>
                  </div>
                )}

                {customer.email && (
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-slate-600">
                      <Mail className="w-4 h-4 mr-2" />
                      Email
                    </div>
                    <p className="font-medium">{customer.email}</p>
                  </div>
                )}

                {customer.address && (
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-slate-600">
                      <MapPin className="w-4 h-4 mr-2" />
                      Address
                    </div>
                    <p className="font-medium">{customer.address}</p>
                  </div>
                )}

                {customer.gst_number && (
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-slate-600">
                      <Receipt className="w-4 h-4 mr-2" />
                      GST Number
                    </div>
                    <p className="font-medium">{customer.gst_number}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center text-sm text-slate-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    Customer Since
                  </div>
                  <p className="font-medium">{new Date(customer.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Purchases</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalPurchases}</div>
                <p className="text-xs text-muted-foreground">Completed orders</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹{stats.totalSpent.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">Lifetime value</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Order</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹{stats.averageOrderValue.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">Per transaction</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Last Purchase</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.lastPurchase ? new Date(stats.lastPurchase).toLocaleDateString() : "Never"}
                </div>
                <p className="text-xs text-muted-foreground">Most recent order</p>
              </CardContent>
            </Card>
          </div>

          {/* Purchase History */}
          <Card>
            <CardHeader>
              <CardTitle>Purchase History</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Customer Info Summary at the top of Purchase History */}
              <div className="mb-6 p-4 bg-slate-100 rounded-lg flex flex-wrap gap-6 items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold">{customer.name}</span>
                </div>
                {customer.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-500" />
                    <span>{customer.phone}</span>
                  </div>
                )}
                {customer.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-500" />
                    <span>{customer.email}</span>
                  </div>
                )}
                {customer.address && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-500" />
                    <span>{customer.address}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <span>Customer Since: {new Date(customer.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="space-y-4">
                {invoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center">
                        <Receipt className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-medium text-slate-900">{invoice.invoice_number}</h3>
                        <p className="text-sm text-slate-600">{new Date(invoice.invoice_date).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-lg font-semibold">₹{invoice.total_amount.toFixed(2)}</div>
                        <div className="text-xs text-slate-500">
                          {new Date(invoice.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      {getPaymentStatusBadge(invoice.payment_status)}
                    </div>
                  </div>
                ))}

                {invoices.length === 0 && (
                  <div className="text-center py-12 text-slate-500">
                    <Receipt className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No purchase history found</p>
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
