import { ImageSourcePropType } from 'react-native'; // Import the correct type for images

// --- MODIFIED: Renamed 'imageUrl' to 'image' and updated its type ---
export interface Listing {
  id: string;
  title: string;
  category: string;
  type: 'rent' | 'sale';
  price: string;
  priceUnit: string;
  location: string;
  description?: string;
  image: ImageSourcePropType; // This is the correct type for local images
  owner: {
    name: string;
    phone: string;
  };
  createdBy?: 'user' | 'system';
}

export const dummyListings: Listing[] = [
  {
    id: '1',
    title: 'Swaraj 744 Tractor for Sale',
    category: 'Tractor',
    type: 'sale',
    price: '4,75,000',
    priceUnit: 'total price',
    location: 'Ludhiana, Punjab',
    description: 'Well-maintained Swaraj 744 tractor with 2500 hours of usage. Perfect for medium-sized farms. All documents available.',
    // --- MODIFIED: Use require() with a relative path from this file ---
    image: require('../assets/images/swaraj.jpeg'), 
    owner: { name: 'Gurpreet Singh', phone: '9876543210' },
    createdBy: 'system',
  },
  {
    id: '2',
    title: 'John Deere Combine Harvester',
    category: 'Combine',
    type: 'rent',
    price: '2200',
    priceUnit: 'per acre',
    location: 'Moga, Punjab',
    description: 'High-efficiency John Deere combine harvester available for rent during harvest season. Includes operator.',
    image: require('../assets/images/combine.jpeg'),
    owner: { name: 'Sukhdeep Kaur', phone: '9876543211' },
    createdBy: 'system',
  },
  {
    id: '3',
    title: 'High-Capacity Thresher Machine',
    category: 'Thresher',
    type: 'rent',
    price: '900',
    priceUnit: 'per hour',
    location: 'Sangrur, Punjab',
    description: 'Heavy-duty thresher machine suitable for wheat and paddy. Clean separation with minimal grain damage.',
    image: require('../assets/images/thresher.jpeg'),
    owner: { name: 'Baljinder Sharma', phone: '9876543212' },
    createdBy: 'system',
  },
  {
    id: '4',
    title: 'Heavy Duty Rotavator for Tilling',
    category: 'Rotavator',
    type: 'rent',
    price: '650',
    priceUnit: 'per hour',
    location: 'Patiala, Punjab',
    description: 'Professional rotavator for field preparation. Suitable for all soil types. Fuel efficient and reliable.',
    image: require('../assets/images/rotavator.webp'),
    owner: { name: 'Harman Sandhu', phone: '9876543213' },
    createdBy: 'system',
  },
  {
    id: '5',
    title: 'Laser Land Leveller',
    category: 'Land Leveller',
    type: 'rent',
    price: '700',
    priceUnit: 'per hour',
    location: 'Amritsar, Punjab',
    description: 'Precision laser land leveller for optimal water management. Reduces water usage by up to 25%.',
    image: require('../assets/images/leveller.jpeg'),
    owner: { name: 'Manpreet Gill', phone: '9876543214' },
    createdBy: 'system',
  },
];

export const categories = [
  'All',
  'Tractor',
  'Combine',
  'Thresher',
  'Rotavator',
  'Land Leveller',
  'Seeder',
  'Sprayer',
  'Other',
];