'use client'

import React, { useEffect, useRef, useState } from 'react';
import { useActions, useUIState } from 'ai/rsc';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Paperclip, SendHorizontal, Bot, User, X, Mic, FileText } from 'lucide-react';
import { automatedAIResponseWithData } from '@/ai/flows/whatsapp-response-generator';
import { summarizeWhatsappConversation } from '@/ai/flows/whatsapp-message-summarizer';
import { nanoid } from 'nanoid';
import { useToast } from '@/hooks/use-toast';
import { useAtomValue } from 'jotai';
import { companiesAtom } from '@/lib/data';
import type { Company } from '@/lib/types';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { TemplateDialog } from './template-dialog';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  media?: {
    type: 'image' | 'video' | 'audio';
    url: string;
  }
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
  const [media, setMedia] = useState<{type: 'image' | 'video' | 'audio', url: string} | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isBotActive, setIsBotActive] = useState(true);
  const [isTemplateModalOpen, setTemplateModalOpen] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const { toast } = useToast();
  const companies = useAtomValue(companiesAtom);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages, media]);
  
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


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const url = e.target?.result as string;
        if (file.type.startsWith('image/')) {
          setMedia({ type: 'image', url });
        } else if (file.type.startsWith('video/')) {
          setMedia({ type: 'video', url });
        } else {
            toast({
                variant: 'destructive',
                title: 'Unsupported File Type',
                description: 'Please select an image or video file.'
            })
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const audioChunks: Blob[] = [];
      
      mediaRecorder.ondataavailable = event => {
        audioChunks.push(event.data);
      };
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64data = reader.result as string;
          setMedia({ type: 'audio', url: base64data });
        };
      };
      
      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Microphone access denied:", error);
      toast({
        variant: 'destructive',
        title: 'Microphone Access Denied',
        description: 'Please enable microphone permissions in your browser settings.',
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };
  
  const handleMicPress = () => {
    startRecording();
  };

  const handleMicRelease = () => {
    stopRecording();
  };
  
  const sendMessage = async (content: string, mediaFile: typeof media = null) => {
    const userMessage: Message = { 
      id: nanoid(), 
      role: 'user', 
      content: content,
      ...(mediaFile && { media: mediaFile })
    };
    setMessages(prev => [...prev, userMessage]);
    
    // Clear inputs after sending
    setInput('');
    setMedia(null);
    
    if (!isBotActive) return;

    setIsLoading(true);
    
    try {
        const allCompanyDataForAI = formatAllCompanyDataForAI(companies);
        const result = await automatedAIResponseWithData({ 
          query: content, 
          allCompanies: allCompanyDataForAI,
          media: mediaFile?.url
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


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if ((!input.trim() && !media) || isLoading) return;
    sendMessage(input, media);
  };
  
  const handleSendTemplate = (message: string) => {
    sendMessage(message, null);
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
                {message.media?.type === 'image' && (
                  <img src={message.media.url} alt="Uploaded content" className="mb-2 rounded-md max-h-60" />
                )}
                {message.media?.type === 'video' && (
                  <video src={message.media.url} controls className="mb-2 rounded-md max-h-60" />
                )}
                {message.media?.type === 'audio' && (
                  <audio src={message.media.url} controls className="mb-2 w-full" />
                )}
                <p className="whitespace-pre-wrap">{message.content}</p>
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
            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleSummarize} disabled={isLoading}>Summarize Conversation</Button>
                <Button variant="outline" size="sm" onClick={() => setTemplateModalOpen(true)} disabled={isLoading}>
                    <FileText className="mr-2 h-4 w-4" />
                    Use Template
                </Button>
                <TemplateDialog isOpen={isTemplateModalOpen} onOpenChange={setTemplateModalOpen} onSend={handleSendTemplate} />
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="bot-switch" checked={isBotActive} onCheckedChange={setIsBotActive} />
              <Label htmlFor="bot-switch" className="text-xs text-muted-foreground">
                {isBotActive ? 'Bot Active' : 'Bot Inactive'}
              </Label>
            </div>
        </div>
        <form onSubmit={handleSubmit} className="relative">
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileChange}
            accept="image/*,video/*"
          />
          {media && (
            <div className="absolute bottom-full left-0 mb-2 w-full bg-muted p-2 rounded-md">
                <div className="relative">
                    {media.type === 'image' && (
                        <img src={media.url} alt="Preview" className="max-h-24 rounded-md" />
                    )}
                    {media.type === 'video' && (
                        <video src={media.url} controls className="max-h-24 rounded-md" />
                    )}
                    {media.type === 'audio' && (
                        <audio src={media.url} controls className="h-10 w-full" />
                    )}
                    <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className="absolute top-0 right-0 h-6 w-6 bg-black/50 hover:bg-black/75 text-white"
                        onClick={() => setMedia(null)}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </div>
          )}
          <Textarea
            placeholder="Type your message here..."
            className="min-h-[48px] w-full rounded-2xl p-4 pr-32"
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
            <Button 
                type="button" 
                size="icon" 
                variant="ghost"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
            >
              <Paperclip className="h-5 w-5" />
            </Button>
             <Button 
                type="button" 
                size="icon" 
                variant={isRecording ? "destructive" : "ghost"}
                onMouseDown={handleMicPress}
                onMouseUp={handleMicRelease}
                onTouchStart={handleMicPress}
                onTouchEnd={handleMicRelease}
                disabled={isLoading}
            >
              <Mic className="h-5 w-5" />
            </Button>
            <Button type="submit" size="icon" disabled={(!input.trim() && !media) || isLoading}>
              <SendHorizontal className="h-5 w-5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
