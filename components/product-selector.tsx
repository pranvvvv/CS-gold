"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent } from "@/components/ui/card"
import { Package } from "lucide-react"

interface Product {
  id: string
  name: string
  category_id: string
  hsn_code?: string
  unit: string
  current_stock: number
}

interface ProductSelectorProps {
  onProductSelect: (product: Product) => void
  isOpen: boolean
  onClose: () => void
}

export function ProductSelector({ onProductSelect, isOpen, onClose }: ProductSelectorProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    if (isOpen) {
      fetchProducts()
    }
  }, [isOpen])

  const fetchProducts = async () => {
    const supabase = createClient()
    const { data, error } = await supabase.from("products").select("*").order("name")

    if (data && !error) {
      setProducts(data)
    }
  }

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) || product.hsn_code?.includes(searchTerm),
  )

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Select Product</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />

          <div className="max-h-96 overflow-y-auto space-y-2">
            {filteredProducts.map((product) => (
              <Card
                key={product.id}
                className="cursor-pointer hover:bg-slate-50 transition-colors"
                onClick={() => {
                  onProductSelect(product)
                  onClose()
                }}
              >
                <CardContent className="pt-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{product.name}</h4>
                      <p className="text-sm text-slate-600">
                        Stock: {product.current_stock} {product.unit}
                      </p>
                      {product.hsn_code && <p className="text-sm text-slate-600">HSN: {product.hsn_code}</p>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredProducts.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No products found</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
