'use client'

import React from 'react';
import Link from 'next/link';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { mockCompanies } from "@/lib/data";
import { ArrowUpRight } from 'lucide-react';

export function CompanyList() {
    // In a real app, you would fetch this data.
    // For now, we use the mock data and update state on client-side interactions.
    const [companies, setCompanies] = React.useState(mockCompanies);
    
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
