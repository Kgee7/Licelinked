'use client'

import React, { useEffect, useRef, useState } from 'react';
import { useActions, useUIState } from 'ai/rsc';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Paperclip, SendHorizontal, Bot, User } from 'lucide-react';
import { automatedAIResponseWithData } from '@/ai/flows/whatsapp-response-generator';
import { summarizeWhatsappConversation } from '@/ai/flows/whatsapp-message-summarizer';
import { nanoid } from 'nanoid';
import { useToast } from '@/hooks/use-toast';
import { useAtomValue } from 'jotai';
import { companiesAtom } from '@/lib/data';
import type { Company } from '@/lib/types';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatPanelProps {
  initialMessages?: Message[];
}

// Helper to format company data to match the Zod schema for the AI flow
const formatAllCompanyDataForAI = (companies: Company[]) => {
  return companies.map(company => ({
    companyName: company.name,
    subscriptionStatus: company.subscriptionStatus,
    civilAffairsSignature: company.civilAffairsSignature,
    trafficSignature: company.trafficSignature,
    customsSignature: company.customsSignature,
    licenses: company.licenses.map(l => ({
      ...l,
      startDate: l.startDate.toISOString().split('T')[0],
      expirationDate: l.expirationDate.toISOString().split('T')[0],
    })),
    workers: company.workers.map(w => ({
      ...w,
      passportExpiration: w.passportExpiration.toISOString().split('T')[0],
      residencyExpiration: w.residencyExpiration.toISOString().split('T')[0],
    })),
  }));
};

export function ChatPanel({ initialMessages = [] }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isBotActive, setIsBotActive] = useState(true);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const companies = useAtomValue(companiesAtom);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);
  
  const handleSummarize = async () => {
    setIsLoading(true);
    const conversationText = messages.map(m => `${m.role}: ${m.content}`).join('\n');
    try {
        const result = await summarizeWhatsappConversation({ conversationText });
        setMessages(prev => [...prev, { id: nanoid(), role: 'system', content: `Summary: ${result.summary}` }]);
    } catch (error) {
        console.error("Summarization failed:", error);
        toast({
          variant: "destructive",
          title: "Summarization Failed",
          description: "Could not generate a summary for this conversation.",
        });
    } finally {
        setIsLoading(false);
    }
  };


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { id: nanoid(), role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    
    if (!isBotActive) return;

    setIsLoading(true);
    
    try {
        const allCompanyDataForAI = formatAllCompanyDataForAI(companies);
        const result = await automatedAIResponseWithData({ 
          query: input, 
          allCompanies: allCompanyDataForAI
        });
        const aiMessage: Message = { id: nanoid(), role: 'assistant', content: result.response };
        setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
        console.error("AI response failed:", error);
        const errorMessage: Message = { id: nanoid(), role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' };
        setMessages(prev => [...prev, errorMessage]);
        toast({
          variant: "destructive",
          title: "AI Response Error",
          description: "The AI chatbot could not be reached.",
        });
    } finally {
        setIsLoading(false);
    }
  };
  

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {messages.map((message) => (
            <div key={message.id} className={cn('flex items-start gap-3', message.role === 'user' ? 'justify-end' : '')}>
              {message.role !== 'user' && (
                <Avatar className="h-8 w-8">
                   <AvatarFallback>{message.role === 'assistant' ? <Bot /> : 'SYS'}</AvatarFallback>
                </Avatar>
              )}
              <div className={cn(
                'max-w-xs rounded-lg p-3 text-sm',
                message.role === 'user' ? 'bg-primary text-primary-foreground' : (message.role === 'system' ? 'bg-muted/50 border' : 'bg-muted')
              )}>
                {message.content}
              </div>
              {message.role === 'user' && (
                <Avatar className="h-8 w-8">
                    <AvatarFallback><User /></AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {isLoading && (
             <div className="flex items-start gap-3">
                <Avatar className="h-8 w-8">
                   <AvatarFallback><Bot /></AvatarFallback>
                </Avatar>
                <div className="max-w-xs rounded-lg p-3 text-sm bg-muted animate-pulse">
                    Typing...
                </div>
            </div>
          )}
        </div>
      </div>
      <div className="border-t bg-background p-4">
        <div className="flex items-center justify-between mb-2">
            <Button variant="outline" size="sm" onClick={handleSummarize} disabled={isLoading}>Summarize Conversation</Button>
            <div className="flex items-center space-x-2">
              <Switch id="bot-switch" checked={isBotActive} onCheckedChange={setIsBotActive} />
              <Label htmlFor="bot-switch" className="text-xs text-muted-foreground">
                {isBotActive ? 'Bot Active' : 'Bot Inactive'}
              </Label>
            </div>
        </div>
        <form onSubmit={handleSubmit} className="relative">
          <Textarea
            placeholder="Type your message here..."
            className="min-h-[48px] w-full rounded-2xl p-4 pr-24"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e as any);
              }
            }}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <Button type="button" size="icon" variant="ghost">
              <Paperclip className="h-5 w-5" />
            </Button>
            <Button type="submit" size="icon" disabled={!input.trim() || isLoading}>
              <SendHorizontal className="h-5 w-5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
