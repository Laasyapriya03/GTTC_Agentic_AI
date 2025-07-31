import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ThumbsUp, ThumbsDown, Bot, User } from "lucide-react";
import { type Message } from "@shared/schema";

interface MessageBubbleProps {
  message: Message;
  onFeedback?: (messageId: string) => void;
}

export default function MessageBubble({ message, onFeedback }: MessageBubbleProps) {
  const [feedbackGiven, setFeedbackGiven] = useState(false);
  const isUser = message.role === "user";

  const handleFeedback = (type: "helpful" | "not-helpful") => {
    if (onFeedback && !feedbackGiven) {
      onFeedback(message.id);
      setFeedbackGiven(true);
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const messageDate = new Date(date);
    const diffTime = Math.abs(now.getTime() - messageDate.getTime());
    const diffMinutes = Math.floor(diffTime / (1000 * 60));

    if (diffMinutes === 0) {
      return "Just now";
    } else if (diffMinutes === 1) {
      return "1 min ago";
    } else if (diffMinutes < 60) {
      return `${diffMinutes} min ago`;
    } else {
      const diffHours = Math.floor(diffMinutes / 60);
      if (diffHours === 1) {
        return "1 hour ago";
      } else if (diffHours < 24) {
        return `${diffHours} hours ago`;
      } else {
        return messageDate.toLocaleDateString();
      }
    }
  };

  if (isUser) {
    return (
      <div className="flex items-start space-x-3 justify-end">
        <div className="flex-1 max-w-2xl">
          <div className="bg-blue-600 rounded-xl p-4 text-white ml-auto">
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
          <div className="flex items-center justify-end space-x-2 mt-2">
            <span className="text-xs text-gray-500">
              {formatTimestamp(message.createdAt || new Date())}
            </span>
          </div>
        </div>
        <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
          <User className="h-4 w-4 text-gray-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start space-x-3">
      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
        <Bot className="h-4 w-4 text-white" />
      </div>
      <div className="flex-1">
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="prose prose-sm max-w-none">
            <p className="text-gray-900 whitespace-pre-wrap m-0">{message.content}</p>
          </div>
        </div>
        <div className="flex items-center space-x-4 mt-2">
          <span className="text-xs text-gray-500">
            {formatTimestamp(message.createdAt || new Date())}
          </span>
          {onFeedback && (
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleFeedback("helpful")}
                disabled={feedbackGiven}
                className={`h-6 w-6 p-0 ${
                  feedbackGiven 
                    ? "text-gray-400 cursor-not-allowed" 
                    : "text-green-600 hover:bg-green-50"
                }`}
                title="Helpful"
              >
                <ThumbsUp className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleFeedback("not-helpful")}
                disabled={feedbackGiven}
                className={`h-6 w-6 p-0 ${
                  feedbackGiven 
                    ? "text-gray-400 cursor-not-allowed" 
                    : "text-red-600 hover:bg-red-50"
                }`}
                title="Not helpful"
              >
                <ThumbsDown className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
