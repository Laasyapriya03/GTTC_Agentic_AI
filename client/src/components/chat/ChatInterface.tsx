import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import ChatHistory from "./ChatHistory";
import MessageBubble from "./MessageBubble";
import DocumentList from "./DocumentList";
import DocumentUploadModal from "../modals/DocumentUploadModal";
import FeedbackModal from "../modals/FeedbackModal";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { GraduationCap, Send, Upload, LogOut } from "lucide-react";
import { type Message } from "@shared/schema";

export default function ChatInterface() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState<{
    isOpen: boolean;
    messageId: string | null;
  }>({ isOpen: false, messageId: null });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { chatId?: string; content: string }) => {
      const response = await apiRequest("POST", "/api/chats/message", data);
      return response.json();
    },
    onSuccess: (data) => {
      setCurrentChatId(data.chatId);
      setMessages(prev => [...prev, data.userMessage, data.assistantMessage]);
      setMessageInput("");
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/logout");
    },
    onSuccess: () => {
      queryClient.clear();
      window.location.href = "/";
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    sendMessageMutation.mutate({
      chatId: currentChatId || undefined,
      content: messageInput.trim(),
    });
  };

  const handleNewChat = () => {
    setCurrentChatId(null);
    setMessages([]);
  };

  const handleChatSelect = (chatId: string, chatMessages: Message[]) => {
    setCurrentChatId(chatId);
    setMessages(chatMessages);
  };

  const handleFeedback = (messageId: string) => {
    setFeedbackModal({ isOpen: true, messageId });
  };

  // Welcome message for new chats
  const welcomeMessage: Message = {
    id: "welcome",
    chatId: "welcome",
    content: "Welcome to GTTC Assistant! I'm here to help you with questions about courses, registration, policies, campus resources, and academic procedures. How can I assist you today?",
    role: "assistant",
    createdAt: new Date(),
  };

  const displayMessages = messages.length === 0 ? [welcomeMessage] : messages;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">GTTC Assistant</h1>
              <p className="text-sm text-gray-600">AI-Powered Academic Support</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-600">{user?.email}</p>
              </div>
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-gray-600 font-medium">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </span>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Chat History</h2>
            <Button 
              onClick={handleNewChat}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              <span className="mr-2">+</span>
              New Chat
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4">
            <div className="px-6">
              <ChatHistory 
                onChatSelect={handleChatSelect}
                currentChatId={currentChatId}
              />
            </div>
            
            <div className="px-6">
              <DocumentList />
            </div>
          </div>

          <div className="p-4 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={() => setIsUploadModalOpen(true)}
              className="w-full border-blue-600 text-blue-600 hover:bg-blue-50"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload Documents
            </Button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-white">
          {/* Chat Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">GTTC Academic Assistant</h2>
                <p className="text-sm text-gray-600">Ask me anything about GTTC courses, policies, and procedures</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Online
                </span>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {displayMessages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                onFeedback={message.role === "assistant" && message.id !== "welcome" ? handleFeedback : undefined}
              />
            ))}
            {sendMessageMutation.isPending && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                </div>
                <div className="flex-1">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-gray-600">Thinking...</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Chat Input */}
          <div className="p-6 border-t border-gray-200">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex space-x-4">
                <div className="flex-1">
                  <Textarea
                    placeholder="Ask me about GTTC courses, policies, registration, or campus resources..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    className="resize-none"
                    rows={3}
                  />
                </div>
                <Button 
                  type="submit"
                  disabled={!messageInput.trim() || sendMessageMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 h-fit px-6 py-3"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Send
                </Button>
              </div>

              <div className="flex items-center space-x-4 text-xs text-gray-500">
                <div className="flex items-center space-x-1">
                  <span>ℹ️</span>
                  <span>I only answer GTTC-related questions</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span>🔒</span>
                  <span>Secure & Private</span>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Modals */}
      <DocumentUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
      />
      
      <FeedbackModal
        isOpen={feedbackModal.isOpen}
        messageId={feedbackModal.messageId}
        onClose={() => setFeedbackModal({ isOpen: false, messageId: null })}
      />
    </div>
  );
}
