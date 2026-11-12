"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  Bot,
  Camera,
  CheckCircle2,
  ChevronDown,
  Maximize2,
  Minimize2,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";

interface Message {
  id: string;
  sender: "user" | "bot";
  text: string;
  imageUrl?: string;
  guardrailStatus?: {
    passed: boolean;
    reason?: string;
  };
  outputValidation?: {
    is_valid?: boolean;
    hallucinations?: string[];
    preference_violations?: string[];
  };
  timestamp: string;
}

interface ChatDrawerProps {
  userId: number;
  userPreferencesSummary?: string;
}

const QUICK_PROMPTS = [
  "Show organic honey under $20",
  "What did I order previously?",
  "Find healthy snacks under $5",
  "Do you have almond milk in stock?",
];

export function ChatDrawer({ userId, userPreferencesSummary }: ChatDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-1",
      sender: "bot",
      text: "👋 Hello! I'm your Multimodal AI Grocery Assistant powered by Gemini 1.5 Flash and PostgreSQL.\n\nI can help you find products, check ingredients, verify past order receipts, or inspect photos of grocery items. What are you looking for today?",
      timestamp: "Just now",
      guardrailStatus: { passed: true },
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text && !selectedImage) return;

    const userMsgId = `user-${Date.now()}`;
    const userMsg: Message = {
      id: userMsgId,
      sender: "user",
      text: text || "Uploaded image inquiry",
      imageUrl: imagePreview || undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    const sentImageFile = selectedImage;
    removeImage();
    setIsLoading(true);

    try {
      let responseText = "";
      let guardrailStatus: { passed: boolean; reason?: string } = { passed: true };
      let outputValidation: any = null;

      if (sentImageFile) {
        // Multipart upload for photo queries
        const formData = new FormData();
        formData.append("message", text || "Please inspect this product image and find matching items.");
        formData.append("user_id", userId.toString());
        formData.append("file", sentImageFile);

        const res = await fetch("/api/chat/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        responseText = data.response;
        guardrailStatus = data.guardrail_status;
        outputValidation = data.output_validation;
      } else {
        // JSON chat query
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            user_id: userId,
          }),
        });

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        responseText = data.response;
        guardrailStatus = data.guardrail_status;
        outputValidation = data.output_validation;
      }

      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: responseText || "I've searched our store catalog.",
        guardrailStatus,
        outputValidation,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        sender: "bot",
        text: `Error connecting to shopping agent backend: ${err.message}. Please make sure the FastAPI backend is running on port 8000.`,
        guardrailStatus: { passed: false, reason: "connection_error" },
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Launcher Trigger */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-700 px-5 py-3.5 font-bold text-white shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl active:scale-95"
        >
          <div className="relative">
            <Sparkles className="h-5 w-5 animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-200 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300"></span>
            </span>
          </div>
          <span className="text-sm">Ask Shopping Agent</span>
        </button>
      )}

      {/* Floating Chat Drawer Window */}
      {isOpen && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl transition-all duration-300 ${
            isExpanded
              ? "h-[85vh] w-[95vw] sm:w-[680px]"
              : "h-[580px] w-[92vw] sm:w-[420px]"
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-emerald-700 via-teal-800 to-slate-900 p-4 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md">
                <Bot className="h-5 w-5 text-emerald-300" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-sm font-bold">
                  <span>NatureBounty AI</span>
                  <span className="rounded-full bg-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                    Free Tier 15 RPM
                  </span>
                </div>
                <div className="text-[11px] text-emerald-200/80">
                  User ID: {userId} • {userPreferencesSummary || "Alex (Organic / $20 cap)"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="rounded-lg p-1.5 text-emerald-100/70 hover:bg-white/10 hover:text-white transition-colors"
                title={isExpanded ? "Restore size" : "Expand window"}
              >
                {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-emerald-100/70 hover:bg-white/10 hover:text-white transition-colors"
                title="Close assistant"
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`flex max-w-[85%] items-start gap-2 ${
                    msg.sender === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      msg.sender === "user"
                        ? "bg-slate-900 text-white"
                        : "bg-emerald-600 text-white"
                    }`}
                  >
                    {msg.sender === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  </div>

                  <div
                    className={`rounded-2xl p-3.5 text-xs shadow-sm whitespace-pre-line leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-slate-900 text-white rounded-tr-none"
                        : "bg-white border border-slate-200/90 text-slate-800 rounded-tl-none"
                    }`}
                  >
                    {/* User Attached Image */}
                    {msg.imageUrl && (
                      <div className="relative mb-2.5 h-32 w-48 overflow-hidden rounded-xl border border-white/20">
                        <Image
                          src={msg.imageUrl}
                          alt="Uploaded query image"
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}

                    <div>{msg.text}</div>

                    {/* Guardrail & Anti-Hallucination Badges */}
                    {msg.sender === "bot" && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-[10px]">
                        {msg.guardrailStatus?.passed === false ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-700 border border-amber-200">
                            <AlertTriangle className="h-3 w-3" />
                            Zero-Cost Intercept: {msg.guardrailStatus.reason || "Guardrail"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 border border-emerald-200">
                            <ShieldCheck className="h-3 w-3" />
                            Guardrail Verified (0 LLM Cost)
                          </span>
                        )}

                        {msg.outputValidation?.is_valid && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 font-semibold text-blue-700 border border-blue-200">
                            <CheckCircle2 className="h-3 w-3" />
                            DB Validated (0% Hallucination)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <span className="mt-1 px-9 text-[10px] text-slate-400">{msg.timestamp}</span>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="rounded-2xl rounded-tl-none border border-slate-200 bg-white p-3 shadow-sm">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500"></span>
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:0.2s]"></span>
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:0.4s]"></span>
                    <span className="ml-1 text-[11px] font-medium text-slate-400">Agent thinking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Bar */}
          <div className="border-t border-slate-100 bg-white px-3 py-2">
            <div className="flex gap-1.5 overflow-x-auto pb-1 text-[11px]">
              {QUICK_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  disabled={isLoading}
                  onClick={() => sendMessage(prompt)}
                  className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 transition-all active:scale-95"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Image Upload Thumbnail Preview */}
          {imagePreview && (
            <div className="flex items-center justify-between border-t border-slate-100 bg-emerald-50/50 px-4 py-2">
              <div className="flex items-center gap-2">
                <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-emerald-300">
                  <Image src={imagePreview} alt="Selected photo" fill className="object-cover" />
                </div>
                <span className="text-xs font-semibold text-emerald-900 line-clamp-1">
                  {selectedImage?.name}
                </span>
              </div>
              <button
                onClick={removeImage}
                className="rounded-full p-1 text-slate-400 hover:bg-white hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Input Box */}
          <div className="border-t border-slate-200 bg-white p-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2"
            >
              {/* Photo Upload Button */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
                onChange={handleImageSelect}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                title="Upload product photo or label"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 transition-all active:scale-95"
              >
                <Camera className="h-4 w-4" />
              </button>

              {/* Text Input */}
              <input
                type="text"
                placeholder="Ask about groceries, nutrition, or past orders..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                disabled={isLoading}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 placeholder-slate-400 transition-all focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />

              {/* Send Button */}
              <button
                type="submit"
                disabled={isLoading || (!inputMessage.trim() && !selectedImage)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm transition-all hover:bg-emerald-700 disabled:opacity-40 active:scale-95"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

