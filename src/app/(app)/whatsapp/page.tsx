"use client";

import { useState, useEffect } from "react";
import { ChatLayout } from "./_components/chat-layout";
import WhatsAppQR from "./_components/whatsapp-qr";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function WhatsappPage() {
    const [isConnected, setIsConnected] = useState(false);
    const { toast } = useToast();
    
    // For now, we will hardcode a single chat. 
    // In a real application, this would come from a database.
    const messages = [];

    useEffect(() => {
        // Check connection status periodically
        const interval = setInterval(async () => {
            if (isConnected) {
                clearInterval(interval);
                return;
            }
            try {
                const response = await fetch('/api/qr-status');
                const data = await response.json();
                if (data.status === 'connected') {
                    setIsConnected(true);
                    toast({
                        title: 'WhatsApp Connected',
                        description: 'Your account has been successfully linked.',
                    });
                    clearInterval(interval);
                }
            } catch (error) {
                // Silently fail, let the QR component handle the main error
            }
        }, 3000); // Check every 3 seconds

        return () => clearInterval(interval);
    }, [isConnected, toast]);
    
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
