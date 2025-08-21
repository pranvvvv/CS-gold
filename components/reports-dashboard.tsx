"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  Users,
  Receipt,
  FileText,
  Download,
} from "lucide-react"
import Link from "next/link"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

interface DashboardStats {
  totalRevenue: number
  totalOrders: number
  totalCustomers: number
  totalProducts: number
  revenueGrowth: number
  ordersGrowth: number
  customersGrowth: number
  productsGrowth: number
}

interface SalesData {
  date: string
  revenue: number
  orders: number
}

interface TopProduct {
  name: string
  quantity: number
  revenue: number
}

interface CategoryData {
  name: string
  value: number
  color: string
}

export function ReportsDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    revenueGrowth: 0,
    ordersGrowth: 0,
    customersGrowth: 0,
    productsGrowth: 0,
  })
  const [salesData, setSalesData] = useState<SalesData[]>([])
  const [topProducts, setTopProducts] = useState<TopProduct[]>([])
  const [categoryData, setCategoryData] = useState<CategoryData[]>([])
  const [dateRange, setDateRange] = useState("30")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchReportsData()
  }, [dateRange])

  const fetchReportsData = () => {
    setIsLoading(true)
    try {
      const endDate = new Date()
      const startDate = new Date()
      startDate.setDate(endDate.getDate() - Number.parseInt(dateRange))

      // Fetch invoices from localStorage
      const allInvoices: any[] = JSON.parse(localStorage.getItem("invoices") || "[]")
      // Filter by date range
      const invoices: any[] = allInvoices.filter((inv: any) => {
        const invDate = new Date(inv.invoice_date)
        return invDate >= startDate && invDate <= endDate
      })

      // Fetch customers from localStorage
      const customers: any[] = JSON.parse(localStorage.getItem("customers") || "[]")
  // Fetch products from localStorage
  const products: any[] = JSON.parse(localStorage.getItem("products") || "[]")

      // Calculate stats
      const totalRevenue = invoices.reduce((sum: number, invoice: any) => sum + (invoice.total_amount || 0), 0)
      const totalOrders = invoices.length
      const totalCustomers = customers.length
      const totalProducts = products.length

      // Calculate growth (mock data for now)
      setStats({
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalProducts,
        revenueGrowth: 12.5,
        ordersGrowth: 8.3,
        customersGrowth: 15.2,
        productsGrowth: 5.1,
      })

      // Process sales data for chart
      const salesByDate = invoices.reduce((acc: Record<string, SalesData>, invoice: any) => {
        const date = invoice.invoice_date
        if (!acc[date]) {
          acc[date] = { date, revenue: 0, orders: 0 }
        }
        acc[date].revenue += invoice.total_amount || 0
        acc[date].orders += 1
        return acc
      }, {} as Record<string, SalesData>)
      setSalesData(Object.values(salesByDate).sort((a, b) => (a as SalesData).date.localeCompare((b as SalesData).date)) as SalesData[])

      // Process top products (if product info is available in items)
      const productSales = invoices.flatMap((invoice: any) =>
        (invoice.items || []).map((item: any) => ({
          name: item.description,
          quantity: item.quantity,
          revenue: item.amount,
        }))
      )
      const productTotals = productSales.reduce((acc: Record<string, TopProduct>, item: any) => {
        if (!acc[item.name]) {
          acc[item.name] = { name: item.name, quantity: 0, revenue: 0 }
        }
        acc[item.name].quantity += item.quantity
        acc[item.name].revenue += item.revenue
        return acc
      }, {} as Record<string, TopProduct>)
      setTopProducts(
        Object.values(productTotals).sort((a, b) => (b as TopProduct).revenue - (a as TopProduct).revenue).slice(0, 5) as TopProduct[]
      )

      // Process category data using product category from products
      const productCategoryMap = products.reduce((acc: Record<string, string>, p: any) => {
        acc[p.name] = p.category || "Uncategorized"
        return acc
      }, {} as Record<string, string>)
      const categoryTotals = invoices.flatMap((invoice: any) =>
        (invoice.items || []).map((item: any) => ({
          category: productCategoryMap[item.description] || "Uncategorized",
          revenue: item.amount,
        }))
      )
      const categoryRevenue = categoryTotals.reduce((acc: Record<string, number>, item: any) => {
        acc[item.category] = (acc[item.category] || 0) + item.revenue
        return acc
      }, {} as Record<string, number>)
      const colors = ["#D4AF37", "#2C3E50", "#E8F4FD", "#059669", "#D97706"]
      setCategoryData(
        Object.entries(categoryRevenue).map(([name, value], index) => ({
          name,
          value: value as number,
          color: colors[index % colors.length],
        })) as CategoryData[]
      )
    } catch (error) {
      console.error("Error fetching reports data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (amount: number) => `₹${amount.toFixed(2)}`

  const getGrowthBadge = (growth: number) => {
    if (growth > 0) {
      return (
        <Badge className="bg-green-100 text-green-800">
          <TrendingUp className="w-3 h-3 mr-1" />+{growth}%
        </Badge>
      )
    } else if (growth < 0) {
      return (
        <Badge className="bg-red-100 text-red-800">
          <TrendingDown className="w-3 h-3 mr-1" />
          {growth}%
        </Badge>
      )
    }
    return <Badge variant="secondary">0%</Badge>
  }

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-playfair font-semibold text-slate-800">Reports & Analytics</h1>
            <p className="text-sm text-slate-600">Business insights and performance metrics</p>
          </div>
          <div className="flex items-center space-x-3">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
                <div className="flex items-center space-x-2 mt-1">
                  {getGrowthBadge(stats.revenueGrowth)}
                  <span className="text-xs text-muted-foreground">vs previous period</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalOrders}</div>
                <div className="flex items-center space-x-2 mt-1">
                  {getGrowthBadge(stats.ordersGrowth)}
                  <span className="text-xs text-muted-foreground">vs previous period</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalCustomers}</div>
                <div className="flex items-center space-x-2 mt-1">
                  {getGrowthBadge(stats.customersGrowth)}
                  <span className="text-xs text-muted-foreground">vs previous period</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalProducts}</div>
                <div className="flex items-center space-x-2 mt-1">
                  {getGrowthBadge(stats.productsGrowth)}
                  <span className="text-xs text-muted-foreground">vs previous period</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sales Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Sales Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip
                        formatter={(value, name) => [
                          name === "revenue" ? formatCurrency(value as number) : value,
                          name === "revenue" ? "Revenue" : "Orders",
                        ]}
                      />
                      <Line type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Category Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Sales by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topProducts.map((product, index) => (
                  <div
                    key={product.name}
                    className="flex items-center justify-between p-4 border border-slate-200 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-white">{index + 1}</span>
                      </div>
                      <div>
                        <h3 className="font-medium text-slate-900">{product.name}</h3>
                        <p className="text-sm text-slate-600">Quantity sold: {product.quantity}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold">{formatCurrency(product.revenue)}</div>
                      <div className="text-xs text-slate-500">Revenue</div>
                    </div>
                  </div>
                ))}

                {topProducts.length === 0 && (
                  <div className="text-center py-12 text-slate-500">
                    <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No sales data available</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <Link href="/reports/sales" className="block">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
                      <BarChart3 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-medium text-slate-900">Sales Reports</h3>
                      <p className="text-sm text-slate-600">Detailed sales analytics</p>
                    </div>
                  </div>
                </Link>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <Link href="/reports/inventory" className="block">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center">
                      <Package className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-medium text-slate-900">Inventory Reports</h3>
                      <p className="text-sm text-slate-600">Stock levels and movements</p>
                    </div>
                  </div>
                </Link>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900">Financial Reports</h3>
                    <p className="text-sm text-slate-600">Revenue and tax summaries</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
