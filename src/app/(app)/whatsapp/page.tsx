import { ChatLayout } from "./_components/chat-layout";

export default function WhatsappPage() {
    // For now, we will hardcode a single chat. 
    // In a real application, this would come from a database.
    const messages = [];
    
    return (
        <div className="h-[calc(100vh-5rem)]">
            <ChatLayout defaultMessages={messages} />
        </div>
    );
}
