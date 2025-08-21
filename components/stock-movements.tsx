"use client"

import type React from "react"
import { useState, useEffect } from "react"
// Supabase removed; using localStorage instead
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Plus, TrendingUp, TrendingDown, RotateCcw, Search } from "lucide-react"

interface StockMovement {
  id: string
  product_id: string
  movement_type: string
  quantity: number
  reference_type?: string
  reference_id?: string
  notes?: string
  created_at: string
  products?: {
    name: string
    unit: string
  }
  users?: {
    name: string
  }
}

interface Product {
  id: string
  name: string
  unit: string
  current_stock: number
}

export function StockMovements() {
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const [formData, setFormData] = useState({
    product_id: "",
    movement_type: "in",
    quantity: 0,
    reference_type: "adjustment",
    notes: "",
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = () => {
    try {
      const movementsRaw = localStorage.getItem("stock_movements")
      const productsRaw = localStorage.getItem("products")
      const movementsData: StockMovement[] = movementsRaw ? JSON.parse(movementsRaw) : []
      const productsData: Product[] = productsRaw ? JSON.parse(productsRaw) : []
      setMovements(movementsData)
      setProducts(productsData)
    } catch (error) {
      setMovements([])
      setProducts([])
      console.error("Error fetching stock movement data:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const supabase = createClient()

    try {
      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("User not authenticated")

      // Create stock movement
      const { error: movementError } = await supabase.from("stock_movements").insert([
        {
          ...formData,
          created_by: user.id,
        },
      ])

      if (movementError) throw movementError

      // Update product stock
      const product = products.find((p) => p.id === formData.product_id)
      if (product) {
        const stockChange = formData.movement_type === "in" ? formData.quantity : -formData.quantity
        const newStock = product.current_stock + stockChange

        const { error: stockError } = await supabase
          .from("products")
          .update({ current_stock: newStock })
          .eq("id", formData.product_id)

        if (stockError) throw stockError
      }

      await fetchData()
      resetForm()
      setIsDialogOpen(false)
    } catch (error) {
      console.error("Error creating stock movement:", error)
      alert("Error creating stock movement. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      product_id: "",
      movement_type: "in",
      quantity: 0,
      reference_type: "adjustment",
      notes: "",
    })
  }

  const filteredMovements = movements.filter(
    (movement) =>
      movement.products?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movement.movement_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movement.reference_type?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getMovementIcon = (type: string) => {
    switch (type) {
      case "in":
        return <TrendingUp className="w-4 h-4 text-green-600" />
      case "out":
        return <TrendingDown className="w-4 h-4 text-red-600" />
      default:
        return <RotateCcw className="w-4 h-4 text-blue-600" />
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

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-playfair font-semibold text-slate-800">Stock Movements</h1>
            <p className="text-sm text-slate-600">Track all inventory movements and adjustments</p>
          </div>
          <Button
            onClick={() => {
              resetForm()
              setIsDialogOpen(true)
            }}
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Movement
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                <Input
                  placeholder="Search movements by product, type, or reference..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Movements List */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Movements ({filteredMovements.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredMovements.map((movement) => (
                  <div
                    key={movement.id}
                    className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                        {getMovementIcon(movement.movement_type)}
                      </div>
                      <div>
                        <h3 className="font-medium text-slate-900">{movement.products?.name}</h3>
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
                        <span className="text-sm text-slate-500 ml-1">{movement.products?.unit}</span>
                      </div>
                      <div className="text-xs text-slate-500">{new Date(movement.created_at).toLocaleString()}</div>
                    </div>
                  </div>
                ))}

                {filteredMovements.length === 0 && (
                  <div className="text-center py-12 text-slate-500">
                    <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No stock movements found</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Movement Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Stock Movement</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="product">Product *</Label>
              <Select
                value={formData.product_id}
                onValueChange={(value) => setFormData({ ...formData, product_id: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name} (Current: {product.current_stock} {product.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="movement_type">Movement Type *</Label>
              <Select
                value={formData.movement_type}
                onValueChange={(value) => setFormData({ ...formData, movement_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in">Stock In</SelectItem>
                  <SelectItem value="out">Stock Out</SelectItem>
                  <SelectItem value="adjustment">Adjustment</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                step="0.001"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: Number.parseFloat(e.target.value) || 0 })}
                placeholder="0.000"
                required
              />
            </div>

            <div>
              <Label htmlFor="reference_type">Reference Type</Label>
              <Select
                value={formData.reference_type}
                onValueChange={(value) => setFormData({ ...formData, reference_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="adjustment">Manual Adjustment</SelectItem>
                  <SelectItem value="purchase">Purchase</SelectItem>
                  <SelectItem value="sale">Sale</SelectItem>
                  <SelectItem value="return">Return</SelectItem>
                  <SelectItem value="damage">Damage/Loss</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Optional notes about this movement..."
                rows={3}
              />
            </div>

            <div className="flex space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1 bg-transparent"
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={isLoading}>
                {isLoading ? "Adding..." : "Add Movement"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
function createClient() {
  // A minimal client that simulates Supabase operations using localStorage
  return {
    auth: {
      getUser: async () => {
        // Simulate fetching an authenticated user.
        // In a real app, implement proper authentication.
        const demoUser = { id: "demo-user-id" }
        return { data: { user: demoUser } }
      },
    },
    from: (table: string) => ({
      insert: async (data: any[]) => {
        try {
          const currentDataRaw = localStorage.getItem(table)
          const currentData = currentDataRaw ? JSON.parse(currentDataRaw) : []
          // Add generated id and created_at fields
          const newData = data.map((item) => ({
            id: Math.random().toString(36).substring(2, 11),
            created_at: new Date().toISOString(),
            ...item,
          }))
          const updatedData = [...currentData, ...newData]
          localStorage.setItem(table, JSON.stringify(updatedData))
          return { error: null }
        } catch (error) {
          return { error }
        }
      },
      update: (data: any) => ({
        eq: async (field: string, value: any) => {
          try {
            const currentDataRaw = localStorage.getItem(table)
            const currentData = currentDataRaw ? JSON.parse(currentDataRaw) : []
            const updatedData = currentData.map((record: any) => {
              if (record[field] === value) {
                return { ...record, ...data }
              }
              return record
            })
            localStorage.setItem(table, JSON.stringify(updatedData))
            return { error: null }
          } catch (error) {
            return { error }
          }
        },
      }),
    }),
  }
}

