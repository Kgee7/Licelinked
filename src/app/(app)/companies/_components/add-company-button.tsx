'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { PlusCircle } from 'lucide-react';
import { CompanyForm } from './company-form';
import type { Company } from '@/lib/types';

interface AddCompanyButtonProps {
    company?: Company;
    onEdit?: () => void;
    asChild?: boolean;
}


export function AddCompanyButton({ company, onEdit, asChild }: AddCompanyButtonProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleSave = () => {
    setIsOpen(false);
    if (onEdit) onEdit();
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {asChild ? (
            <Button variant="ghost" size="icon">
                {company ? 'Edit' : <PlusCircle className="h-3.5 w-3.5" />}
            </Button>
        ) : (
            <Button size="sm" className="h-7 gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Company</span>
            </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{company ? 'Edit Company' : 'Add New Company'}</DialogTitle>
          <DialogDescription>
            {company ? "Update the company details." : "Enter the details for the new company."}
          </DialogDescription>
        </DialogHeader>
        <CompanyForm company={company} onSave={handleSave} />
      </DialogContent>
    </Dialog>
  );
}
