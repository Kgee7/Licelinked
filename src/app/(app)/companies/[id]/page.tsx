'use client';

import React from 'react';
import { notFound, useParams } from 'next/navigation';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { companiesAtom } from "@/lib/data";
import { PlusCircle } from 'lucide-react';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { LicenseForm } from '../_components/license-form';
import { WorkerForm } from '../_components/worker-form';
import { useAtomValue } from 'jotai';

export default function CompanyDetailPage() {
  const params = useParams();
  const companies = useAtomValue(companiesAtom);
  const companyId = Array.isArray(params.id) ? params.id[0] : params.id;
  const company = companies.find((c) => c.id === companyId);
  const [activeTab, setActiveTab] = React.useState('licenses');
  const [isLicenseModalOpen, setLicenseModalOpen] = React.useState(false);
  const [isWorkerModalOpen, setWorkerModalOpen] = React.useState(false);

  if (!company) {
    notFound();
  }

  const getStatusBadge = (status: 'Active' | 'Expiring Soon' | 'Expired') => {
    switch (status) {
      case 'Active':
        return <Badge className="bg-green-600">Active</Badge>;
      case 'Expiring Soon':
        return <Badge variant="outline" className="border-yellow-500 text-yellow-700">Expiring Soon</Badge>;
      case 'Expired':
        return <Badge variant="destructive">Expired</Badge>;
    }
  };

  const AddButtonDialog = () => {
    if (activeTab === 'licenses') {
      return (
        <Dialog open={isLicenseModalOpen} onOpenChange={setLicenseModalOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="h-7 gap-1">
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-rap">Add License</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New License</DialogTitle>
              <DialogDescription>Fill in the details for the new license.</DialogDescription>
            </DialogHeader>
            <LicenseForm companyId={company.id} onSave={() => setLicenseModalOpen(false)} />
          </DialogContent>
        </Dialog>
      );
    }
    return (
      <Dialog open={isWorkerModalOpen} onOpenChange={setWorkerModalOpen}>
        <DialogTrigger asChild>
          <Button size="sm" className="h-7 gap-1">
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Worker</span>
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Worker</DialogTitle>
            <DialogDescription>Fill in the details for the new worker.</DialogDescription>
          </DialogHeader>
          <WorkerForm companyId={company.id} onSave={() => setWorkerModalOpen(false)} />
        </DialogContent>
      </Dialog>
    );
  };


  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>{company.name}</CardTitle>
          <CardDescription>
            Subscription Status:
            <Badge variant={company.subscriptionStatus === 'Active' ? 'default' : 'destructive'} className={`ml-2 ${company.subscriptionStatus === 'Active' ? 'bg-green-600' : ''}`}>
              {company.subscriptionStatus}
            </Badge>
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="licenses" onValueChange={setActiveTab}>
        <div className="flex items-center">
          <TabsList>
            <TabsTrigger value="licenses">Licenses</TabsTrigger>
            <TabsTrigger value="workers">Workers</TabsTrigger>
          </TabsList>
          <div className="ml-auto flex items-center gap-2">
            <AddButtonDialog />
          </div>
        </div>
        <TabsContent value="licenses">
          <Card>
            <CardHeader>
              <CardTitle>Licenses</CardTitle>
              <CardDescription>Manage all licenses for {company.name}.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>Expiration Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {company.licenses.map((license) => (
                    <TableRow key={license.id}>
                      <TableCell className="font-medium">{license.type}</TableCell>
                      <TableCell>{format(license.startDate, 'PPP')}</TableCell>
                      <TableCell>{format(license.expirationDate, 'PPP')}</TableCell>
                      <TableCell>{getStatusBadge(license.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="workers">
          <Card>
            <CardHeader>
              <CardTitle>Workers</CardTitle>
              <CardDescription>Manage all workers employed by {company.name}.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Civil ID</TableHead>
                    <TableHead>Passport No.</TableHead>
                    <TableHead>Passport Exp.</TableHead>
                    <TableHead>Residency Exp.</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {company.workers.map((worker) => (
                    <TableRow key={worker.id}>
                      <TableCell className="font-medium">{worker.name}</TableCell>
                      <TableCell>{worker.civilId}</TableCell>
                      <TableCell>{worker.passportNumber}</TableCell>
                      <TableCell>{format(worker.passportExpiration, 'PPP')}</TableCell>
                      <TableCell>{format(worker.residencyExpiration, 'PPP')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
