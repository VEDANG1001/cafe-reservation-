"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Clock, Users, Plus, Search, Filter, MapPin, CalendarIcon, Camera, Map, Phone, Edit, X } from "lucide-react"
import { format, addDays, isSameDay } from "date-fns"
import { useAuth } from "@/components/auth-provider"
import UserMenu from "@/components/user-menu"
import CafeGallery from "@/components/cafe-gallery"
import ChatSystem from "@/components/chat-system"

interface Table {
  id: number
  number: string
  capacity: number
  status: "available" | "occupied" | "reserved" | "cleaning" | "maintenance" | "out-of-order"
  customer?: string
  timeSeated?: Date
  reservationTime?: Date
  location: "window" | "center" | "patio" | "private"
  x: number
  y: number
  width: number
  height: number
  condition?: "excellent" | "good" | "needs-attention" | "maintenance-required"
  notes?: string
  lastCleaned?: Date
  maintenanceScheduled?: Date
  priority?: "low" | "medium" | "high"
}

interface WaitlistEntry {
  id: number
  name: string
  partySize: number
  waitTime: number
  phone: string
  addedAt: Date
}

interface Reservation {
  id: number
  tableId: number
  customerName: string
  customerPhone: string
  partySize: number
  date: Date
  time: string
  duration: number
  status: "confirmed" | "pending" | "cancelled"
  notes?: string
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState("tables")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [capacityFilter, setCapacityFilter] = useState("all")
  const [locationFilter, setLocationFilter] = useState("all")
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedTables, setSelectedTables] = useState<Set<number>>(new Set())
  const [isChatMinimized, setIsChatMinimized] = useState(true)
  const [bulkSelection, setBulkSelection] = useState<number[]>([])
  const [showBulkActions, setShowBulkActions] = useState(false)
  const [showTableEditor, setShowTableEditor] = useState(false)
  const [isFloorPlanEditing, setIsFloorPlanEditing] = useState(false)
  const [selectedTableIds, setSelectedTableIds] = useState<number[]>([])
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)

  const [showTableModal, setShowTableModal] = useState(false)
  const [editingTable, setEditingTable] = useState<Table | null>(null)
  const [customerName, setCustomerName] = useState("")

  const [tables, setTables] = useState<Table[]>([
    {
      id: 1,
      number: "T1",
      capacity: 2,
      status: "available",
      location: "window",
      x: 100,
      y: 80,
      width: 60,
      height: 40,
      condition: "excellent",
      lastCleaned: new Date(Date.now() - 2 * 60 * 60000),
      priority: "low",
    },
    {
      id: 2,
      number: "T2",
      capacity: 4,
      status: "occupied",
      customer: "Smith Party",
      timeSeated: new Date(Date.now() - 30 * 60000),
      location: "center",
      x: 200,
      y: 230,
      width: 80,
      height: 60,
      condition: "good",
      lastCleaned: new Date(Date.now() - 4 * 60 * 60000),
      priority: "medium",
    },
    {
      id: 3,
      number: "T3",
      capacity: 6,
      status: "reserved",
      reservationTime: new Date(Date.now() + 15 * 60000),
      location: "patio",
      x: 100,
      y: 470,
      width: 100,
      height: 60,
      condition: "good",
      lastCleaned: new Date(Date.now() - 1 * 60 * 60000),
      priority: "low",
    },
    {
      id: 4,
      number: "T4",
      capacity: 2,
      status: "cleaning",
      location: "window",
      x: 300,
      y: 80,
      width: 60,
      height: 40,
      condition: "needs-attention",
      notes: "Wobbly chair needs fixing",
      lastCleaned: new Date(Date.now() - 6 * 60 * 60000),
      priority: "high",
    },
    {
      id: 5,
      number: "T5",
      capacity: 4,
      status: "available",
      location: "private",
      x: 500,
      y: 470,
      width: 80,
      height: 60,
      condition: "excellent",
      lastCleaned: new Date(Date.now() - 1 * 60 * 60000),
      priority: "low",
    },
    {
      id: 6,
      number: "T6",
      capacity: 8,
      status: "occupied",
      customer: "Johnson Family",
      timeSeated: new Date(Date.now() - 45 * 60000),
      location: "center",
      x: 350,
      y: 230,
      width: 120,
      height: 80,
      condition: "good",
      lastCleaned: new Date(Date.now() - 3 * 60 * 60000),
      priority: "medium",
    },
    {
      id: 7,
      number: "T7",
      capacity: 2,
      status: "maintenance",
      location: "patio",
      x: 250,
      y: 470,
      width: 60,
      height: 40,
      condition: "maintenance-required",
      notes: "Air conditioning unit above table is leaking",
      maintenanceScheduled: new Date(Date.now() + 24 * 60 * 60000),
      priority: "high",
    },
    {
      id: 8,
      number: "T8",
      capacity: 4,
      status: "out-of-order",
      location: "center",
      x: 450,
      y: 230,
      width: 80,
      height: 60,
      condition: "maintenance-required",
      notes: "Table surface damaged, needs replacement",
      priority: "high",
    },
  ])

  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([
    {
      id: 1,
      name: "Davis Party",
      partySize: 4,
      waitTime: 15,
      phone: "555-0123",
      addedAt: new Date(Date.now() - 10 * 60000),
    },
    {
      id: 2,
      name: "Wilson Group",
      partySize: 6,
      waitTime: 25,
      phone: "555-0456",
      addedAt: new Date(Date.now() - 5 * 60000),
    },
  ])

  const [reservations, setReservations] = useState<Reservation[]>([
    {
      id: 1,
      tableId: 3,
      customerName: "Brown Family",
      customerPhone: "555-0789",
      partySize: 6,
      date: new Date(),
      time: "19:00",
      duration: 120,
      status: "confirmed",
      notes: "Birthday celebration",
    },
    {
      id: 2,
      tableId: 8,
      customerName: "Garcia Party",
      customerPhone: "555-0321",
      partySize: 4,
      date: addDays(new Date(), 1),
      time: "18:30",
      duration: 90,
      status: "confirmed",
    },
  ])

  const [draggedItem, setDraggedItem] = useState<WaitlistEntry | null>(null)
  const [newParty, setNewParty] = useState({ name: "", partySize: 2, phone: "" })
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTableId, setSelectedTableId] = useState<number | undefined>()

  const [newReservation, setNewReservation] = useState({
    customerName: "",
    customerPhone: "",
    partySize: 2,
    date: new Date(),
    time: "18:00",
    duration: 90,
    tableId: 0,
    notes: "",
  })
  const [isReservationDialogOpen, setIsReservationDialogOpen] = useState(false)

  const [newTableForm, setNewTableForm] = useState({
    number: "",
    capacity: 2,
    location: "center" as const,
    condition: "excellent" as const,
    priority: "low" as const,
    notes: "",
  })

  useEffect(() => {
    const interval = setInterval(() => {
      setWaitlist((prev) =>
        prev.map((entry) => ({
          ...entry,
          waitTime: Math.max(0, entry.waitTime - 1),
        })),
      )
    }, 60000)

    return () => clearInterval(interval)
  }, [])

  const isStaffOrAdmin = user?.role === "staff" || user?.role === "admin"
  const isCustomer = user?.role === "customer"

  const getStatusColor = (status: Table["status"]) => {
    switch (status) {
      case "available":
        return "bg-green-500"
      case "occupied":
        return "bg-red-500"
      case "reserved":
        return "bg-yellow-500"
      case "cleaning":
        return "bg-blue-500"
      case "maintenance":
        return "bg-orange-500"
      case "out-of-order":
        return "bg-gray-500"
      default:
        return "bg-gray-400"
    }
  }

  const getStatusText = (status: Table["status"]) => {
    switch (status) {
      case "available":
        return "Available"
      case "occupied":
        return "Occupied"
      case "reserved":
        return "Reserved"
      case "cleaning":
        return "Cleaning"
      case "maintenance":
        return "Maintenance"
      case "out-of-order":
        return "Out of Order"
      default:
        return status
    }
  }

  const getConditionColor = (condition?: Table["condition"]) => {
    switch (condition) {
      case "excellent":
        return "bg-green-100 text-green-800"
      case "good":
        return "bg-blue-100 text-blue-800"
      case "needs-attention":
        return "bg-yellow-100 text-yellow-800"
      case "maintenance-required":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority?: Table["priority"]) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleDragStart = (entry: WaitlistEntry) => {
    setDraggedItem(entry)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, tableId: number) => {
    e.preventDefault()
    if (!draggedItem) return

    const table = tables.find((t) => t.id === tableId)
    if (table && table.status === "available") {
      setTables((prev) =>
        prev.map((t) =>
          t.id === tableId
            ? { ...t, status: "occupied" as const, customer: draggedItem.name, timeSeated: new Date() }
            : t,
        ),
      )
      setWaitlist((prev) => prev.filter((entry) => entry.id !== draggedItem.id))
    }
    setDraggedItem(null)
  }

  const updateTableStatus = (tableId: number, status: Table["status"], customer?: string) => {
    setTables((prev) =>
      prev.map((table) =>
        table.id === tableId
          ? {
              ...table,
              status,
              customer: status === "occupied" || status === "reserved" ? customer : undefined,
              timeSeated: status === "occupied" ? new Date() : table.timeSeated,
              reservationTime: status === "reserved" ? new Date() : table.reservationTime,
            }
          : table,
      ),
    )
  }

  const updateTableDetails = (tableId: number, updates: Partial<Table>) => {
    setTables((prev) => prev.map((t) => (t.id === tableId ? { ...t, ...updates } : t)))
  }

  const handleBulkAction = (action: string) => {
    if (bulkSelection.length === 0) return

    switch (action) {
      case "clean":
        setTables((prev) =>
          prev.map((t) =>
            bulkSelection.includes(t.id) ? { ...t, status: "cleaning" as const, lastCleaned: new Date() } : t,
          ),
        )
        break
      case "available":
        setTables((prev) =>
          prev.map((t) =>
            bulkSelection.includes(t.id)
              ? { ...t, status: "available" as const, customer: undefined, timeSeated: undefined }
              : t,
          ),
        )
        break
      case "maintenance":
        setTables((prev) =>
          prev.map((t) =>
            bulkSelection.includes(t.id)
              ? { ...t, status: "maintenance" as const, maintenanceScheduled: new Date(Date.now() + 24 * 60 * 60000) }
              : t,
          ),
        )
        break
    }
    setBulkSelection([])
    setShowBulkActions(false)
  }

  const toggleTableSelection = (tableId: number) => {
    setBulkSelection((prev) => (prev.includes(tableId) ? prev.filter((id) => id !== tableId) : [...prev, tableId]))
  }

  const addToWaitlist = () => {
    if (newParty.name && newParty.phone) {
      const entry: WaitlistEntry = {
        id: Date.now(),
        name: newParty.name,
        partySize: newParty.partySize,
        waitTime: 20,
        phone: newParty.phone,
        addedAt: new Date(),
      }
      setWaitlist((prev) => [...prev, entry])
      setNewParty({ name: "", partySize: 2, phone: "" })
    }
  }

  const addReservation = () => {
    if (newReservation.customerName && newReservation.customerPhone && newReservation.tableId) {
      const reservation: Reservation = {
        id: Date.now(),
        tableId: newReservation.tableId,
        customerName: newReservation.customerName,
        customerPhone: newReservation.customerPhone,
        partySize: newReservation.partySize,
        date: newReservation.date,
        time: newReservation.time,
        duration: newReservation.duration,
        status: "confirmed",
        notes: newReservation.notes,
      }
      setReservations((prev) => [...prev, reservation])
      setNewReservation({
        customerName: "",
        customerPhone: "",
        partySize: 2,
        date: new Date(),
        time: "18:00",
        duration: 90,
        tableId: 0,
        notes: "",
      })
      setIsReservationDialogOpen(false)
    }
  }

  const cancelReservation = (reservationId: number) => {
    setReservations((prev) =>
      prev.map((res) => (res.id === reservationId ? { ...res, status: "cancelled" as const } : res)),
    )
  }

  const getReservationsForDate = (date: Date) => {
    return reservations.filter((res) => isSameDay(res.date, date) && res.status !== "cancelled")
  }

  const getAvailableTablesForDateTime = (date: Date, time: string, partySize: number) => {
    const dateReservations = getReservationsForDate(date)
    const reservedTableIds = dateReservations.map((res) => res.tableId)

    return tables.filter((table) => table.capacity >= partySize && !reservedTableIds.includes(table.id))
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const getTimeSince = (date: Date) => {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000)
    return `${minutes}m ago`
  }

  const filteredTables = tables.filter((table) => {
    const matchesSearch =
      table.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      table.customer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ""

    const matchesStatus = statusFilter === "all" || table.status === statusFilter
    const matchesCapacity = capacityFilter === "all" || table.capacity.toString() === capacityFilter
    const matchesLocation = locationFilter === "all" || table.location === locationFilter

    return matchesSearch && matchesStatus && matchesCapacity && matchesLocation
  })

  const getLocationIcon = (location: Table["location"]) => {
    switch (location) {
      case "window":
        return "🪟"
      case "center":
        return "🏢"
      case "patio":
        return "🌿"
      case "private":
        return "🚪"
      default:
        return "📍"
    }
  }

  const handleTableClick = (table: Table) => {
    if (isStaffOrAdmin) {
      setEditingTable(table)
      setCustomerName(table.customer || "")
      setShowTableModal(true)
    } else {
      setSelectedTableId(selectedTableId === table.id ? undefined : table.id)
    }
  }

  const timeSlots = ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"]

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {isStaffOrAdmin ? "Staff Dashboard" : "Cafe Reservations"}
            </h1>
            <p className="text-muted-foreground">
              {isStaffOrAdmin
                ? "Manage tables, waitlist, and reservations"
                : "Book your table and manage your reservations"}
            </p>
          </div>
          <UserMenu />
        </header>

        <Tabs defaultValue={isStaffOrAdmin ? "tables" : "reservations"} className="space-y-6">
          <TabsList className={`grid w-full ${isStaffOrAdmin ? "grid-cols-6" : "grid-cols-4"}`}>
            {isStaffOrAdmin && <TabsTrigger value="tables">Table Management</TabsTrigger>}
            <TabsTrigger value="reservations">Reservations</TabsTrigger>
            {isStaffOrAdmin && <TabsTrigger value="waitlist">Waitlist</TabsTrigger>}
            {isStaffOrAdmin && <TabsTrigger value="analytics">Analytics</TabsTrigger>}
            <TabsTrigger value="floor-plan">
              <Map className="w-4 h-4 mr-2" />
              Floor Plan
            </TabsTrigger>
            <TabsTrigger value="gallery">
              <Camera className="w-4 h-4 mr-2" />
              Gallery
            </TabsTrigger>
            {isCustomer && <TabsTrigger value="my-bookings">My Bookings</TabsTrigger>}
          </TabsList>

          {activeTab === "tables" && (
            <TabsContent value="tables" className="space-y-6">
              <div className="flex items-center justify-between bg-white p-4 rounded-lg border shadow-sm">
                <h2 className="text-xl font-semibold text-gray-800">Table Management</h2>
                <Button
                  onClick={() => setShowTableEditor(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 px-6 py-2 text-base font-medium shadow-md"
                >
                  <Plus className="w-5 h-5" />
                  Add New Table
                </Button>
              </div>

              {/* Search and Filter Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="w-5 h-5" />
                    Search & Filter Tables
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                      <Label htmlFor="search">Search by table number or customer</Label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="search"
                          placeholder="Search tables..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div>
                        <Label>Status</Label>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="available">Available</SelectItem>
                            <SelectItem value="occupied">Occupied</SelectItem>
                            <SelectItem value="reserved">Reserved</SelectItem>
                            <SelectItem value="cleaning">Cleaning</SelectItem>
                            <SelectItem value="maintenance">Maintenance</SelectItem>
                            <SelectItem value="out-of-order">Out of Order</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Capacity</Label>
                        <Select value={capacityFilter} onValueChange={setCapacityFilter}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Sizes</SelectItem>
                            <SelectItem value="2">2 seats</SelectItem>
                            <SelectItem value="4">4 seats</SelectItem>
                            <SelectItem value="6">6 seats</SelectItem>
                            <SelectItem value="8">8+ seats</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Location</Label>
                        <Select value={locationFilter} onValueChange={setLocationFilter}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Areas</SelectItem>
                            <SelectItem value="window">Window</SelectItem>
                            <SelectItem value="center">Center</SelectItem>
                            <SelectItem value="patio">Patio</SelectItem>
                            <SelectItem value="private">Private</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Filter className="w-4 h-4" />
                      Showing {filteredTables.length} of {tables.length} tables
                      {(searchQuery ||
                        statusFilter !== "all" ||
                        capacityFilter !== "all" ||
                        locationFilter !== "all") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSearchQuery("")
                            setStatusFilter("all")
                            setCapacityFilter("all")
                            setLocationFilter("all")
                          }}
                          className="ml-2"
                        >
                          <X className="w-3 h-3 mr-1" />
                          Clear filters
                        </Button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {bulkSelection.length > 0 && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">{bulkSelection.length} selected</span>
                          <Button variant="outline" size="sm" onClick={() => setShowBulkActions(!showBulkActions)}>
                            Bulk Actions
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setBulkSelection([])}>
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      )}
                      <Button
                        onClick={() => {
                          setEditingTable(null)
                          setShowTableEditor(true)
                        }}
                        size="sm"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Table
                      </Button>
                    </div>
                  </div>

                  {showBulkActions && bulkSelection.length > 0 && (
                    <Card className="p-4 bg-muted/50">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Bulk Actions:</span>
                        <Button variant="outline" size="sm" onClick={() => handleBulkAction("clean")}>
                          Mark for Cleaning
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleBulkAction("available")}>
                          Set Available
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleBulkAction("maintenance")}>
                          Schedule Maintenance
                        </Button>
                      </div>
                    </Card>
                  )}
                </CardContent>
              </Card>

              {/* Tables Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {filteredTables.map((table) => (
                  <div
                    key={table.id}
                    className={`relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-md ${
                      table.status === "available"
                        ? "bg-green-50 border-green-200 hover:border-green-300"
                        : table.status === "occupied"
                          ? "bg-red-50 border-red-200 hover:border-red-300"
                          : table.status === "reserved"
                            ? "bg-yellow-50 border-yellow-200 hover:border-yellow-300"
                            : "bg-gray-50 border-gray-200 hover:border-gray-300"
                    } ${selectedTableIds.includes(table.id) ? "ring-2 ring-blue-500" : ""}`}
                    onClick={() => {
                      if (isStaffOrAdmin) {
                        if (selectedTableIds.includes(table.id)) {
                          setSelectedTableIds((prev) => prev.filter((id) => id !== table.id))
                        } else {
                          setSelectedTableIds((prev) => [...prev, table.id])
                        }
                      } else {
                        setSelectedTable(table)
                      }
                    }}
                  >
                    {isStaffOrAdmin && (
                      <div className="absolute top-2 left-2">
                        <input
                          type="checkbox"
                          checked={selectedTableIds.includes(table.id)}
                          onChange={() => {}}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                      </div>
                    )}

                    <div className="text-center">
                      <div className="font-semibold text-lg mb-1">{table.number}</div>
                      <div className="text-sm text-gray-600 mb-2">{table.capacity} seats</div>
                      <div
                        className={`inline-block w-3 h-3 rounded-full mb-2 ${
                          table.status === "available"
                            ? "bg-green-500"
                            : table.status === "occupied"
                              ? "bg-red-500"
                              : table.status === "reserved"
                                ? "bg-yellow-500"
                                : "bg-gray-500"
                        }`}
                      />
                      <div className="text-xs text-gray-500 capitalize">{table.status}</div>

                      {isStaffOrAdmin && (
                        <div className="mt-2 flex flex-col gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs py-1 h-6 bg-transparent"
                            onClick={(e) => {
                              e.stopPropagation()
                              updateTableStatus(table.id, table.status === "cleaning" ? "available" : "cleaning")
                            }}
                          >
                            {table.status === "cleaning" ? "✓ Clean" : "🧹 Clean"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs py-1 h-6 bg-transparent"
                            onClick={(e) => {
                              e.stopPropagation()
                              updateTableStatus(table.id, table.status === "reserved" ? "available" : "reserved")
                            }}
                          >
                            {table.status === "reserved" ? "✓ Reserved" : "📅 Reserve"}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {showTableEditor && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                  <Card className="w-full max-w-md mx-4">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        {editingTable ? (
                          <>
                            <Edit className="w-5 h-5" />
                            Edit {editingTable.number}
                          </>
                        ) : (
                          <>
                            <Plus className="w-5 h-5" />
                            Add New Table
                          </>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label>Table Number</Label>
                        <Input
                          value={editingTable ? editingTable.number : newTableForm.number}
                          onChange={(e) => {
                            if (!editingTable) {
                              setNewTableForm((prev) => ({ ...prev, number: e.target.value }))
                            }
                          }}
                          placeholder="T1, T2, etc."
                        />
                      </div>
                      <div>
                        <Label>Capacity</Label>
                        <Select
                          value={(editingTable ? editingTable.capacity : newTableForm.capacity).toString()}
                          onValueChange={(value) => {
                            if (!editingTable) {
                              setNewTableForm((prev) => ({ ...prev, capacity: Number.parseInt(value) }))
                            }
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="2">2 seats</SelectItem>
                            <SelectItem value="4">4 seats</SelectItem>
                            <SelectItem value="6">6 seats</SelectItem>
                            <SelectItem value="8">8 seats</SelectItem>
                            <SelectItem value="10">10+ seats</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Location</Label>
                        <Select
                          value={editingTable ? editingTable.location : newTableForm.location}
                          onValueChange={(value: any) => {
                            if (!editingTable) {
                              setNewTableForm((prev) => ({ ...prev, location: value }))
                            }
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="window">🪟 Window</SelectItem>
                            <SelectItem value="center">🏢 Center</SelectItem>
                            <SelectItem value="patio">🌿 Patio</SelectItem>
                            <SelectItem value="private">🔒 Private</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Condition</Label>
                        <Select
                          value={editingTable ? editingTable.condition || "excellent" : newTableForm.condition}
                          onValueChange={(value: any) => {
                            if (!editingTable) {
                              setNewTableForm((prev) => ({ ...prev, condition: value }))
                            }
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="excellent">✨ Excellent</SelectItem>
                            <SelectItem value="good">👍 Good</SelectItem>
                            <SelectItem value="needs-attention">⚠️ Needs Attention</SelectItem>
                            <SelectItem value="maintenance-required">🔧 Maintenance Required</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Priority</Label>
                        <Select
                          value={editingTable ? editingTable.priority || "low" : newTableForm.priority}
                          onValueChange={(value: any) => {
                            if (!editingTable) {
                              setNewTableForm((prev) => ({ ...prev, priority: value }))
                            }
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">🟢 Low</SelectItem>
                            <SelectItem value="medium">🟡 Medium</SelectItem>
                            <SelectItem value="high">🔴 High</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Notes</Label>
                        <textarea
                          className="w-full p-2 border rounded-md resize-none"
                          rows={3}
                          value={editingTable ? editingTable.notes || "" : newTableForm.notes}
                          onChange={(e) => {
                            if (!editingTable) {
                              setNewTableForm((prev) => ({ ...prev, notes: e.target.value }))
                            }
                          }}
                          placeholder="Any special notes or issues..."
                        />
                      </div>
                    </CardContent>
                    <CardFooter className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowTableEditor(false)
                          setEditingTable(null)
                          setNewTableForm({
                            number: "",
                            capacity: 2,
                            location: "center",
                            condition: "excellent",
                            priority: "low",
                            notes: "",
                          })
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={() => {
                          if (editingTable) {
                            // Edit existing table logic would go here
                            setShowTableEditor(false)
                            setEditingTable(null)
                          } else {
                            const newTable: Table = {
                              id: Math.max(...tables.map((t) => t.id)) + 1,
                              number: newTableForm.number || `T${tables.length + 1}`,
                              capacity: newTableForm.capacity,
                              status: "available",
                              location: newTableForm.location,
                              x: Math.random() * 400 + 50, // Random position for now
                              y: Math.random() * 300 + 50,
                              width:
                                newTableForm.capacity <= 2
                                  ? 60
                                  : newTableForm.capacity <= 4
                                    ? 80
                                    : newTableForm.capacity <= 6
                                      ? 100
                                      : 120,
                              height: newTableForm.capacity <= 2 ? 40 : newTableForm.capacity <= 4 ? 60 : 60,
                              condition: newTableForm.condition,
                              lastCleaned: new Date(),
                              priority: newTableForm.priority,
                              notes: newTableForm.notes || undefined,
                            }
                            setTables((prev) => [...prev, newTable])
                            setShowTableEditor(false)
                            // Reset form
                            setNewTableForm({
                              number: "",
                              capacity: 2,
                              location: "center",
                              condition: "excellent",
                              priority: "low",
                              notes: "",
                            })
                          }
                        }}
                        disabled={!editingTable && !newTableForm.number.trim()}
                      >
                        {editingTable ? "Save Changes" : "Add Table"}
                      </Button>
                    </CardFooter>
                  </Card>
                </div>
              )}
            </TabsContent>
          )}

          <TabsContent value="reservations" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Reservations</h2>
              <Dialog open={isReservationDialogOpen} onOpenChange={setIsReservationDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    New Reservation
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Reservation</DialogTitle>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="customerName">Customer Name</Label>
                        <Input
                          id="customerName"
                          value={newReservation.customerName}
                          onChange={(e) => setNewReservation((prev) => ({ ...prev, customerName: e.target.value }))}
                          placeholder="Enter customer name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="customerPhone">Phone Number</Label>
                        <Input
                          id="customerPhone"
                          value={newReservation.customerPhone}
                          onChange={(e) => setNewReservation((prev) => ({ ...prev, customerPhone: e.target.value }))}
                          placeholder="Enter phone number"
                        />
                      </div>
                      <div>
                        <Label htmlFor="partySize">Party Size</Label>
                        <Select
                          value={newReservation.partySize.toString()}
                          onChange={(value) =>
                            setNewReservation((prev) => ({ ...prev, partySize: Number.parseInt(value) }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((size) => (
                              <SelectItem key={size} value={size.toString()}>
                                {size} people
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="notes">Special Notes</Label>
                        <Input
                          id="notes"
                          value={newReservation.notes}
                          onChange={(e) => setNewReservation((prev) => ({ ...prev, notes: e.target.value }))}
                          placeholder="Birthday, anniversary, etc."
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label>Select Date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-start text-left font-normal bg-transparent"
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {format(newReservation.date, "PPP")}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={newReservation.date}
                              onSelect={(date) => date && setNewReservation((prev) => ({ ...prev, date }))}
                              disabled={(date) => date < new Date()}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div>
                        <Label>Time</Label>
                        <Select
                          value={newReservation.time}
                          onChange={(value) => setNewReservation((prev) => ({ ...prev, time: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {timeSlots.map((time) => (
                              <SelectItem key={time} value={time}>
                                {time}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Duration (minutes)</Label>
                        <Select
                          value={newReservation.duration.toString()}
                          onChange={(value) =>
                            setNewReservation((prev) => ({ ...prev, duration: Number.parseInt(value) }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="60">1 hour</SelectItem>
                            <SelectItem value="90">1.5 hours</SelectItem>
                            <SelectItem value="120">2 hours</SelectItem>
                            <SelectItem value="150">2.5 hours</SelectItem>
                            <SelectItem value="180">3 hours</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Available Tables</Label>
                        <Select
                          value={newReservation.tableId.toString()}
                          onChange={(value) =>
                            setNewReservation((prev) => ({ ...prev, tableId: Number.parseInt(value) }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a table" />
                          </SelectTrigger>
                          <SelectContent>
                            {getAvailableTablesForDateTime(
                              newReservation.date,
                              newReservation.time,
                              newReservation.partySize,
                            ).map((table) => (
                              <SelectItem key={table.id} value={table.id.toString()}>
                                {table.number} - {table.capacity} seats ({table.location})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 mt-6">
                    <Button variant="outline" onClick={() => setIsReservationDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button
                      onClick={addReservation}
                      disabled={
                        !newReservation.customerName || !newReservation.customerPhone || !newReservation.tableId
                      }
                    >
                      Create Reservation
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle>Calendar</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => date && setSelectedDate(date)}
                      className="rounded-md border"
                    />
                  </CardContent>
                </Card>
              </div>

              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Reservations for {format(selectedDate, "MMMM d, yyyy")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {getReservationsForDate(selectedDate).length === 0 ? (
                        <p className="text-muted-foreground text-center py-8">No reservations for this date</p>
                      ) : (
                        getReservationsForDate(selectedDate)
                          .sort((a, b) => a.time.localeCompare(b.time))
                          .map((reservation) => {
                            const table = tables.find((t) => t.id === reservation.tableId)
                            return (
                              <Card key={reservation.id} className="p-4">
                                <div className="flex items-center justify-between">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <Badge variant={reservation.status === "confirmed" ? "default" : "secondary"}>
                                        {reservation.status}
                                      </Badge>
                                      <h3 className="font-semibold">{reservation.customerName}</h3>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                      <span className="flex items-center">
                                        <Clock className="w-3 h-3 mr-1" />
                                        {reservation.time}
                                      </span>
                                      <span className="flex items-center">
                                        <Users className="w-3 h-3 mr-1" />
                                        {reservation.partySize} people
                                      </span>
                                      <span className="flex items-center">
                                        <MapPin className="w-3 h-3 mr-1" />
                                        {table?.number} ({table?.location})
                                      </span>
                                    </div>
                                    {reservation.notes && (
                                      <p className="text-sm text-muted-foreground">Note: {reservation.notes}</p>
                                    )}
                                  </div>
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => window.open(`tel:${reservation.customerPhone}`)}
                                    >
                                      <Phone className="w-3 h-3" />
                                    </Button>
                                    {isStaffOrAdmin && (
                                      <Button
                                        size="sm"
                                        variant="destructive"
                                        onClick={() => cancelReservation(reservation.id)}
                                      >
                                        Cancel
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </Card>
                            )
                          })
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="floor-plan" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Map className="w-5 h-5" />
                    Floor Plan - Table Management
                  </div>
                  {isStaffOrAdmin && (
                    <Button
                      onClick={() => {
                        const newTable = {
                          id: Math.max(...tables.map((t) => t.id)) + 1,
                          number: `T${tables.length + 1}`,
                          capacity: 4,
                          status: "available" as const,
                          location: "center" as const,
                          x: 0,
                          y: 0,
                          width: 80,
                          height: 60,
                          condition: "excellent" as const,
                          lastCleaned: new Date(),
                          priority: "low" as const,
                        }
                        setTables((prev) => [...prev, newTable])
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 px-6 py-3 shadow-lg text-lg font-semibold"
                    >
                      <Plus className="w-6 h-6" />
                      Add New Table
                    </Button>
                  )}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {isStaffOrAdmin
                    ? "Click on any table to change its status. Use the Add New Table button to expand your seating capacity."
                    : "View current table availability and status."}
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-4">
                  {tables.map((table) => (
                    <div
                      key={table.id}
                      onClick={() => handleTableClick(table)}
                      className={`
                        relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg
                        ${selectedTableId === table.id ? "ring-4 ring-blue-500 ring-opacity-50" : ""}
                        ${table.status === "available" ? "bg-green-500 border-green-600 text-white" : ""}
                        ${table.status === "occupied" ? "bg-red-500 border-red-600 text-white" : ""}
                        ${table.status === "reserved" ? "bg-yellow-500 border-yellow-600 text-white" : ""}
                        ${table.status === "cleaning" ? "bg-blue-500 border-blue-600 text-white" : ""}
                        ${table.status === "maintenance" ? "bg-gray-500 border-gray-600 text-white" : ""}
                        ${table.status === "out-of-order" ? "bg-gray-800 border-gray-900 text-white" : ""}
                      `}
                    >
                      <div className="text-center">
                        <div className="font-bold text-xl mb-1">{table.number}</div>
                        <div className="text-sm opacity-90 mb-2">{table.capacity} seats</div>
                        <div className="text-xs font-medium uppercase tracking-wide mb-1">
                          {getStatusText(table.status)}
                        </div>
                        {table.customer && (
                          <div className="text-xs bg-black bg-opacity-20 rounded px-2 py-1 truncate">
                            {table.customer}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-white rounded-lg border shadow-sm">
                  <h3 className="font-semibold mb-3 text-gray-800">Status Legend</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-sm">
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
                      <div className="w-4 h-4 bg-blue-500 rounded"></div>
                      <span>Cleaning</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-gray-500 rounded"></div>
                      <span>Maintenance</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-gray-800 rounded"></div>
                      <span>Out of Order</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="gallery" className="space-y-6">
            <CafeGallery />
          </TabsContent>

          {isStaffOrAdmin && (
            <>
              <TabsContent value="waitlist" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Current Waitlist</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {waitlist.map((entry) => (
                        <div
                          key={entry.id}
                          draggable
                          onDragStart={() => handleDragStart(entry)}
                          className="flex items-center justify-between p-4 border rounded-lg cursor-move hover:bg-muted/50"
                        >
                          <div>
                            <h3 className="font-semibold">{entry.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              Party of {entry.partySize} • {entry.phone}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{entry.waitTime}min</p>
                            <p className="text-xs text-muted-foreground">Added {getTimeSince(entry.addedAt)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Add to Waitlist</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <Input
                        placeholder="Party name"
                        value={newParty.name}
                        onChange={(e) => setNewParty((prev) => ({ ...prev, name: e.target.value }))}
                      />
                      <Select
                        value={newParty.partySize.toString()}
                        onChange={(value) => setNewParty((prev) => ({ ...prev, partySize: Number.parseInt(value) }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((size) => (
                            <SelectItem key={size} value={size.toString()}>
                              {size} people
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="Phone number"
                        value={newParty.phone}
                        onChange={(e) => setNewParty((prev) => ({ ...prev, phone: e.target.value }))}
                      />
                    </div>
                    <Button onClick={addToWaitlist} disabled={!newParty.name || !newParty.phone}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add to Waitlist
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Table Occupancy</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {Math.round((tables.filter((t) => t.status === "occupied").length / tables.length) * 100)}%
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {tables.filter((t) => t.status === "occupied").length} of {tables.length} tables occupied
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Waitlist</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{waitlist.length}</div>
                      <p className="text-sm text-muted-foreground">parties waiting</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Today's Reservations</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{getReservationsForDate(new Date()).length}</div>
                      <p className="text-sm text-muted-foreground">confirmed bookings</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </>
          )}

          {isCustomer && (
            <TabsContent value="my-bookings" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>My Reservations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {reservations
                      .filter((res) => res.customerName.toLowerCase().includes(user?.name?.toLowerCase() || ""))
                      .map((reservation) => {
                        const table = tables.find((t) => t.id === reservation.tableId)
                        return (
                          <Card key={reservation.id} className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <Badge variant={reservation.status === "confirmed" ? "default" : "secondary"}>
                                    {reservation.status}
                                  </Badge>
                                  <h3 className="font-semibold">{format(reservation.date, "MMMM d, yyyy")}</h3>
                                </div>
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  <span className="flex items-center">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {reservation.time}
                                  </span>
                                  <span className="flex items-center">
                                    <Users className="w-3 h-3 mr-1" />
                                    {reservation.partySize} people
                                  </span>
                                  <span className="flex items-center">
                                    <MapPin className="w-3 h-3 mr-1" />
                                    {table?.number} ({table?.location})
                                  </span>
                                </div>
                                {reservation.notes && (
                                  <p className="text-sm text-muted-foreground">Note: {reservation.notes}</p>
                                )}
                              </div>
                              <Button size="sm" variant="destructive" onClick={() => cancelReservation(reservation.id)}>
                                Cancel
                              </Button>
                            </div>
                          </Card>
                        )
                      })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>

        {showTableModal && editingTable && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Update Table {editingTable.number}</h3>
                <Button variant="ghost" size="sm" onClick={() => setShowTableModal(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Table Status</label>
                  <select
                    value={editingTable.status}
                    onChange={(e) =>
                      setEditingTable({
                        ...editingTable,
                        status: e.target.value as Table["status"],
                      })
                    }
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="reserved">Reserved</option>
                    <option value="cleaning">Cleaning</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="out-of-order">Out of Order</option>
                  </select>
                </div>

                {(editingTable.status === "occupied" || editingTable.status === "reserved") && (
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {editingTable.status === "occupied" ? "Customer Name" : "Party Name"}
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={editingTable.status === "occupied" ? "Enter customer name" : "Enter party name"}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => {
                      updateTableStatus(editingTable.id, editingTable.status, customerName)
                      setShowTableModal(false)
                      setEditingTable(null)
                      setCustomerName("")
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    Update Table
                  </Button>
                  <Button variant="outline" onClick={() => setShowTableModal(false)} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <ChatSystem isMinimized={isChatMinimized} onToggleMinimize={() => setIsChatMinimized(!isChatMinimized)} />
      </div>
    </div>
  )
}
