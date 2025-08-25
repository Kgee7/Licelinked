export type License = {
  id: string;
  type:
    | 'Commercial'
    | 'Fire Department'
    | 'Advertising'
    | 'Health'
    | 'Food'
    | 'Camel Breeding'
    | 'Sheep Breeding'
    | 'Farm'
    | 'Real Estate'
    | 'Import';
  startDate: Date;
  expirationDate: Date;
  status: 'Active' | 'Expiring Soon' | 'Expired';
};

export type Worker = {
  id: string;
  name: string;
  civilId: string;
  passportNumber: string;
  driversLicenseNumber: string;
  passportExpiration: Date;
  residencyExpiration: Date;
};

export type Company = {
  id: string;
  name: string;
  subscriptionStatus: 'Active' | 'Inactive';
  licenses: License[];
  workers: Worker[];
};
