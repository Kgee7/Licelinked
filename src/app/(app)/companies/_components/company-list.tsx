'use client'

import React from 'react';
import Link from 'next/link';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { companiesAtom } from "@/lib/data";
import { ArrowUpRight, Edit, MoreHorizontal, Trash2 } from 'lucide-react';
import { useAtom } from 'jotai';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { AddCompanyButton } from './add-company-button';

export function CompanyList() {
    const [companies, setCompanies] = useAtom(companiesAtom);
    const { toast } = useToast();

    const handleDeleteCompany = (companyId: string) => {
        setCompanies(prev => prev.filter(c => c.id !== companyId));
        toast({
            title: 'Company Deleted',
            description: 'The company has been successfully deleted.',
        });
    };
    
    return (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Subscription</TableHead>
              <TableHead>Licenses</TableHead>
              <TableHead>Workers</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {companies.map((company) => (
              <TableRow key={company.id}>
                <TableCell className="font-medium">{company.name}</TableCell>
                <TableCell>
                  <Badge variant={company.subscriptionStatus === 'Active' ? 'default' : 'destructive'} className={company.subscriptionStatus === 'Active' ? 'bg-green-600' : ''}>
                    {company.subscriptionStatus}
                  </Badge>
                </TableCell>
                <TableCell>{company.licenses.length}</TableCell>
                <TableCell>{company.workers.length}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button asChild variant="ghost" size="icon">
                      <Link href={`/companies/${company.id}`}>
                        <ArrowUpRight className="h-4 w-4" />
                        <span className="sr-only">View Company</span>
                      </Link>
                    </Button>
                    <AddCompanyButton asChild company={company}>
                       <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Edit Company</span>
                        </Button>
                    </AddCompanyButton>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete Company</span>
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the company and all its data.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDeleteCompany(company.id)}>
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
    );
}
