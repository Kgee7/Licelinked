'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { MessageTemplate } from '@/lib/settings';
import { useSetAtom } from 'jotai';
import { messageTemplatesAtom } from '@/lib/settings';
import { Textarea } from '@/components/ui/textarea';

const templateFormSchema = z.object({
  name: z.string().min(1, 'Template name is required'),
  content: z.string().min(1, 'Template content is required'),
});

type TemplateFormValues = z.infer<typeof templateFormSchema>;

interface TemplateFormProps {
  template?: MessageTemplate;
  onSave: () => void;
}

export function TemplateForm({ template, onSave }: TemplateFormProps) {
  const { toast } = useToast();
  const setTemplates = useSetAtom(messageTemplatesAtom);

  const form = useForm<TemplateFormValues>({
    resolver: zodResolver(templateFormSchema),
    defaultValues: {
      name: template?.name || '',
      content: template?.content || '',
    },
  });

  function onSubmit(data: TemplateFormValues) {
    if (template) {
      // Update existing template
      setTemplates(prev =>
        prev.map(t =>
          t.id === template.id ? { ...t, ...data } : t
        )
      );
    } else {
      // Add new template
      const newTemplate: MessageTemplate = {
        id: (Date.now() + Math.random()).toString(),
        ...data,
      };
      setTemplates(prev => [...prev, newTemplate]);
    }
    toast({
      title: template ? 'Template Updated' : 'Template Added',
      description: `The template "${data.name}" has been saved.`,
    });
    onSave();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Template Name</FormLabel>
              <FormControl>
                <Input placeholder="Welcome Message" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Template Content</FormLabel>
              <FormControl>
                <Textarea placeholder="Hello {{name}}, welcome to our service!" {...field} rows={5} />
              </FormControl>
               <p className="text-xs text-muted-foreground">Use variables like `{'{{companyName}}'}` or `{'{{workerName}}'}`.</p>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Save Template</Button>
      </form>
    </Form>
  );
}
