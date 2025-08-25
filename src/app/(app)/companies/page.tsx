import { CompanyList } from "./_components/company-list";
import { AddCompanyButton } from "./_components/add-company-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function CompaniesPage() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center">
        <div className="grid gap-2">
          <CardTitle>Companies</CardTitle>
          <CardDescription>Manage company data, licenses, and workers.</CardDescription>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <AddCompanyButton />
        </div>
      </CardHeader>
      <CardContent>
        <CompanyList />
      </CardContent>
    </Card>
  );
}
