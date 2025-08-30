'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { FileText, Users, AlertTriangle, CheckCircle, Send } from "lucide-react";
import { companiesAtom } from "@/lib/data";
import { format, differenceInDays } from "date-fns";
import React from "react";
import { useAtomValue } from "jotai";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { notificationSettingsAtom } from "@/lib/settings";
import { sendExpirationReminders } from "@/ai/flows/send-expiration-reminders";

const chartConfig = {
  expiring: {
    label: "Expiring",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export default function DashboardPage() {
  const companies = useAtomValue(companiesAtom);
  const notificationSettings = useAtomValue(notificationSettingsAtom);
  const { toast } = useToast();
  const [isSending, setIsSending] = React.useState(false);

  const allLicenses = companies.flatMap(c => c.licenses.map(l => ({...l, companyName: c.name})));
  
  const expiringSoonItems = React.useMemo(() => {
    const items: { id: string; companyName: string; type: string; expirationDate: Date; itemType: 'License' | 'Passport' | 'Residency' }[] = [];
    const today = new Date();
    
    companies.forEach(company => {
      // Check licenses
      company.licenses.forEach(license => {
        const daysDiff = differenceInDays(license.expirationDate, today);
        if (daysDiff >= 0 && daysDiff <= 90) {
          items.push({
            id: license.id,
            companyName: company.name,
            type: license.type,
            expirationDate: license.expirationDate,
            itemType: 'License',
          });
        }
      });
      // Check workers
      company.workers.forEach(worker => {
        const passportDaysDiff = differenceInDays(worker.passportExpiration, today);
        if (passportDaysDiff >= 0 && passportDaysDiff <= 90) {
          items.push({
            id: `${worker.id}-passport`,
            companyName: company.name,
            type: `${worker.name}'s Passport`,
            expirationDate: worker.passportExpiration,
            itemType: 'Passport',
          });
        }
        const residencyDaysDiff = differenceInDays(worker.residencyExpiration, today);
        if (residencyDaysDiff >= 0 && residencyDaysDiff <= 90) {
          items.push({
            id: `${worker.id}-residency`,
            companyName: company.name,
            type: `${worker.name}'s Residency`,
            expirationDate: worker.residencyExpiration,
            itemType: 'Residency',
          });
        }
      });
    });
    return items.sort((a, b) => a.expirationDate.getTime() - b.expirationDate.getTime());
  }, [companies]);

  const totalCompanies = companies.length;
  const totalWorkers = companies.reduce((acc, company) => acc + company.workers.length, 0);
  const activeSubscriptions = companies.filter(c => c.subscriptionStatus === 'Active').length;

  const chartData = React.useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => i);
    return months.map(month => {
      const monthName = new Date(0, month).toLocaleString('default', { month: 'short' });
      const expiringCount = allLicenses.filter(l => l.expirationDate.getMonth() === month).length;
      return { month: monthName, expiring: expiringCount };
    });
  }, [allLicenses]);
  
  const handleSendReminders = async () => {
    setIsSending(true);
    try {
      const result = await sendExpirationReminders({
        companies,
        notificationSettings,
      });
      toast({
        title: 'Reminders Sent',
        description: `Successfully sent ${result.sentRemindersCount} reminder(s).`,
      });
    } catch (error) {
      console.error('Failed to send reminders:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to Send Reminders',
        description: 'An error occurred while sending notifications.',
      });
    } finally {
      setIsSending(false);
    }
  };


  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Companies</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCompanies}</div>
            <p className="text-xs text-muted-foreground">Managed companies</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Workers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalWorkers}</div>
            <p className="text-xs text-muted-foreground">Workers employed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeSubscriptions}</div>
            <p className="text-xs text-muted-foreground">out of {totalCompanies} companies</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Items Expiring Soon</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{expiringSoonItems.length}</div>
            <p className="text-xs text-muted-foreground">Within the next 90 days</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>License Expiration Overview</CardTitle>
            <CardDescription>Number of licenses expiring each month.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart accessibilityLayer data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Bar dataKey="expiring" fill="var(--color-expiring)" radius={8} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Expiring Soon</CardTitle>
              <CardDescription>Licenses and documents requiring immediate attention.</CardDescription>
            </div>
            <Button size="sm" onClick={handleSendReminders} disabled={isSending}>
              <Send className="mr-2 h-4 w-4" />
              {isSending ? 'Sending...' : 'Send Reminders'}
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Expires On</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expiringSoonItems.slice(0, 5).map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.companyName}</TableCell>
                    <TableCell><Badge variant="outline" className="border-yellow-500 text-yellow-700">{item.type}</Badge></TableCell>
                    <TableCell>{format(item.expirationDate, 'PPP')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
