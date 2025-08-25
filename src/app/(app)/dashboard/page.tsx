'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { FileText, Users, AlertTriangle, CheckCircle } from "lucide-react";
import { mockCompanies } from "@/lib/data";
import { format } from "date-fns";

const chartConfig = {
  expiring: {
    label: "Expiring",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export default function DashboardPage() {
  const allLicenses = mockCompanies.flatMap(c => c.licenses.map(l => ({...l, companyName: c.name})));
  const expiringSoon = allLicenses.filter(l => l.status === 'Expiring Soon');
  const totalCompanies = mockCompanies.length;
  const totalWorkers = mockCompanies.reduce((acc, company) => acc + company.workers.length, 0);
  const activeSubscriptions = mockCompanies.filter(c => c.subscriptionStatus === 'Active').length;

  const chartData = [
    { month: "Jan", expiring: allLicenses.filter(l => l.expirationDate.getMonth() === 0).length },
    { month: "Feb", expiring: allLicenses.filter(l => l.expirationDate.getMonth() === 1).length },
    { month: "Mar", expiring: allLicenses.filter(l => l.expirationDate.getMonth() === 2).length },
    { month: "Apr", expiring: allLicenses.filter(l => l.expirationDate.getMonth() === 3).length },
    { month: "May", expiring: allLicenses.filter(l => l.expirationDate.getMonth() === 4).length },
    { month: "Jun", expiring: allLicenses.filter(l => l.expirationDate.getMonth() === 5).length },
    { month: "Jul", expiring: allLicenses.filter(l => l.expirationDate.getMonth() === 6).length },
    { month: "Aug", expiring: allLicenses.filter(l => l.expirationDate.getMonth() === 7).length },
    { month: "Sep", expiring: allLicenses.filter(l => l.expirationDate.getMonth() === 8).length },
    { month: "Oct", expiring: allLicenses.filter(l => l.expirationDate.getMonth() === 9).length },
    { month: "Nov", expiring: allLicenses.filter(l => l.expirationDate.getMonth() === 10).length },
    { month: "Dec", expiring: allLicenses.filter(l => l.expirationDate.getMonth() === 11).length },
  ];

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
            <CardTitle className="text-sm font-medium">Licenses Expiring Soon</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{expiringSoon.length}</div>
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
                  tickFormatter={(value) => value.slice(0, 3)}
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
          <CardHeader>
            <CardTitle>Expiring Soon</CardTitle>
            <CardDescription>Licenses and documents requiring immediate attention.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>License Type</TableHead>
                  <TableHead>Expires On</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expiringSoon.slice(0, 5).map((license) => (
                  <TableRow key={license.id}>
                    <TableCell className="font-medium">{license.companyName}</TableCell>
                    <TableCell><Badge variant="outline" className="border-yellow-500 text-yellow-700">{license.type}</Badge></TableCell>
                    <TableCell>{format(license.expirationDate, 'PPP')}</TableCell>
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
