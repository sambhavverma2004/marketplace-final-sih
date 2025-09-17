import { Listing, NewListing } from './types';
import { dummyListings } from './dummyData';

// Simulated API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Simulated API for listings
let allListings: Listing[] = [...dummyListings]; // All listings including user-created ones

export const api = {
  // Fetch all listings
  async getAllListings(): Promise<Listing[]> {
    await delay(800); // Simulate network delay
    return [...allListings];
  },

  // Fetch user's listings
  async getUserListings(): Promise<Listing[]> {
    await delay(500);
    return allListings.filter(listing => listing.createdBy === 'user');
  },

  // Get single listing by ID
  async getListingById(id: string): Promise<Listing | null> {
    await delay(300);
    return allListings.find(listing => listing.id === id) || null;
  },

  // Create new listing
  async createListing(newListing: NewListing): Promise<Listing> {
    await delay(1000);
    
    const listing: Listing = {
      ...newListing,
      id: Date.now().toString(),
      imageUrl: newListing.imageUrl || 'https://images.pexels.com/photos/1408221/pexels-photo-1408221.jpeg?auto=compress&cs=tinysrgb&w=800',
      owner: {
        name: newListing.ownerName,
        phone: newListing.ownerPhone,
      },
      createdBy: 'user',
    };
    
    allListings.unshift(listing); // Add to beginning of all listings
    return listing;
  },

  // Delete listing
  async deleteListing(id: string): Promise<void> {
    await delay(500);
    allListings = allListings.filter(listing => listing.id !== id);
  },

  // Update listing
  async updateListing(id: string, updates: Partial<NewListing>): Promise<Listing | null> {
    await delay(800);
    const index = allListings.findIndex(listing => listing.id === id && listing.createdBy === 'user');
    
    if (index !== -1) {
      const updatedListing = { 
        ...allListings[index], 
        ...updates,
        owner: {
          name: updates.ownerName || allListings[index].owner.name,
          phone: updates.ownerPhone || allListings[index].owner.phone,
        }
      };
      allListings[index] = updatedListing;
      return updatedListing;
    }
    
    return null;
  },
};