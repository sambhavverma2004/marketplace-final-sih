import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { MapPin, Tag, IndianRupee, Phone, User } from 'lucide-react-native';
import { Listing } from '@/lib/types';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2; // Two cards per row with margins

interface ListingCardProps {
  listing: Listing;
  onPress: () => void;
  fullWidth?: boolean;
  showOwnerInfo?: boolean;
}

export default function ListingCard({
  listing,
  onPress,
  fullWidth = false,
  showOwnerInfo = false,
}: ListingCardProps) {
  return (
    <TouchableOpacity
      style={[styles.card, fullWidth && styles.cardFullWidth]}
      onPress={onPress}
      activeOpacity={0.7}
    >
     <Image source={listing.image} style={styles.image} />      
      <View style={styles.badge}>
        <Tag size={12} color="#FFFFFF" />
        <Text style={styles.badgeText}>
          {listing.type === 'rent' ? 'For Rent' : 'For Sale'}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {listing.title}
        </Text>

        <View style={styles.priceContainer}>
          <IndianRupee size={16} color="#22C55E" />
          <Text style={styles.price}>₹{listing.price}</Text>
          <Text style={styles.priceUnit}>/{listing.priceUnit}</Text>
        </View>

        <View style={styles.locationContainer}>
          <MapPin size={14} color="#6B7280" />
          <Text style={styles.location} numberOfLines={1}>
            {listing.location}
          </Text>
        </View>

        <View style={styles.categoryContainer}>
          <Text style={styles.category}>{listing.category}</Text>
        </View>

        {showOwnerInfo && (
          <View style={styles.ownerSection}>
            <View style={styles.ownerInfo}>
              <User size={12} color="#6B7280" />
              <Text style={styles.ownerText} numberOfLines={1}>
                {listing.owner.name}
              </Text>
            </View>
            <View style={styles.ownerInfo}>
              <Phone size={12} color="#6B7280" />
              <Text style={styles.ownerText} numberOfLines={1}>
                {listing.owner.phone}
              </Text>
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 16,
    width: cardWidth,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cardFullWidth: {
    width: '100%',
  },
  image: {
    width: '100%',
    height: 140,
    resizeMode: 'cover',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#22C55E',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
    lineHeight: 20,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  price: {
    fontSize: 17,
    fontWeight: '800',
    color: '#22C55E',
    marginLeft: 2,
  },
  priceUnit: {
    fontSize: 13,
    color: '#6B7280',
    marginLeft: 2,
    fontWeight: '500',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 4,
  },
  location: {
    fontSize: 13,
    color: '#6B7280',
    flex: 1,
    fontWeight: '500',
  },
  categoryContainer: {
    marginTop: 4,
  },
  category: {
    fontSize: 12,
    color: '#475569',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: 'flex-start',
    fontWeight: '600',
  },
  ownerSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  ownerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  ownerText: {
    fontSize: 12,
    color: '#64748B',
    flex: 1,
    fontWeight: '500',
  },
});