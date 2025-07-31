import { GoogleGenAI } from "@google/genai";
import { gttcKnowledgeBase } from "./gttcKnowledgeBase";
import { storage } from "../storage";

// Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export class ChatService {
  isGTTCRelated(content: string): boolean {
    return gttcKnowledgeBase.isGTTCRelated(content);
  }

  generateChatTitle(content: string): string {
    const words = content.split(' ').slice(0, 6);
    return words.join(' ') + (content.split(' ').length > 6 ? '...' : '');
  }

  async generateResponse(userMessage: string, chatId: string): Promise<string> {
    try {
      // Get relevant knowledge base information
      const knowledgeBaseInfo = gttcKnowledgeBase.searchKnowledgeBase(userMessage);
      
      // Get recent chat history for context
      const messages = await storage.getChatMessages(chatId);
      const recentMessages = messages.slice(-10); // Last 10 messages for context

      // Build the prompt with GTTC knowledge
      const systemPrompt = gttcKnowledgeBase.getSystemPrompt();
      
      let contextPrompt = systemPrompt;
      if (knowledgeBaseInfo) {
        contextPrompt += `\n\nRelevant GTTC Information:\n${knowledgeBaseInfo}`;
      }

      // Add any uploaded documents context
      const documents = await storage.getAllDocuments();
      if (documents.length > 0) {
        const documentContext = documents
          .filter(doc => doc.content.toLowerCase().includes(userMessage.toLowerCase().split(' ')[0]))
          .slice(0, 3) // Limit to 3 most relevant documents
          .map(doc => `Document: ${doc.originalName}\nContent: ${doc.content.substring(0, 1000)}...`)
          .join('\n\n');
        
        if (documentContext) {
          contextPrompt += `\n\nAdditional GTTC Documents:\n${documentContext}`;
        }
      }

      // Build conversation history for context
      const conversationContext = recentMessages.slice(-6).map(msg => 
        `${msg.role === 'user' ? 'Student' : 'Assistant'}: ${msg.content}`
      ).join('\n\n');

      const fullPrompt = `${contextPrompt}\n\nConversation History:\n${conversationContext}\n\nStudent Question: ${userMessage}\n\nAssistant Response:`;

      const response = await genai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: fullPrompt,
      });

      return response.text || "I apologize, but I'm unable to generate a response at this time. Please try again.";
    } catch (error) {
      console.error("Error generating response:", error);
      return "I apologize, but I'm experiencing technical difficulties. Please try again later or contact technical support if the problem persists.";
    }
  }

  async analyzeQuestion(question: string): Promise<{
    isGTTCRelated: boolean;
    category: string;
    confidence: number;
  }> {
    try {
      const prompt = `You are an AI that analyzes whether questions are related to GTTC (Generic Technical Training College) academic matters. Respond with JSON in this format: { "isGTTCRelated": boolean, "category": string, "confidence": number }

Analyze this question: "${question}"`;

      const response = await genai.models.generateContent({
        model: "gemini-2.5-pro",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              isGTTCRelated: { type: "boolean" },
              category: { type: "string" },
              confidence: { type: "number" },
            },
            required: ["isGTTCRelated", "category", "confidence"],
          },
        },
        contents: prompt,
      });

      const result = JSON.parse(response.text || "{}");
      return {
        isGTTCRelated: result.isGTTCRelated || false,
        category: result.category || "general",
        confidence: Math.max(0, Math.min(1, result.confidence || 0))
      };
    } catch (error) {
      console.error("Error analyzing question:", error);
      return {
        isGTTCRelated: gttcKnowledgeBase.isGTTCRelated(question),
        category: "unknown",
        confidence: 0.5
      };
    }
  }
}

export const chatService = new ChatService();
