"use client";

import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, User, Bot, Mail, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
    id: string;
    text: string;
    sender: "user" | "bot";
    timestamp: Date;
}

export function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "1",
            text: "Hi there! 👋 I'm your FinAI assistant. How can I help you today?",
            sender: "bot",
            timestamp: new Date(),
        },
    ]);
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSendMessage = () => {
        if (!inputValue.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            text: inputValue,
            sender: "user",
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInputValue("");

        // Simulate bot response
        setTimeout(() => {
            const botResponse = generateBotResponse(userMessage.text);
            setMessages((prev) => [...prev, botResponse]);
        }, 1000);
    };

    const generateBotResponse = (text: string): Message => {
        const lowerText = text.toLowerCase();
        let responseText = "I'm still learning! For complex queries, please contact our support team.";

        if (lowerText.includes("hello") || lowerText.includes("hi") || lowerText.includes("hey")) {
            responseText = "Hello! 👋 How can I assist you with your finances today?";
        } else if (
            lowerText.includes("support") ||
            lowerText.includes("help") ||
            lowerText.includes("contact") ||
            lowerText.includes("mail") ||
            lowerText.includes("email")
        ) {
            responseText = "You can reach our support team via email at support@finai.com 📧 or call us at +1-800-123-4567 📞. We're here 24/7!";
        } else if (lowerText.includes("goal")) {
            responseText = "You can set and track your financial goals in the 'Goals' section of the dashboard 🎯.";
        } else if (lowerText.includes("budget")) {
            responseText = "Manage your monthly budgets in the 'Budget' tab to keep your spending on track  Piggy Bank.";
        } else if (lowerText.includes("transaction") || lowerText.includes("spend")) {
            responseText = "You can view your recent transactions on the 'Transactions' page or add a new one from the dashboard overview.";
        } else if (lowerText.includes("app") || lowerText.includes("version")) {
            responseText = "You are currently using FinAI v1.1.2-stable.";
        }

        return {
            id: (Date.now() + 1).toString(),
            text: responseText,
            sender: "bot",
            timestamp: new Date(),
        };
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            handleSendMessage();
        }
    };

    // Toggle Function
    const toggleChat = () => setIsOpen(!isOpen);

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={toggleChat}
                className="fixed bottom-6 right-6 z-50 p-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 text-white group"
                aria-label="Open Support Chat"
            >
                {isOpen ? (
                    <X size={28} />
                ) : (
                    // Use an image if provided, otherwise fallback to MessageCircle
                    <div className="relative">
                        {/* Custom Icon */}
                        <img src="/chatbot-icon.svg" alt="Chat" className="w-10 h-10 rounded-full" />
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-slate-900"></span>
                    </div>
                )}
            </button>

            {/* Chat Window */}
            <div
                className={cn(
                    "fixed bottom-24 right-6 z-50 w-80 md:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col transition-all duration-300 origin-bottom-right overflow-hidden",
                    isOpen
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 translate-y-10 pointer-events-none"
                )}
                style={{ maxHeight: "calc(100vh - 120px)" }}
            >
                {/* Header */}
                <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shadow-lg overflow-hidden shrink-0">
                        <img src="/chatbot-icon.svg" alt="Bot" className="w-full h-full object-cover" />
                    </div>
                    <div>
                        <h3 className="font-bold text-white text-sm">FinAI Support</h3>
                        <p className="text-xs text-green-400 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
                            Online
                        </p>
                    </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/50 min-h-[300px] max-h-[400px]">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={cn(
                                "flex w-full",
                                msg.sender === "user" ? "justify-end" : "justify-start"
                            )}
                        >
                            <div
                                className={cn(
                                    "max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm",
                                    msg.sender === "user"
                                        ? "bg-blue-600 text-white rounded-tr-none"
                                        : "bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700"
                                )}
                            >
                                {msg.text}
                                <div
                                    className={cn(
                                        "text-[10px] mt-1 opacity-70",
                                        msg.sender === "user" ? "text-blue-100 placeholder:text-right" : "text-slate-400"
                                    )}
                                >
                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-3 bg-slate-950 border-t border-slate-800">
                    <div className="flex items-center gap-2 bg-slate-900 rounded-full border border-slate-800 px-4 py-2 focus-within:border-blue-500 transition-colors">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={handleKeyPress}
                            placeholder="Type a message..."
                            className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                        />
                        <button
                            onClick={handleSendMessage}
                            disabled={!inputValue.trim()}
                            className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Send size={14} />
                        </button>
                    </div>
                    <div className="text-center mt-2">
                        <p className="text-[10px] text-slate-500">
                            Powered by <span className="font-bold text-slate-400">FinAI</span>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
