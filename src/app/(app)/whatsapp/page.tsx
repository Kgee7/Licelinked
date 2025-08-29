"use client";

import { useState } from "react";
import { ChatLayout } from "./_components/chat-layout";
import WhatsAppQR from "./_components/whatsapp-qr";
import { Card, CardContent } from "@/components/ui/card";

export default function WhatsappPage() {
    const [isConnected, setIsConnected] = useState(false);
    
    // For now, we will hardcode a single chat. 
    // In a real application, this would come from a database.
    const messages = [];
    
    return (
        <div className="h-[calc(100vh-5rem)] flex items-center justify-center">
            {isConnected ? (
                <ChatLayout defaultMessages={messages} />
            ) : (
                <Card className="w-full max-w-md">
                    <CardContent className="p-6">
                        <WhatsAppQR onConnect={() => setIsConnected(true)} />
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
