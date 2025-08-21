"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Package, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react"
import Link from "next/link"
import { ExportButton } from "@/components/export-button"
import { exportToCSV, exportToExcel, exportReportToPDF } from "@/lib/export-utils"

interface InventoryReport {
  id: string
  name: string
  category: string
  current_stock: number
  min_stock_level: number
  unit: string
  stock_status: "low" | "normal" | "high"
  last_movement?: string
  movement_type?: string
}

interface StockMovementReport {
  id: string
  product_name: string
  movement_type: string
  quantity: number
  reference_type?: string
  created_at: string
  notes?: string
}

interface InventorySummary {
  totalProducts: number
  lowStockItems: number
  outOfStockItems: number
  totalStockValue: number
}

export function InventoryReports() {
  const [inventoryReports, setInventoryReports] = useState<InventoryReport[]>([])
  const [movementReports, setMovementReports] = useState<StockMovementReport[]>([])
  const [summary, setSummary] = useState<InventorySummary>({
    totalProducts: 0,
    lowStockItems: 0,
    outOfStockItems: 0,
    totalStockValue: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchInventoryReports()
  }, [])

  const fetchInventoryReports = () => {
    setIsLoading(true)
    try {
      // Fetch products from localStorage
      const products = JSON.parse(localStorage.getItem("products") || "[]")
      // Fetch recent stock movements (not migrated here, so leave as empty for now)
  const movements: any[] = []
      // Process inventory reports
      const inventoryData: InventoryReport[] =
        products?.map((product: any) => {
          let stockStatus: "low" | "normal" | "high" = "normal"
          if (product.current_stock <= 0) {
            stockStatus = "low"
          } else if (product.current_stock <= product.min_stock_level) {
            stockStatus = "low"
          } else if (product.current_stock > product.min_stock_level * 3) {
            stockStatus = "high"
          }
          // Find latest movement for this product (not implemented)
          return {
            id: product.id,
            name: product.name,
            category: product.category || "Uncategorized",
            current_stock: product.current_stock,
            min_stock_level: product.min_stock_level,
            unit: product.unit,
            stock_status: stockStatus,
            last_movement: undefined,
            movement_type: undefined,
          }
        }) || []
      setInventoryReports(inventoryData)

      // Process movement reports
      const movementData: StockMovementReport[] =
        movements?.map((movement) => ({
          id: movement.id,
          product_name: movement.products?.name || "Unknown Product",
          movement_type: movement.movement_type,
          quantity: movement.quantity,
          reference_type: movement.reference_type,
          created_at: movement.created_at,
          notes: movement.notes,
        })) || []

      setMovementReports(movementData)

      // Calculate summary
      const totalProducts = inventoryData.length
      const lowStockItems = inventoryData.filter((item) => item.stock_status === "low").length
      const outOfStockItems = inventoryData.filter((item) => item.current_stock <= 0).length

      setSummary({
        totalProducts,
        lowStockItems,
        outOfStockItems,
        totalStockValue: 0, // Would need pricing data to calculate
      })
    } catch (error) {
      console.error("Error fetching inventory reports:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStockStatusBadge = (status: "low" | "normal" | "high", currentStock: number) => {
    if (currentStock <= 0) {
      return <Badge variant="destructive">Out of Stock</Badge>
    }

    switch (status) {
      case "low":
        return <Badge className="bg-orange-100 text-orange-800">Low Stock</Badge>
      case "high":
        return <Badge className="bg-blue-100 text-blue-800">High Stock</Badge>
      default:
        return <Badge className="bg-green-100 text-green-800">Normal</Badge>
    }
  }

  const getMovementIcon = (type: string) => {
    switch (type) {
      case "in":
        return <TrendingUp className="w-4 h-4 text-green-600" />
      case "out":
        return <TrendingDown className="w-4 h-4 text-red-600" />
      default:
        return <Package className="w-4 h-4 text-blue-600" />
    }
  }

  const getMovementBadge = (type: string) => {
    switch (type) {
      case "in":
        return <Badge className="bg-green-100 text-green-800">Stock In</Badge>
      case "out":
        return <Badge className="bg-red-100 text-red-800">Stock Out</Badge>
      default:
        return <Badge className="bg-blue-100 text-blue-800">Adjustment</Badge>
    }
  }

  const handleExport = async (format: "csv" | "excel" | "pdf") => {
    if (inventoryReports.length === 0) {
      alert("No data to export")
      return
    }

    try {
      if (format === "pdf") {
        const columns = ["Product Name", "Category", "Current Stock", "Unit", "Min Level", "Status", "Last Movement"]
        const data = inventoryReports.map((item) => ({
          "Product Name": item.name,
          Category: item.category,
          "Current Stock": `${item.current_stock} ${item.unit}`,
          Unit: item.unit,
          "Min Level": `${item.min_stock_level} ${item.unit}`,
          Status:
            item.current_stock <= 0
              ? "Out of Stock"
              : item.stock_status === "low"
                ? "Low Stock"
                : item.stock_status === "high"
                  ? "High Stock"
                  : "Normal",
          "Last Movement": item.last_movement ? new Date(item.last_movement).toLocaleDateString() : "N/A",
        }))
        exportReportToPDF("Inventory Report", data, columns)
      } else {
        const exportData = inventoryReports.map((item) => ({
          name: item.name,
          category: item.category,
          current_stock: item.current_stock,
          unit: item.unit,
          min_stock_level: item.min_stock_level,
          stock_status: item.stock_status,
          last_movement: item.last_movement ? new Date(item.last_movement).toLocaleDateString() : "",
          movement_type: item.movement_type || "",
        }))

        if (format === "csv") {
          exportToCSV(exportData, "inventory-report")
        } else {
          exportToExcel(exportData, "inventory-report")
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
              <h1 className="text-2xl font-playfair font-semibold text-slate-800">Inventory Reports</h1>
              <p className="text-sm text-slate-600">Stock levels, movements, and inventory analytics</p>
            </div>
          </div>
          <ExportButton onExport={handleExport} disabled={inventoryReports.length === 0} showPDF={true} />
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary.totalProducts}</div>
                <p className="text-xs text-muted-foreground">Active inventory items</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{summary.lowStockItems}</div>
                <p className="text-xs text-muted-foreground">Need attention</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{summary.outOfStockItems}</div>
                <p className="text-xs text-muted-foreground">Immediate reorder</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Stock Value</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹{summary.totalStockValue.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">Total inventory value</p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="stock-levels" className="space-y-4">
            <TabsList>
              <TabsTrigger value="stock-levels">Stock Levels</TabsTrigger>
              <TabsTrigger value="movements">Stock Movements</TabsTrigger>
              <TabsTrigger value="alerts">Stock Alerts</TabsTrigger>
            </TabsList>

            <TabsContent value="stock-levels" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Current Stock Levels</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {inventoryReports.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h3 className="font-medium text-slate-900">{item.name}</h3>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant="secondary" className="text-xs">
                                {item.category}
                              </Badge>
                              {item.last_movement && (
                                <span className="text-xs text-slate-500">
                                  Last: {new Date(item.last_movement).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-6">
                          <div className="text-right">
                            <div className="text-sm font-medium">
                              {item.current_stock} {item.unit}
                            </div>
                            <div className="text-xs text-slate-500">
                              Min: {item.min_stock_level} {item.unit}
                            </div>
                          </div>
                          {getStockStatusBadge(item.stock_status, item.current_stock)}
                        </div>
                      </div>
                    ))}

                    {inventoryReports.length === 0 && !isLoading && (
                      <div className="text-center py-12 text-slate-500">
                        <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No inventory data found</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="movements" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Stock Movements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {movementReports.map((movement) => (
                      <div
                        key={movement.id}
                        className="flex items-center justify-between p-4 border border-slate-200 rounded-lg"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                            {getMovementIcon(movement.movement_type)}
                          </div>
                          <div>
                            <h3 className="font-medium text-slate-900">{movement.product_name}</h3>
                            <div className="flex items-center space-x-2 mt-1">
                              {getMovementBadge(movement.movement_type)}
                              {movement.reference_type && (
                                <Badge variant="outline" className="text-xs">
                                  {movement.reference_type}
                                </Badge>
                              )}
                            </div>
                            {movement.notes && <p className="text-sm text-slate-600 mt-1">{movement.notes}</p>}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-lg font-semibold">
                            <span className={movement.movement_type === "out" ? "text-red-600" : "text-green-600"}>
                              {movement.movement_type === "out" ? "-" : "+"}
                              {movement.quantity}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500">{new Date(movement.created_at).toLocaleString()}</div>
                        </div>
                      </div>
                    ))}

                    {movementReports.length === 0 && !isLoading && (
                      <div className="text-center py-12 text-slate-500">
                        <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No stock movements found</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="alerts" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
                    Stock Alerts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {inventoryReports
                      .filter((item) => item.stock_status === "low" || item.current_stock <= 0)
                      .map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-4 border border-orange-200 bg-orange-50 rounded-lg"
                        >
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                              <AlertTriangle className="w-5 h-5 text-orange-600" />
                            </div>
                            <div>
                              <h3 className="font-medium text-slate-900">{item.name}</h3>
                              <div className="flex items-center space-x-2 mt-1">
                                <Badge variant="secondary" className="text-xs">
                                  {item.category}
                                </Badge>
                                <span className="text-xs text-slate-500">
                                  Current: {item.current_stock} {item.unit}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            {item.current_stock <= 0 ? (
                              <Badge variant="destructive">Out of Stock</Badge>
                            ) : (
                              <Badge className="bg-orange-100 text-orange-800">Low Stock</Badge>
                            )}
                          </div>
                        </div>
                      ))}

                    {inventoryReports.filter((item) => item.stock_status === "low" || item.current_stock <= 0)
                      .length === 0 && (
                      <div className="text-center py-12 text-slate-500">
                        <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No stock alerts at this time</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
