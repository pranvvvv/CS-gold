"use client"

import { useState, useEffect } from "react"
// Supabase removed; using localStorage instead
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Package, AlertTriangle, TrendingUp, Plus, Search, Filter } from "lucide-react"
import Link from "next/link"

interface Product {
  id: string
  name: string
  category_id: string
  hsn_code?: string
  unit: string
  current_stock: number
  min_stock_level: number
  categories?: {
    name: string
  }
}

interface StockMovement {
  id: string
  product_id: string
  movement_type: string
  quantity: number
  reference_type?: string
  notes?: string
  created_at: string
  products?: {
    name: string
  }
}

interface InventoryStats {
  totalProducts: number
  lowStockItems: number
  totalValue: number
  recentMovements: number
}

export function InventoryDashboard() {
  const [products, setProducts] = useState<Product[]>([])
  const [recentMovements, setRecentMovements] = useState<StockMovement[]>([])
  const [stats, setStats] = useState<InventoryStats>({
    totalProducts: 0,
    lowStockItems: 0,
    totalValue: 0,
    recentMovements: 0,
  })
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchInventoryData()
  }, [])

  const fetchInventoryData = () => {
    setIsLoading(true)
    try {
      // Get products and stock movements from localStorage
      const productsRaw = localStorage.getItem("products")
      const movementsRaw = localStorage.getItem("stock_movements")
      const productsData: Product[] = productsRaw ? JSON.parse(productsRaw) : []
      const movementsData: StockMovement[] = movementsRaw ? JSON.parse(movementsRaw) : []
      setProducts(productsData)
      setRecentMovements(movementsData.slice(0, 10))
      // Calculate stats
      const totalProducts = productsData.length
      const lowStockItems = productsData.filter((p) => p.current_stock <= p.min_stock_level).length
      const recentMovementsCount = movementsData.length > 10 ? 10 : movementsData.length
      setStats({
        totalProducts,
        lowStockItems,
        totalValue: 0, // Would need pricing data to calculate
        recentMovements: recentMovementsCount,
      })
    } catch (error) {
      setProducts([])
      setRecentMovements([])
      setStats({ totalProducts: 0, lowStockItems: 0, totalValue: 0, recentMovements: 0 })
      console.error("Error fetching inventory data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.categories?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.hsn_code?.includes(searchTerm),
  )

  const lowStockProducts = products.filter((product) => product.current_stock <= product.min_stock_level)

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-playfair font-semibold text-slate-800">Inventory Management</h1>
            <p className="text-sm text-slate-600">Manage your products and stock levels</p>
          </div>
          <div className="flex space-x-3">
            <Button asChild variant="outline" size="sm">
              <Link href="/inventory/stock-movements">
                <TrendingUp className="w-4 h-4 mr-2" />
                Stock Movements
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/inventory/products">
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalProducts}</div>
                <p className="text-xs text-muted-foreground">Active inventory items</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{stats.lowStockItems}</div>
                <p className="text-xs text-muted-foreground">Items below minimum level</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recent Movements</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.recentMovements}</div>
                <p className="text-xs text-muted-foreground">Last 10 transactions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Categories</CardTitle>
                <Filter className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {[...new Set(products.map((p) => p.categories?.name).filter(Boolean))].length}
                </div>
                <p className="text-xs text-muted-foreground">Product categories</p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Tabs defaultValue="all-products" className="space-y-4">
            <TabsList>
              <TabsTrigger value="all-products">All Products</TabsTrigger>
              <TabsTrigger value="low-stock">Low Stock</TabsTrigger>
              <TabsTrigger value="movements">Recent Movements</TabsTrigger>
            </TabsList>

            <TabsContent value="all-products" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Product Inventory</CardTitle>
                    <div className="flex items-center space-x-2">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                        <Input
                          placeholder="Search products..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10 w-64"
                        />
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div>
                              <h3 className="font-medium text-slate-900">{product.name}</h3>
                              <div className="flex items-center space-x-2 mt-1">
                                <Badge variant="secondary" className="text-xs">
                                  {product.categories?.name || "Uncategorized"}
                                </Badge>
                                {product.hsn_code && (
                                  <span className="text-xs text-slate-500">HSN: {product.hsn_code}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-6">
                          <div className="text-right">
                            <div className="text-sm font-medium">
                              {product.current_stock} {product.unit}
                            </div>
                            <div className="text-xs text-slate-500">
                              Min: {product.min_stock_level} {product.unit}
                            </div>
                          </div>

                          <div>
                            {product.current_stock <= product.min_stock_level ? (
                              <Badge variant="destructive">Low Stock</Badge>
                            ) : product.current_stock <= product.min_stock_level * 2 ? (
                              <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                                Running Low
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                In Stock
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                    {filteredProducts.length === 0 && !isLoading && (
                      <div className="text-center py-12 text-slate-500">
                        <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No products found</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="low-stock" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
                    Low Stock Items
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {lowStockProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between p-4 border border-orange-200 bg-orange-50 rounded-lg"
                      >
                        <div className="flex-1">
                          <h3 className="font-medium text-slate-900">{product.name}</h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="secondary" className="text-xs">
                              {product.categories?.name || "Uncategorized"}
                            </Badge>
                          </div>
                        </div>

                        <div className="flex items-center space-x-6">
                          <div className="text-right">
                            <div className="text-sm font-medium text-orange-700">
                              {product.current_stock} {product.unit}
                            </div>
                            <div className="text-xs text-slate-500">
                              Min: {product.min_stock_level} {product.unit}
                            </div>
                          </div>

                          <Badge variant="destructive">Reorder Now</Badge>
                        </div>
                      </div>
                    ))}

                    {lowStockProducts.length === 0 && (
                      <div className="text-center py-12 text-slate-500">
                        <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No low stock items</p>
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
                    {recentMovements.map((movement) => (
                      <div
                        key={movement.id}
                        className="flex items-center justify-between p-4 border border-slate-200 rounded-lg"
                      >
                        <div className="flex-1">
                          <h3 className="font-medium text-slate-900">{movement.products?.name}</h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge
                              variant={movement.movement_type === "in" ? "secondary" : "outline"}
                              className={
                                movement.movement_type === "in"
                                  ? "bg-green-100 text-green-800"
                                  : movement.movement_type === "out"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-blue-100 text-blue-800"
                              }
                            >
                              {movement.movement_type.toUpperCase()}
                            </Badge>
                            {movement.reference_type && (
                              <span className="text-xs text-slate-500">{movement.reference_type}</span>
                            )}
                          </div>
                          {movement.notes && <p className="text-sm text-slate-600 mt-1">{movement.notes}</p>}
                        </div>

                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {movement.movement_type === "out" ? "-" : "+"}
                            {movement.quantity}
                          </div>
                          <div className="text-xs text-slate-500">
                            {new Date(movement.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))}

                    {recentMovements.length === 0 && (
                      <div className="text-center py-12 text-slate-500">
                        <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No recent movements</p>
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
