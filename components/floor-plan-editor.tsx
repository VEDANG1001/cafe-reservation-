"use client"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Trash2, Edit3 } from "lucide-react"

interface Table {
  id: number
  number: string
  capacity: number
  status: "available" | "occupied" | "reserved" | "cleaning"
  customer?: string
  timeSeated?: Date
  reservationTime?: Date
  location: "window" | "center" | "patio" | "private"
  x: number
  y: number
  width: number
  height: number
}

interface FloorPlanEditorProps {
  tables: Table[]
  onTablesUpdate: (tables: Table[]) => void
  isEditing: boolean
  onEditToggle: () => void
}

export default function FloorPlanEditor({ tables, onTablesUpdate, isEditing, onEditToggle }: FloorPlanEditorProps) {
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [newTable, setNewTable] = useState({
    number: "",
    capacity: 2,
    location: "center" as const,
  })

  const getStatusColor = (status: Table["status"]) => {
    switch (status) {
      case "available":
        return "bg-green-500"
      case "occupied":
        return "bg-red-500"
      case "reserved":
        return "bg-yellow-500"
      case "cleaning":
        return "bg-gray-500"
      default:
        return "bg-gray-300"
    }
  }

  const getTablePosition = (index: number) => {
    const cols = 6
    const row = Math.floor(index / cols)
    const col = index % cols
    return {
      x: 50 + col * 120,
      y: 50 + row * 80,
    }
  }

  const addNewTable = () => {
    const nextId = Math.max(...tables.map((t) => t.id), 0) + 1
    const position = getTablePosition(tables.length)

    const table: Table = {
      id: nextId,
      number: newTable.number,
      capacity: newTable.capacity,
      status: "available",
      location: newTable.location,
      x: position.x,
      y: position.y,
      width: 100,
      height: 60,
    }

    onTablesUpdate([...tables, table])
    setShowAddDialog(false)
    setNewTable({ number: "", capacity: 2, location: "center" })
  }

  const deleteTable = (tableId: number) => {
    onTablesUpdate(tables.filter((t) => t.id !== tableId))
    setSelectedTable(null)
  }

  const updateTableDetails = (tableId: number, updates: Partial<Table>) => {
    onTablesUpdate(tables.map((table) => (table.id === tableId ? { ...table, ...updates } : table)))
  }

  return (
    <div className="space-y-4">
      {/* Editor Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Table Management</span>
            <div className="flex gap-2">
              <Button variant={isEditing ? "destructive" : "default"} onClick={onEditToggle} size="sm">
                <Edit3 className="w-4 h-4 mr-2" />
                {isEditing ? "Exit Edit Mode" : "Edit Tables"}
              </Button>

              {isEditing && (
                <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Table
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Table</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="table-number">Table Number</Label>
                        <Input
                          id="table-number"
                          value={newTable.number}
                          onChange={(e) => setNewTable({ ...newTable, number: e.target.value })}
                          placeholder="e.g., T15"
                        />
                      </div>
                      <div>
                        <Label htmlFor="table-capacity">Capacity</Label>
                        <Select
                          value={newTable.capacity.toString()}
                          onValueChange={(value) => setNewTable({ ...newTable, capacity: Number.parseInt(value) })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="2">2 seats</SelectItem>
                            <SelectItem value="4">4 seats</SelectItem>
                            <SelectItem value="6">6 seats</SelectItem>
                            <SelectItem value="8">8 seats</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button onClick={addNewTable} className="w-full">
                        Add Table
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 p-6 rounded-lg min-h-96">
            <div className="grid grid-cols-6 gap-4">
              {tables.map((table) => {
                const isSelected = selectedTable?.id === table.id
                const statusColor = getStatusColor(table.status)

                return (
                  <div
                    key={table.id}
                    className={`
                      ${statusColor} 
                      ${isSelected ? "ring-4 ring-blue-500" : ""} 
                      ${isEditing ? "cursor-pointer hover:opacity-80" : ""} 
                      rounded-lg p-3 text-white text-center transition-all duration-200 shadow-md
                    `}
                    onClick={() => isEditing && setSelectedTable(table)}
                  >
                    <div className="font-bold text-sm">{table.number}</div>
                    <div className="text-xs opacity-90">{table.capacity} seats</div>
                    {table.customer && <div className="text-xs opacity-75 truncate mt-1">{table.customer}</div>}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Status Legend */}
          <div className="flex flex-wrap gap-4 mt-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span>Occupied</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span>Reserved</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-500 rounded"></div>
              <span>Cleaning</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table Details Editor */}
      {isEditing && selectedTable && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Edit Table {selectedTable.number}</span>
              <Button variant="destructive" size="sm" onClick={() => deleteTable(selectedTable.id)}>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Table
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-number">Table Number</Label>
                <Input
                  id="edit-number"
                  value={selectedTable.number}
                  onChange={(e) => updateTableDetails(selectedTable.id, { number: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-capacity">Capacity (Seats)</Label>
                <Input
                  id="edit-capacity"
                  type="number"
                  min="1"
                  max="12"
                  value={selectedTable.capacity}
                  onChange={(e) =>
                    updateTableDetails(selectedTable.id, { capacity: Number.parseInt(e.target.value) || 2 })
                  }
                />
              </div>
              <div>
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={selectedTable.status}
                  onValueChange={(value: any) => updateTableDetails(selectedTable.id, { status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="occupied">Occupied</SelectItem>
                    <SelectItem value="reserved">Reserved</SelectItem>
                    <SelectItem value="cleaning">Cleaning</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-customer">Customer Name</Label>
                <Input
                  id="edit-customer"
                  value={selectedTable.customer || ""}
                  onChange={(e) => updateTableDetails(selectedTable.id, { customer: e.target.value || undefined })}
                  placeholder="Enter customer name"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
