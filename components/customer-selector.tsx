"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, User } from "lucide-react"

interface Customer {
  id: string
  name: string
  phone?: string
  email?: string
  address?: string
  gst_number?: string
}

interface CustomerSelectorProps {
  onCustomerSelect: (customer: Customer | null) => void
  selectedCustomer: Customer | null
}

export function CustomerSelector({ onCustomerSelect, selectedCustomer }: CustomerSelectorProps) {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isNewCustomerOpen, setIsNewCustomerOpen] = useState(false)
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    gst_number: "",
  })

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = () => {
    const data = JSON.parse(localStorage.getItem("customers") || "[]")
    setCustomers(data)
  }

  const createCustomer = () => {
    if (!newCustomer.name.trim()) return

    const now = new Date().toISOString()
    const customer = {
      ...newCustomer,
      id: crypto.randomUUID(),
      created_at: now,
      updated_at: now,
    }
    const updatedCustomers = [customer, ...customers]
    localStorage.setItem("customers", JSON.stringify(updatedCustomers))
    setCustomers(updatedCustomers)
    onCustomerSelect(customer)
    setNewCustomer({ name: "", phone: "", email: "", address: "", gst_number: "" })
    setIsNewCustomerOpen(false)
    setIsDialogOpen(false)
  }

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone?.includes(searchTerm) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="space-y-4">
      {selectedCustomer ? (
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">{selectedCustomer.name}</h3>
                {selectedCustomer.phone && <p className="text-sm text-slate-600">{selectedCustomer.phone}</p>}
                {selectedCustomer.email && <p className="text-sm text-slate-600">{selectedCustomer.email}</p>}
              </div>
              <Button variant="outline" size="sm" onClick={() => setIsDialogOpen(true)}>
                Change
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Button
          variant="outline"
          className="w-full h-12 border-dashed bg-transparent"
          onClick={() => setIsDialogOpen(true)}
        >
          <User className="w-4 h-4 mr-2" />
          Select Customer
        </Button>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Select Customer</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex space-x-2">
              <div className="flex-1">
                <Input
                  placeholder="Search customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <Button onClick={() => setIsNewCustomerOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                New
              </Button>
            </div>

            <div className="max-h-96 overflow-y-auto space-y-2">
              {filteredCustomers.map((customer) => (
                <Card
                  key={customer.id}
                  className="cursor-pointer hover:bg-slate-50 transition-colors"
                  onClick={() => {
                    onCustomerSelect(customer)
                    setIsDialogOpen(false)
                  }}
                >
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium">{customer.name}</h4>
                        {customer.phone && <p className="text-sm text-slate-600">{customer.phone}</p>}
                        {customer.email && <p className="text-sm text-slate-600">{customer.email}</p>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {filteredCustomers.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No customers found</p>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isNewCustomerOpen} onOpenChange={setIsNewCustomerOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Customer</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="customerName">Name *</Label>
              <Input
                id="customerName"
                value={newCustomer.name}
                onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                placeholder="Customer name"
              />
            </div>

            <div>
              <Label htmlFor="customerPhone">Phone</Label>
              <Input
                id="customerPhone"
                value={newCustomer.phone}
                onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                placeholder="Phone number"
              />
            </div>

            <div>
              <Label htmlFor="customerEmail">Email</Label>
              <Input
                id="customerEmail"
                type="email"
                value={newCustomer.email}
                onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                placeholder="Email address"
              />
            </div>

            <div>
              <Label htmlFor="customerAddress">Address</Label>
              <Input
                id="customerAddress"
                value={newCustomer.address}
                onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
                placeholder="Address"
              />
            </div>

            <div>
              <Label htmlFor="customerGST">GST Number</Label>
              <Input
                id="customerGST"
                value={newCustomer.gst_number}
                onChange={(e) => setNewCustomer({ ...newCustomer, gst_number: e.target.value })}
                placeholder="GST Number"
              />
            </div>

            <div className="flex space-x-2 pt-4">
              <Button variant="outline" className="flex-1 bg-transparent" onClick={() => setIsNewCustomerOpen(false)}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={createCustomer} disabled={!newCustomer.name.trim()}>
                Add Customer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
