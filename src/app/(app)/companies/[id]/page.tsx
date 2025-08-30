'use client';

import React from 'react';
import { notFound, useParams } from 'next/navigation';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { companiesAtom } from "@/lib/data";
import { Edit, PlusCircle, Trash2, Check, X } from 'lucide-react';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { LicenseForm } from '../_components/license-form';
import { WorkerForm } from '../_components/worker-form';
import { useAtom } from 'jotai';
import { useToast } from '@/hooks/use-toast';
import type { License, Worker } from '@/lib/types';

export default function CompanyDetailPage() {
  const params = useParams();
  const [companies, setCompanies] = useAtom(companiesAtom);
  const { toast } = useToast();
  const companyId = Array.isArray(params.id) ? params.id[0] : params.id;
  const company = companies.find((c) => c.id === companyId);
  const [activeTab, setActiveTab] = React.useState('licenses');
  
  const [isLicenseModalOpen, setLicenseModalOpen] = React.useState(false);
  const [isWorkerModalOpen, setWorkerModalOpen] = React.useState(false);

  const [selectedLicense, setSelectedLicense] = React.useState<License | undefined>(undefined);
  const [selectedWorker, setSelectedWorker] = React.useState<Worker | undefined>(undefined);

  if (!company) {
    notFound();
  }

  const handleEditLicense = (license: License) => {
    setSelectedLicense(license);
    setLicenseModalOpen(true);
  };

  const handleAddLicense = () => {
    setSelectedLicense(undefined);
    setLicenseModalOpen(true);
  };
  
  const handleEditWorker = (worker: Worker) => {
    setSelectedWorker(worker);
    setWorkerModalOpen(true);
  };
  
  const handleAddWorker = () => {
    setSelectedWorker(undefined);
    setWorkerModalOpen(true);
  };
  
  const handleDeleteLicense = (licenseId: string) => {
    setCompanies(prev =>
      prev.map(c =>
        c.id === companyId
          ? { ...c, licenses: c.licenses.filter(l => l.id !== licenseId) }
          : c
      )
    );
    toast({
      title: 'License Deleted',
      description: 'The license has been successfully deleted.',
    });
  };

  const handleDeleteWorker = (workerId: string) => {
    setCompanies(prev =>
      prev.map(c =>
        c.id === companyId
          ? { ...c, workers: c.workers.filter(w => w.id !== workerId) }
          : c
      )
    );
    toast({
      title: 'Worker Deleted',
      description: 'The worker has been successfully deleted.',
    });
  };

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

  const SignatureStatus = ({ label, approved }: { label: string; approved: boolean }) => (
    <div className="flex items-center gap-2 text-sm">
      {approved ? (
        <Check className="h-4 w-4 text-green-600" />
      ) : (
        <X className="h-4 w-4 text-destructive" />
      )}
      <span className={approved ? 'text-foreground' : 'text-muted-foreground'}>{label}</span>
    </div>
  );

  const AddButtonDialog = () => {
    if (activeTab === 'licenses') {
      return (
        <Dialog open={isLicenseModalOpen} onOpenChange={(isOpen) => { setLicenseModalOpen(isOpen); if (!isOpen) setSelectedLicense(undefined); }}>
          <DialogTrigger asChild>
            <Button size="sm" className="h-7 gap-1" onClick={handleAddLicense}>
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add License</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedLicense ? 'Edit License' : 'Add New License'}</DialogTitle>
              <DialogDescription>
                {selectedLicense ? 'Update the details for this license.' : 'Fill in the details for the new license.'}
              </DialogDescription>
            </DialogHeader>
            <LicenseForm 
              companyId={company.id} 
              license={selectedLicense} 
              onSave={() => { setLicenseModalOpen(false); setSelectedLicense(undefined); }} 
            />
          </DialogContent>
        </Dialog>
      );
    }
    return (
      <Dialog open={isWorkerModalOpen} onOpenChange={(isOpen) => { setWorkerModalOpen(isOpen); if (!isOpen) setSelectedWorker(undefined); }}>
        <DialogTrigger asChild>
          <Button size="sm" className="h-7 gap-1" onClick={handleAddWorker}>
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Worker</span>
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedWorker ? 'Edit Worker' : 'Add New Worker'}</DialogTitle>
            <DialogDescription>
                {selectedWorker ? 'Update the details for this worker.' : 'Fill in the details for the new worker.'}
            </DialogDescription>
          </DialogHeader>
          <WorkerForm 
            companyId={company.id} 
            worker={selectedWorker}
            onSave={() => { setWorkerModalOpen(false); setSelectedWorker(undefined); }} 
          />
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
        <CardContent>
            <h3 className="text-md font-semibold mb-2">Approved Signatures</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <SignatureStatus label="Civil Affairs" approved={company.civilAffairsSignature} />
                <SignatureStatus label="Traffic" approved={company.trafficSignature} />
                <SignatureStatus label="Customs" approved={company.customsSignature} />
            </div>
        </CardContent>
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
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {company.licenses.map((license) => (
                    <TableRow key={license.id}>
                      <TableCell className="font-medium">{license.type}</TableCell>
                      <TableCell>{format(license.startDate, 'PPP')}</TableCell>
                      <TableCell>{format(license.expirationDate, 'PPP')}</TableCell>
                      <TableCell>{getStatusBadge(license.status)}</TableCell>
                       <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEditLicense(license)}>
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Edit License</span>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Delete License</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the license.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteLicense(license.id)}>
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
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
                    <TableHead>Driver's License</TableHead>
                    <TableHead>Passport Exp.</TableHead>
                    <TableHead>Residency Exp.</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {company.workers.map((worker) => (
                    <TableRow key={worker.id}>
                      <TableCell className="font-medium">{worker.name}</TableCell>
                      <TableCell>{worker.civilId}</TableCell>
                      <TableCell>{worker.passportNumber}</TableCell>
                      <TableCell>{worker.driversLicenseNumber || 'N/A'}</TableCell>
                      <TableCell>{format(worker.passportExpiration, 'PPP')}</TableCell>
                      <TableCell>{format(worker.residencyExpiration, 'PPP')}</TableCell>
                      <TableCell className="text-right">
                         <Button variant="ghost" size="icon" onClick={() => handleEditWorker(worker)}>
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Edit Worker</span>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Delete Worker</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the worker's record.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteWorker(worker.id)}>
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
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
