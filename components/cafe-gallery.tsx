"use client"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react"

interface GalleryImage {
  id: number
  src: string
  alt: string
  category: "interior" | "food" | "exterior" | "events"
  title: string
  description?: string
}

const galleryImages: GalleryImage[] = [
  {
    id: 1,
    src: "/placeholder-ai7i1.png",
    alt: "Main dining area",
    category: "interior",
    title: "Main Dining Area",
    description: "Our spacious main dining area with comfortable seating for all occasions",
  },
  {
    id: 2,
    src: "/placeholder-ai0eg.png",
    alt: "Window seating",
    category: "interior",
    title: "Window Seating",
    description: "Perfect spot for a quiet coffee with natural lighting",
  },
  {
    id: 3,
    src: "/outdoor-patio-dining.png",
    alt: "Outdoor patio",
    category: "exterior",
    title: "Outdoor Patio",
    description: "Enjoy your meal in our beautiful outdoor patio area",
  },
  {
    id: 4,
    src: "/elegant-private-dining.png",
    alt: "Private dining room",
    category: "interior",
    title: "Private Dining Room",
    description: "Intimate space perfect for special occasions and business meetings",
  },
  {
    id: 5,
    src: "/placeholder-rvuxm.png",
    alt: "Coffee and pastries",
    category: "food",
    title: "Artisanal Coffee & Pastries",
    description: "Freshly brewed coffee and house-made pastries",
  },
  {
    id: 6,
    src: "/gourmet-lunch.png",
    alt: "Lunch dishes",
    category: "food",
    title: "Gourmet Lunch Menu",
    description: "Fresh, locally-sourced ingredients in every dish",
  },
  {
    id: 7,
    src: "/welcoming-cafe.png",
    alt: "Cafe exterior",
    category: "exterior",
    title: "Welcoming Storefront",
    description: "Find us in the heart of downtown with easy street access",
  },
  {
    id: 8,
    src: "/birthday-celebration.png",
    alt: "Birthday celebration",
    category: "events",
    title: "Birthday Celebrations",
    description: "We love hosting special celebrations for our guests",
  },
]

export default function CafeGallery() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const categories = [
    { value: "all", label: "All Photos" },
    { value: "interior", label: "Interior" },
    { value: "food", label: "Food & Drinks" },
    { value: "exterior", label: "Exterior" },
    { value: "events", label: "Events" },
  ]

  const filteredImages =
    selectedCategory === "all" ? galleryImages : galleryImages.filter((img) => img.category === selectedCategory)

  const openLightbox = (image: GalleryImage) => {
    setSelectedImage(image)
    setCurrentImageIndex(filteredImages.findIndex((img) => img.id === image.id))
  }

  const closeLightbox = () => {
    setSelectedImage(null)
  }

  const nextImage = () => {
    const nextIndex = (currentImageIndex + 1) % filteredImages.length
    setCurrentImageIndex(nextIndex)
    setSelectedImage(filteredImages[nextIndex])
  }

  const prevImage = () => {
    const prevIndex = (currentImageIndex - 1 + filteredImages.length) % filteredImages.length
    setCurrentImageIndex(prevIndex)
    setSelectedImage(filteredImages[prevIndex])
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "interior":
        return "bg-blue-100 text-blue-800"
      case "food":
        return "bg-green-100 text-green-800"
      case "exterior":
        return "bg-orange-100 text-orange-800"
      case "events":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Cafe Gallery</CardTitle>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category.value}
                variant={selectedCategory === category.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.value)}
              >
                {category.label}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredImages.map((image) => (
              <Card key={image.id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
                <div className="relative">
                  <img
                    src={image.src || "/placeholder.svg"}
                    alt={image.alt}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    onClick={() => openLightbox(image)}
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                    <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <Badge className={`absolute top-2 right-2 ${getCategoryColor(image.category)}`}>
                    {image.category}
                  </Badge>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-sm mb-1">{image.title}</h3>
                  {image.description && <p className="text-xs text-muted-foreground">{image.description}</p>}
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredImages.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No images found for this category</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Lightbox Dialog */}
      <Dialog open={!!selectedImage} onOpenChange={closeLightbox}>
        <DialogContent className="max-w-4xl p-0">
          {selectedImage && (
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 z-10 bg-black/50 hover:bg-black/70 text-white"
                onClick={closeLightbox}
              >
                <X className="w-4 h-4" />
              </Button>

              {filteredImages.length > 1 && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white"
                    onClick={prevImage}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white"
                    onClick={nextImage}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </>
              )}

              <img
                src={selectedImage.src || "/placeholder.svg"}
                alt={selectedImage.alt}
                className="w-full h-auto max-h-[80vh] object-contain"
              />

              <div className="p-4 bg-white">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-semibold">{selectedImage.title}</h3>
                  <Badge className={getCategoryColor(selectedImage.category)}>{selectedImage.category}</Badge>
                </div>
                {selectedImage.description && <p className="text-muted-foreground">{selectedImage.description}</p>}
                <p className="text-sm text-muted-foreground mt-2">
                  {currentImageIndex + 1} of {filteredImages.length}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
