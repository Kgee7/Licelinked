import { ChatLayout } from "./_components/chat-layout";
import WhatsAppQR from "./_components/whatsapp-qr";

export default function WhatsappPage() {
    // For now, we will hardcode a single chat. 
    // In a real application, this would come from a database.
    const messages = [];
    
    return (
        <div className="h-[calc(100vh-5rem)]">
            <WhatsAppQR />
            <ChatLayout defaultMessages={messages} />
        </div>
    );
}
