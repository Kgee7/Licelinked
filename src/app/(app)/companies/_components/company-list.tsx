'use client'

import React from 'react';
import Link from 'next/link';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { companiesAtom } from "@/lib/data";
import { ArrowUpRight } from 'lucide-react';
import { useAtomValue } from 'jotai';

export function CompanyList() {
    const companies = useAtomValue(companiesAtom);
    
    return (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Subscription</TableHead>
              <TableHead>Licenses</TableHead>
              <TableHead>Workers</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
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
                  <Button asChild variant="ghost" size="icon">
                    <Link href={`/companies/${company.id}`}>
                      <ArrowUpRight className="h-4 w-4" />
                      <span className="sr-only">View Company</span>
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
    );
}
