export interface Listing {
  id: string;
  title: string;
  category: string;
  type: 'rent' | 'sale';
  price: string;
  priceUnit: string;
  location: string;
  description?: string;
  imageUrl: string;
  owner: {
    name: string;
    phone: string;
  };
  createdBy?: 'user' | 'system';
}

export interface NewListing {
  title: string;
  description: string;
  category: string;
  type: 'rent' | 'sale';
  price: string;
  priceUnit: string;
  location: string;
  ownerName: string;
  ownerPhone: string;
  imageUrl?: string;
}