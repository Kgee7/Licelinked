// NOTE: This component is a placeholder for a more complex chat layout.
// For the purpose of this scaffold, we are focusing on the chat interaction itself.

import { ChatPanel } from "./chat-panel";
import type { Message } from "./chat-panel";

interface ChatLayoutProps {
  defaultMessages: Message[];
}

export function ChatLayout({ defaultMessages }: ChatLayoutProps) {
  return (
    <div className="relative z-0 flex h-full w-full overflow-hidden">
      <div className="flex-1 flex-col overflow-hidden">
        <ChatPanel initialMessages={defaultMessages} />
      </div>
    </div>
  );
}
