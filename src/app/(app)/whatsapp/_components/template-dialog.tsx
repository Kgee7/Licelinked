'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAtomValue } from 'jotai';
import { messageTemplatesAtom } from '@/lib/settings';

interface TemplateDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSend: (message: string) => void;
}

export function TemplateDialog({ isOpen, onOpenChange, onSend }: TemplateDialogProps) {
  const templates = useAtomValue(messageTemplatesAtom);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [variables, setVariables] = useState<Record<string, string>>({});

  const selectedTemplate = templates.find(t => t.id === selectedTemplateId);
  const templateVariables = selectedTemplate?.content.match(/\{\{(.*?)\}\}/g)?.map(v => v.slice(2, -2)) || [];

  const handleVariableChange = (name: string, value: string) => {
    setVariables(prev => ({ ...prev, [name]: value }));
  };

  const handleSend = () => {
    if (!selectedTemplate) return;

    let message = selectedTemplate.content;
    for (const key in variables) {
      message = message.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), variables[key]);
    }
    onSend(message);
    onOpenChange(false);
    setSelectedTemplateId(null);
    setVariables({});
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send a Message Template</DialogTitle>
          <DialogDescription>
            Select a template, fill in the variables, and send the message.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="template-select">Select Template</Label>
            <Select onValueChange={setSelectedTemplateId}>
              <SelectTrigger id="template-select">
                <SelectValue placeholder="Choose a template..." />
              </SelectTrigger>
              <SelectContent>
                {templates.map(template => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedTemplate && templateVariables.length > 0 && (
            <div className="space-y-4 rounded-md border p-4">
              <h4 className="font-medium">Fill in Variables</h4>
              {templateVariables.map(variable => (
                <div key={variable} className="space-y-2">
                  <Label htmlFor={`var-${variable}`}>{variable}</Label>
                  <Input
                    id={`var-${variable}`}
                    placeholder={`Enter value for ${variable}`}
                    onChange={e => handleVariableChange(variable, e.target.value)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
        <Button onClick={handleSend} disabled={!selectedTemplateId}>Send Message</Button>
      </DialogContent>
    </Dialog>
  );
}
