"use client"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageCircle, Send, Phone, Video, CheckCheck, X, Minimize2 } from "lucide-react"
import { useAuth } from "./auth-provider"
import { format } from "date-fns"

interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  senderRole: "staff" | "customer" | "admin"
  content: string
  timestamp: Date
  type: "text" | "system" | "reservation"
  reservationId?: number
  isRead: boolean
}

interface ChatConversation {
  id: string
  participants: {
    id: string
    name: string
    role: "staff" | "customer" | "admin"
    isOnline: boolean
  }[]
  lastMessage?: ChatMessage
  unreadCount: number
  type: "direct" | "support" | "reservation"
  title: string
  createdAt: Date
}

interface ChatSystemProps {
  isMinimized?: boolean
  onToggleMinimize?: () => void
}

export default function ChatSystem({ isMinimized = false, onToggleMinimize }: ChatSystemProps) {
  const { user } = useAuth()
  const [conversations, setConversations] = useState<ChatConversation[]>([
    {
      id: "1",
      participants: [
        { id: "staff1", name: "Sarah (Staff)", role: "staff", isOnline: true },
        { id: "customer1", name: "John Customer", role: "customer", isOnline: true },
      ],
      lastMessage: {
        id: "msg1",
        senderId: "customer1",
        senderName: "John Customer",
        senderRole: "customer",
        content: "Hi, I'd like to change my reservation time for tonight",
        timestamp: new Date(Date.now() - 5 * 60000),
        type: "text",
        isRead: false,
      },
      unreadCount: 2,
      type: "support",
      title: "Reservation Support",
      createdAt: new Date(Date.now() - 30 * 60000),
    },
    {
      id: "2",
      participants: [
        { id: "admin1", name: "Manager Mike", role: "admin", isOnline: false },
        { id: "staff2", name: "Emma (Staff)", role: "staff", isOnline: true },
      ],
      lastMessage: {
        id: "msg2",
        senderId: "admin1",
        senderName: "Manager Mike",
        senderRole: "admin",
        content: "Please check table 6 - customer mentioned the chair is wobbly",
        timestamp: new Date(Date.now() - 15 * 60000),
        type: "text",
        isRead: true,
      },
      unreadCount: 0,
      type: "direct",
      title: "Staff Communication",
      createdAt: new Date(Date.now() - 60 * 60000),
    },
  ])

  const [activeConversation, setActiveConversation] = useState<string | null>(null)
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>({
    "1": [
      {
        id: "msg1-1",
        senderId: "customer1",
        senderName: "John Customer",
        senderRole: "customer",
        content: "Hi, I have a reservation for tonight at 7 PM",
        timestamp: new Date(Date.now() - 10 * 60000),
        type: "text",
        isRead: true,
      },
      {
        id: "msg1-2",
        senderId: "staff1",
        senderName: "Sarah (Staff)",
        senderRole: "staff",
        content: "Hello! Yes, I can see your reservation. How can I help you?",
        timestamp: new Date(Date.now() - 8 * 60000),
        type: "text",
        isRead: true,
      },
      {
        id: "msg1-3",
        senderId: "customer1",
        senderName: "John Customer",
        senderRole: "customer",
        content: "I'd like to change my reservation time for tonight. Is 8 PM available?",
        timestamp: new Date(Date.now() - 5 * 60000),
        type: "text",
        isRead: false,
      },
      {
        id: "msg1-4",
        senderId: "customer1",
        senderName: "John Customer",
        senderRole: "customer",
        content: "Also, can we get a table by the window?",
        timestamp: new Date(Date.now() - 4 * 60000),
        type: "text",
        isRead: false,
      },
    ],
    "2": [
      {
        id: "msg2-1",
        senderId: "admin1",
        senderName: "Manager Mike",
        senderRole: "admin",
        content: "Please check table 6 - customer mentioned the chair is wobbly",
        timestamp: new Date(Date.now() - 15 * 60000),
        type: "text",
        isRead: true,
      },
      {
        id: "msg2-2",
        senderId: "staff2",
        senderName: "Emma (Staff)",
        senderRole: "staff",
        content: "I'll check it right now and get maintenance if needed",
        timestamp: new Date(Date.now() - 12 * 60000),
        type: "text",
        isRead: true,
      },
    ],
  })

  const [newMessage, setNewMessage] = useState("")
  const [isTyping, setIsTyping] = useState<Record<string, boolean>>({})
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, activeConversation])

  const sendMessage = () => {
    if (!newMessage.trim() || !activeConversation || !user) return

    const message: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: user.id,
      senderName: user.name,
      senderRole: user.role,
      content: newMessage.trim(),
      timestamp: new Date(),
      type: "text",
      isRead: false,
    }

    setMessages((prev) => ({
      ...prev,
      [activeConversation]: [...(prev[activeConversation] || []), message],
    }))

    // Update conversation last message
    setConversations((prev) =>
      prev.map((conv) => (conv.id === activeConversation ? { ...conv, lastMessage: message } : conv)),
    )

    setNewMessage("")

    // Simulate response after a delay
    if (user.role === "customer") {
      setTimeout(() => {
        const response: ChatMessage = {
          id: `msg-${Date.now()}-response`,
          senderId: "staff1",
          senderName: "Sarah (Staff)",
          senderRole: "staff",
          content: "Thank you for your message. Let me check that for you right away.",
          timestamp: new Date(),
          type: "text",
          isRead: false,
        }

        setMessages((prev) => ({
          ...prev,
          [activeConversation]: [...(prev[activeConversation] || []), response],
        }))
      }, 2000)
    }
  }

  const markAsRead = (conversationId: string) => {
    setConversations((prev) => prev.map((conv) => (conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv)))

    setMessages((prev) => ({
      ...prev,
      [conversationId]: prev[conversationId]?.map((msg) => ({ ...msg, isRead: true })) || [],
    }))
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800"
      case "staff":
        return "bg-blue-100 text-blue-800"
      case "customer":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  const totalUnreadCount = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0)

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={onToggleMinimize}
          className="relative rounded-full w-12 h-12 bg-blue-500 hover:bg-blue-600 shadow-lg border-2 border-white"
          size="icon"
        >
          <MessageCircle className="w-5 h-5 text-white" />
          {totalUnreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 bg-red-500 text-white min-w-[18px] h-5 flex items-center justify-center text-xs border border-white">
              {totalUnreadCount > 9 ? "9+" : totalUnreadCount}
            </Badge>
          )}
        </Button>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 w-80 h-96 bg-white border border-gray-200 rounded-xl shadow-2xl z-50 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4" />
          <h3 className="font-medium text-sm">Chat Support</h3>
          {totalUnreadCount > 0 && (
            <Badge className="bg-red-500 text-white text-xs px-1.5 py-0.5">{totalUnreadCount}</Badge>
          )}
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleMinimize}
            className="text-white hover:bg-white/20 h-6 w-6 p-0"
          >
            <Minimize2 className="w-3 h-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleMinimize}
            className="text-white hover:bg-white/20 h-6 w-6 p-0"
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        {activeConversation || conversations.length > 0 ? (
          <>
            <div className="p-2 border-b bg-gray-50">
              <div className="flex items-center gap-2">
                <Avatar className="w-6 h-6">
                  <AvatarFallback className="text-xs bg-blue-100 text-blue-600">
                    {getInitials("Support Team")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-xs font-medium text-gray-800">Support Team</p>
                  <p className="text-xs text-green-600">● Online</p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-gray-500 hover:text-blue-600">
                    <Phone className="w-3 h-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-gray-500 hover:text-blue-600">
                    <Video className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>

            <ScrollArea className="flex-1 p-2">
              <div className="space-y-2">
                {(
                  messages[activeConversation || conversations[0]?.id] || [
                    {
                      id: "welcome",
                      senderId: "support",
                      senderName: "Support Team",
                      senderRole: "staff" as const,
                      content: "Hello! How can we help you today?",
                      timestamp: new Date(),
                      type: "text" as const,
                      isRead: true,
                    },
                  ]
                ).map((message) => {
                  const isOwnMessage = message.senderId === user?.id

                  return (
                    <div key={message.id} className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[75%] ${isOwnMessage ? "order-2" : "order-1"}`}>
                        <div
                          className={`p-2 rounded-lg text-sm ${
                            isOwnMessage
                              ? "bg-blue-500 text-white rounded-br-sm"
                              : "bg-gray-100 text-gray-800 rounded-bl-sm"
                          }`}
                        >
                          <p>{message.content}</p>
                          <div
                            className={`flex items-center gap-1 mt-1 ${isOwnMessage ? "justify-end" : "justify-start"}`}
                          >
                            <span className={`text-xs ${isOwnMessage ? "text-blue-100" : "text-gray-500"}`}>
                              {format(message.timestamp, "HH:mm")}
                            </span>
                            {isOwnMessage && (
                              <CheckCheck className={`w-3 h-3 ${message.isRead ? "text-blue-200" : "text-blue-300"}`} />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            <div className="p-2 border-t bg-gray-50">
              <div className="flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                  className="flex-1 text-sm border-gray-200 focus:border-blue-400"
                />
                <Button
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  size="sm"
                  className="bg-blue-500 hover:bg-blue-600 text-white px-3"
                >
                  <Send className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center p-4">
            <div>
              <MessageCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-xs text-gray-500 mb-2">Start a conversation</p>
              <Button
                onClick={() => setActiveConversation("1")}
                size="sm"
                className="bg-blue-500 hover:bg-blue-600 text-white text-xs"
              >
                Chat with Support
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
