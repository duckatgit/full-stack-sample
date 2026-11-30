"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, Paperclip, ImageIcon, File, X } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function CollaborationChat() {
  const [messages, setMessages] = React.useState([
    {
      id: 1,
      sender: {
        name: "John Doe",
        avatar: "/placeholder.svg?height=40&width=40",
        initials: "JD",
        role: "developer",
      },
      content:
        "Hi there! I'm looking at the CSS file now. I think we should add some hover effects to the navigation links.",
      timestamp: "10:32 AM",
    },
    {
      id: 2,
      sender: {
        name: "You",
        avatar: "/placeholder.svg?height=40&width=40",
        initials: "YO",
        role: "vibe-coder",
      },
      content: "That's a good idea. Could you also check the responsive design for mobile screens?",
      timestamp: "10:34 AM",
    },
    {
      id: 3,
      sender: {
        name: "John Doe",
        avatar: "/placeholder.svg?height=40&width=40",
        initials: "JD",
        role: "developer",
      },
      content: "Sure, I'll take a look at that. I noticed the menu doesn't collapse properly on smaller screens.",
      timestamp: "10:36 AM",
    },
  ])
  const [inputValue, setInputValue] = React.useState("")
  const [attachments, setAttachments] = React.useState<File[]>([])
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  const handleSendMessage = () => {
    if (inputValue.trim() === "" && attachments.length === 0) return

    const newMessage = {
      id: messages.length + 1,
      sender: {
        name: "You",
        avatar: "/placeholder.svg?height=40&width=40",
        initials: "YO",
        role: "vibe-coder",
      },
      content: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      attachments: attachments.map((file) => ({
        name: file.name,
        type: file.type,
        size: file.size,
      })),
    }

    setMessages([...messages, newMessage])
    setInputValue("")
    setAttachments([])
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files)
      setAttachments((prev) => [...prev, ...filesArray])
    }
  }

  const handleRemoveAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index))
  }

  const triggerFileInput = (type: string) => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = type
      fileInputRef.current.click()
    }
  }

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  return (
    <div className="flex h-full flex-col">
      <Tabs defaultValue="chat" className="flex-1">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="chat">Chat</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>
        <TabsContent value="chat" className="flex h-[calc(100%-40px)] flex-col">
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div key={message.id} className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={message.sender.avatar || "/placeholder.svg"} alt={message.sender.name} />
                    <AvatarFallback>{message.sender.initials}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{message.sender.name}</span>
                      <span className="text-xs text-muted-foreground">{message.timestamp}</span>
                    </div>
                    <p className="text-sm">{message.content}</p>
                    {message.attachments && message.attachments.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {message.attachments.map((attachment, index) => (
                          <div key={index} className="flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs">
                            <File className="h-3 w-3" />
                            <span className="max-w-[120px] truncate">{attachment.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
          <div className="border-t p-4">
            {attachments.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-2">
                {attachments.map((file, index) => (
                  <div key={index} className="flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs">
                    <File className="h-3 w-3" />
                    <span className="max-w-[120px] truncate">{file.name}</span>
                    <button
                      onClick={() => handleRemoveAttachment(index)}
                      className="ml-1 rounded-full hover:bg-background p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSendMessage()
              }}
              className="flex gap-2"
            >
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="outline" size="icon" className="flex-shrink-0">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onClick={() => triggerFileInput("image/*")}>
                    <ImageIcon className="mr-2 h-4 w-4" />
                    <span>Image</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => triggerFileInput("*/*")}>
                    <File className="mr-2 h-4 w-4" />
                    <span>File</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Input
                placeholder="Type a message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" size="icon" className="flex-shrink-0">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </TabsContent>
        <TabsContent value="notes" className="flex h-[calc(100%-40px)] flex-col">
          <div className="flex-1 overflow-y-auto p-4">
            <div className="rounded-md border p-4">
              <h3 className="font-medium">Session Notes</h3>
              <ul className="mt-2 space-y-2 text-sm">
                <li>• Add hover effects to navigation links</li>
                <li>• Fix responsive menu for mobile screens</li>
                <li>• Update color scheme to match brand guidelines</li>
                <li>• Optimize images for faster loading</li>
              </ul>
            </div>
          </div>
          <div className="border-t p-4">
            <form className="flex gap-2">
              <Input placeholder="Add a note..." className="flex-1" />
              <Button size="icon" className="flex-shrink-0">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
