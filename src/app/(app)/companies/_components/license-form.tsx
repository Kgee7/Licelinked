'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { License } from '@/lib/types';
import { cn } from '@/lib/utils';
import { format, differenceInDays } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { useSetAtom } from 'jotai';
import { companiesAtom } from '@/lib/data';

const licenseTypes = [
  'Commercial', 'Fire Department', 'Advertising', 'Health', 'Food', 'Camel Breeding', 
  'Sheep Breeding', 'Farm', 'Real Estate', 'Import'
] as const;

const licenseFormSchema = z.object({
  type: z.enum(licenseTypes),
  startDate: z.date(),
  expirationDate: z.date(),
});

type LicenseFormValues = z.infer<typeof licenseFormSchema>;

interface LicenseFormProps {
  license?: License;
  companyId: string;
  onSave: () => void;
}

export function LicenseForm({ license, companyId, onSave }: LicenseFormProps) {
  const { toast } = useToast();
  const setCompanies = useSetAtom(companiesAtom);

  const form = useForm<LicenseFormValues>({
    resolver: zodResolver(licenseFormSchema),
    defaultValues: license ? {
        ...license,
        startDate: new Date(license.startDate),
        expirationDate: new Date(license.expirationDate)
    } : {
        type: 'Commercial',
        startDate: new Date(),
        expirationDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
    },
  });

  function getStatus(expirationDate: Date): 'Active' | 'Expiring Soon' | 'Expired' {
    const today = new Date();
    const daysUntilExpiration = differenceInDays(expirationDate, today);
    if (daysUntilExpiration < 0) return 'Expired';
    if (daysUntilExpiration <= 90) return 'Expiring Soon';
    return 'Active';
  }

  function onSubmit(data: LicenseFormValues) {
    setCompanies(prev => prev.map(c => {
      if (c.id === companyId) {
        if (license) {
          // Update license
          const updatedLicenses = c.licenses.map(l => 
            l.id === license.id ? { ...l, ...data, status: getStatus(data.expirationDate) } : l
          );
          return { ...c, licenses: updatedLicenses };
        } else {
          // Add new license
          const newLicense: License = {
            id: (Date.now() + Math.random()).toString(),
            ...data,
            status: getStatus(data.expirationDate),
          };
          return { ...c, licenses: [...c.licenses, newLicense] };
        }
      }
      return c;
    }));

    toast({
      title: license ? 'License Updated' : 'License Added',
      description: `The ${data.type} license has been saved.`,
    });
    onSave();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>License Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select license type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {licenseTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="startDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Start Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="expirationDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Expiration Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Save license</Button>
      </form>
    </Form>
  );
}
