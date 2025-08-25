import Link from 'next/link';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { mockCompanies } from "@/lib/data";
import { ArrowUpRight, PlusCircle } from 'lucide-react';

export default function CompaniesPage() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center">
        <div className="grid gap-2">
          <CardTitle>Companies</CardTitle>
          <CardDescription>Manage company data, licenses, and workers.</CardDescription>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" className="h-7 gap-1">
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Company</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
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
            {mockCompanies.map((company) => (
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
      </CardContent>
    </Card>
  );
}
