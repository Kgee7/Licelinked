'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Company } from '@/lib/types';
import { useSetAtom } from 'jotai';
import { companiesAtom } from '@/lib/data';
import { Switch } from '@/components/ui/switch';

const companyFormSchema = z.object({
  name: z.string().min(1, 'Company name is required'),
  subscriptionStatus: z.enum(['Active', 'Inactive']),
  civilAffairsSignature: z.boolean(),
  trafficSignature: z.boolean(),
  customsSignature: z.boolean(),
});

type CompanyFormValues = z.infer<typeof companyFormSchema>;

interface CompanyFormProps {
  company?: Company;
  onSave: () => void;
}

export function CompanyForm({ company, onSave }: CompanyFormProps) {
  const { toast } = useToast();
  const setCompanies = useSetAtom(companiesAtom);

  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: {
      name: company?.name || '',
      subscriptionStatus: company?.subscriptionStatus || 'Active',
      civilAffairsSignature: company?.civilAffairsSignature || false,
      trafficSignature: company?.trafficSignature || false,
      customsSignature: company?.customsSignature || false,
    },
  });

  function onSubmit(data: CompanyFormValues) {
    if (company) {
      // Update existing company
      setCompanies(prev =>
        prev.map(c =>
          c.id === company.id ? { ...c, ...data } : c
        )
      );
    } else {
      // Add new company
      const newCompany: Company = {
        id: (Date.now() + Math.random()).toString(),
        ...data,
        licenses: [],
        workers: [],
      };
      setCompanies(prev => [...prev, newCompany]);
    }
    toast({
      title: company ? 'Company Updated' : 'Company Added',
      description: `The company "${data.name}" has been saved.`,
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
              <FormLabel>Company Name</FormLabel>
              <FormControl>
                <Input placeholder="Innovate Solutions Ltd." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="subscriptionStatus"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Subscription Status</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="space-y-4">
          <FormLabel>Approved Signatures</FormLabel>
          <FormField
            control={form.control}
            name="civilAffairsSignature"
            render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                        <FormLabel>Civil Affairs</FormLabel>
                    </div>
                    <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="trafficSignature"
            render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                        <FormLabel>Traffic</FormLabel>
                    </div>
                    <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="customsSignature"
            render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                        <FormLabel>Customs</FormLabel>
                    </div>
                    <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                </FormItem>
            )}
            />
        </div>
        <Button type="submit">Save company</Button>
      </form>
    </Form>
  );
}
