"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ZoomIn, ZoomOut, RotateCcw, Maximize2 } from "lucide-react"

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

interface FloorPlanProps {
  tables: Table[]
  onTableClick?: (table: Table) => void
  selectedTableId?: number
}

export default function FloorPlan({ tables, onTableClick, selectedTableId }: FloorPlanProps) {
  const [zoom, setZoom] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const getStatusColor = (status: Table["status"]) => {
    switch (status) {
      case "available":
        return "#22c55e"
      case "occupied":
        return "#ef4444"
      case "reserved":
        return "#eab308"
      case "cleaning":
        return "#6b7280"
      default:
        return "#d1d5db"
    }
  }

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.2, 2))
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.2, 0.5))
  const handleResetZoom = () => setZoom(1)

  const floorPlanContent = (
    <div className="relative bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg overflow-hidden">
      {/* Floor Plan Controls */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <Button size="sm" variant="outline" onClick={handleZoomOut} disabled={zoom <= 0.5}>
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button size="sm" variant="outline" onClick={handleResetZoom}>
          <RotateCcw className="w-4 h-4" />
        </Button>
        <Button size="sm" variant="outline" onClick={handleZoomIn} disabled={zoom >= 2}>
          <ZoomIn className="w-4 h-4" />
        </Button>
        {!isFullscreen && (
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Maximize2 className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-6xl h-[80vh]">
              <DialogHeader>
                <DialogTitle>Floor Plan - Full View</DialogTitle>
              </DialogHeader>
              <FloorPlan tables={tables} onTableClick={onTableClick} selectedTableId={selectedTableId} />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Floor Plan SVG */}
      <div className="w-full h-96 overflow-auto">
        <svg
          width="800"
          height="600"
          viewBox="0 0 800 600"
          className="w-full h-full"
          style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
        >
          {/* Background Areas */}
          {/* Window Area */}
          <rect
            x="50"
            y="50"
            width="700"
            height="100"
            fill="#e0f2fe"
            stroke="#0284c7"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
          <text x="400" y="105" textAnchor="middle" className="fill-blue-700 text-sm font-medium">
            Window Seating
          </text>

          {/* Center Area */}
          <rect
            x="150"
            y="200"
            width="500"
            height="200"
            fill="#f0fdf4"
            stroke="#16a34a"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
          <text x="400" y="305" textAnchor="middle" className="fill-green-700 text-sm font-medium">
            Center Dining
          </text>

          {/* Patio Area */}
          <rect
            x="50"
            y="450"
            width="300"
            height="100"
            fill="#fef3c7"
            stroke="#d97706"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
          <text x="200" y="505" textAnchor="middle" className="fill-amber-700 text-sm font-medium">
            Patio
          </text>

          {/* Private Area */}
          <rect
            x="450"
            y="450"
            width="300"
            height="100"
            fill="#fce7f3"
            stroke="#be185d"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
          <text x="600" y="505" textAnchor="middle" className="fill-pink-700 text-sm font-medium">
            Private Dining
          </text>

          {/* Kitchen/Bar Area */}
          <rect x="50" y="170" width="80" height="80" fill="#f3f4f6" stroke="#374151" strokeWidth="2" />
          <text x="90" y="215" textAnchor="middle" className="fill-gray-700 text-xs font-medium">
            Kitchen
          </text>

          <rect x="670" y="170" width="80" height="80" fill="#f3f4f6" stroke="#374151" strokeWidth="2" />
          <text x="710" y="215" textAnchor="middle" className="fill-gray-700 text-xs font-medium">
            Bar
          </text>

          {/* Entrance */}
          <rect x="350" y="570" width="100" height="20" fill="#d1d5db" stroke="#374151" strokeWidth="1" />
          <text x="400" y="585" textAnchor="middle" className="fill-gray-700 text-xs">
            Entrance
          </text>

          {/* Tables */}
          {tables.map((table) => {
            const isSelected = selectedTableId === table.id
            const statusColor = getStatusColor(table.status)

            return (
              <g key={table.id}>
                {/* Table Shape */}
                <rect
                  x={table.x}
                  y={table.y}
                  width={table.width}
                  height={table.height}
                  fill={statusColor}
                  stroke={isSelected ? "#000" : "#fff"}
                  strokeWidth={isSelected ? 3 : 2}
                  rx="8"
                  className="cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => onTableClick?.(table)}
                />

                {/* Table Number */}
                <text
                  x={table.x + table.width / 2}
                  y={table.y + table.height / 2 - 5}
                  textAnchor="middle"
                  className="fill-white text-sm font-bold pointer-events-none"
                >
                  {table.number}
                </text>

                {/* Capacity */}
                <text
                  x={table.x + table.width / 2}
                  y={table.y + table.height / 2 + 10}
                  textAnchor="middle"
                  className="fill-white text-xs pointer-events-none"
                >
                  {table.capacity} seats
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
        <h4 className="text-sm font-semibold mb-2">Status Legend</h4>
        <div className="flex flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span>Available</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span>Occupied</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-yellow-500 rounded"></div>
            <span>Reserved</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-gray-500 rounded"></div>
            <span>Cleaning</span>
          </div>
        </div>
      </div>
    </div>
  )

  return floorPlanContent
}
