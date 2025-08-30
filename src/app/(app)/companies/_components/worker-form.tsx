'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import type { Worker } from '@/lib/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { useSetAtom } from 'jotai';
import { companiesAtom } from '@/lib/data';

const workerFormSchema = z.object({
  name: z.string().min(1, 'Worker name is required'),
  civilId: z.string().min(1, 'Civil ID is required'),
  passportNumber: z.string().min(1, 'Passport number is required'),
  driversLicenseNumber: z.string().optional(),
  passportExpiration: z.date(),
  residencyExpiration: z.date(),
});

type WorkerFormValues = z.infer<typeof workerFormSchema>;

interface WorkerFormProps {
  worker?: Worker;
  companyId: string;
  onSave: () => void;
}

export function WorkerForm({ worker, companyId, onSave }: WorkerFormProps) {
  const { toast } = useToast();
  const setCompanies = useSetAtom(companiesAtom);

  const form = useForm<WorkerFormValues>({
    resolver: zodResolver(workerFormSchema),
    defaultValues: worker ? {
        ...worker,
        passportExpiration: new Date(worker.passportExpiration),
        residencyExpiration: new Date(worker.residencyExpiration),
    } : {
        name: '',
        civilId: '',
        passportNumber: '',
        driversLicenseNumber: '',
        passportExpiration: new Date(new Date().setFullYear(new Date().getFullYear() + 5)),
        residencyExpiration: new Date(new Date().setFullYear(new Date().getFullYear() + 2)),
    },
  });

  function onSubmit(data: WorkerFormValues) {
    setCompanies(prev => prev.map(c => {
      if (c.id === companyId) {
        if (worker) {
          // Update worker
          const updatedWorkers = c.workers.map(w => 
            w.id === worker.id ? { ...w, ...data } : w
          );
          return { ...c, workers: updatedWorkers };
        } else {
          // Add new worker
          const newWorker: Worker = {
            id: (Date.now() + Math.random()).toString(),
            ...data,
            driversLicenseNumber: data.driversLicenseNumber || '',
          };
          return { ...c, workers: [...c.workers, newWorker] };
        }
      }
      return c;
    }));

    toast({
      title: worker ? 'Worker Updated' : 'Worker Added',
      description: `Details for ${data.name} have been saved.`,
    });
    onSave();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="civilId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Civil ID</FormLabel>
              <FormControl>
                <Input placeholder="123456789012" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="passportNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Passport No.</FormLabel>
              <FormControl>
                <Input placeholder="A12345678" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="driversLicenseNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Driver's License No. (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="987654321" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="passportExpiration"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Passport Expiration</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                    >
                      {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="residencyExpiration"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Residency Expiration</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                    >
                      {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Save worker</Button>
      </form>
    </Form>
  );
}
