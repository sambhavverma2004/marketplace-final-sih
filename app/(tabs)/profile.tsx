import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Modal,
  ScrollView,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { CreditCard as Edit, Trash2, User, X } from 'lucide-react-native';
// This is the CORRECT import
import { Picker } from '@react-native-picker/picker';
import ListingCard from '@/components/ListingCard';
import Button from '@/components/Button';
import FormField from '@/components/FormField';
import { api } from '@/lib/api';
import { categories } from '@/lib/dummyData';
import { Listing, NewListing } from '@/lib/types';

export default function ProfileScreen() {
  const [userListings, setUserListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [editFormData, setEditFormData] = useState<NewListing>({
    title: '',
    description: '',
    category: 'Tractor',
    type: 'rent',
    price: '',
    priceUnit: 'per hour',
    location: '',
    ownerName: '',
    ownerPhone: '',
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editErrors, setEditErrors] = useState<Partial<Record<keyof NewListing, string>>>({});
  const router = useRouter();

  const fetchUserListings = async () => {
    try {
      setLoading(true);
      const data = await api.getUserListings();
      setUserListings(data);
    } catch (error) {
      console.error('Error fetching user listings:', error);
    } finally {
      setLoading(false);
    }
  };

  // Refetch user listings when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchUserListings();
    }, [])
  );

  const handleDelete = (listing: Listing) => {
    Alert.alert(
      'Delete Listing',
      `Are you sure you want to delete "${listing.title}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => confirmDelete(listing.id),
        },
      ]
    );
  };

  const confirmDelete = async (id: string) => {
    try {
      setDeletingId(id);
      await api.deleteListing(id);
      setUserListings(userListings.filter(listing => listing.id !== id));
      Alert.alert('Success', 'Listing deleted successfully');
    } catch (error) {
      console.error('Error deleting listing:', error);
      Alert.alert('Error', 'Failed to delete listing. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (listing: Listing) => {
    setEditFormData({
      title: listing.title,
      description: listing.description || '',
      category: listing.category,
      type: listing.type,
      price: listing.price,
      priceUnit: listing.priceUnit,
      location: listing.location,
      ownerName: listing.owner.name,
      ownerPhone: listing.owner.phone,
    });
    setEditingListing(listing);
    setEditErrors({});
  };

  const validateEditForm = (): boolean => {
    const newErrors: Partial<Record<keyof NewListing, string>> = {};

    if (!editFormData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!editFormData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!editFormData.price.trim()) {
      newErrors.price = 'Price is required';
    } else if (isNaN(Number(editFormData.price.replace(/,/g, '')))) {
      newErrors.price = 'Please enter a valid price';
    }

    if (!editFormData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!editFormData.ownerName.trim()) {
      newErrors.ownerName = 'Owner name is required';
    }

    if (!editFormData.ownerPhone.trim()) {
      newErrors.ownerPhone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(editFormData.ownerPhone.replace(/\s/g, ''))) {
      newErrors.ownerPhone = 'Please enter a valid 10-digit phone number';
    }

    setEditErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveEdit = async () => {
    if (!validateEditForm() || !editingListing) {
      Alert.alert('Validation Error', 'Please fill in all required fields correctly.');
      return;
    }

    try {
      setEditLoading(true);
      const updatedListing = await api.updateListing(editingListing.id, editFormData);
      
      if (updatedListing) {
        setUserListings(userListings.map(listing => 
          listing.id === editingListing.id ? updatedListing : listing
        ));
        setEditingListing(null);
        Alert.alert('Success', 'Listing updated successfully');
      }
    } catch (error) {
      console.error('Error updating listing:', error);
      Alert.alert('Error', 'Failed to update listing. Please try again.');
    } finally {
      setEditLoading(false);
    }
  };

  const updateEditFormData = (field: keyof NewListing, value: string) => {
    setEditFormData({ ...editFormData, [field]: value });
    // Clear error when user starts typing
    if (editErrors[field]) {
      setEditErrors({ ...editErrors, [field]: undefined });
    }
  };

  const renderUserListingCard = ({ item }: { item: Listing }) => (
    <View style={styles.listingContainer}>
      <ListingCard
        listing={item}
        onPress={() => {
          router.push(`/listing/${item.id}`);
        }}
        fullWidth={true}
        showOwnerInfo={true}
      />
      <View style={styles.actionButtons}>
        <Button
          title="Edit"
          onPress={() => handleEdit(item)}
          variant="secondary"
          size="small"
          style={styles.editButton}
        />
        <Button
          title={deletingId === item.id ? '' : 'Delete'}
          onPress={() => handleDelete(item)}
          variant="danger"
          size="small"
          loading={deletingId === item.id}
          disabled={deletingId === item.id}
          style={styles.deleteButton}
        />
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#22C55E" />
        <Text style={styles.loadingText}>Loading your listings...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <User size={24} color="#22C55E" />
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>My Listings</Text>
          <Text style={styles.headerSubtitle}>
            Manage your equipment listings
          </Text>
        </View>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{userListings.length}</Text>
          <Text style={styles.statLabel}>Total Listings</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {userListings.filter(l => l.type === 'rent').length}
          </Text>
          <Text style={styles.statLabel}>For Rent</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {userListings.filter(l => l.type === 'sale').length}
          </Text>
          <Text style={styles.statLabel}>For Sale</Text>
        </View>
      </View>

      {userListings.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No listings yet</Text>
          <Text style={styles.emptySubtext}>
            Create your first listing to get started
          </Text>
        </View>
      ) : (
        <FlatList
          data={userListings}
          renderItem={renderUserListingCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Edit Modal */}
      <Modal
        visible={editingListing !== null}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity 
              onPress={() => setEditingListing(null)}
              style={styles.closeButton}
            >
              <X size={24} color="#1F2937" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Edit Listing</Text>
            <View style={styles.placeholder} />
          </View>

          <ScrollView 
            style={styles.modalScrollView} 
            contentContainerStyle={styles.modalForm}
            showsVerticalScrollIndicator={false}
          >
            <FormField
              label="Equipment Title"
              required
              value={editFormData.title}
              onChangeText={(text) => updateEditFormData('title', text)}
              placeholder="e.g., Swaraj 744 Tractor for Sale"
              error={editErrors.title}
            />

            <FormField
              label="Description"
              required
              value={editFormData.description}
              onChangeText={(text) => updateEditFormData('description', text)}
              placeholder="Describe the equipment condition, age, features..."
              multiline
              numberOfLines={4}
              style={{ minHeight: 100 }}
              error={editErrors.description}
            />

            <View style={styles.pickerContainer}>
              <Text style={styles.label}>
                Category<Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={editFormData.category}
                  onValueChange={(value) => updateEditFormData('category', value)}
                  style={styles.picker}
                >
                  {categories.filter(cat => cat !== 'All').map((category) => (
                    <Picker.Item key={category} label={category} value={category} />
                  ))}
                </Picker>
              </View>
            </View>

            <View style={styles.pickerContainer}>
              <Text style={styles.label}>
                Listing Type<Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={editFormData.type}
                  onValueChange={(value: 'rent' | 'sale') => updateEditFormData('type', value)}
                  style={styles.picker}
                >
                  <Picker.Item label="For Rent" value="rent" />
                  <Picker.Item label="For Sale" value="sale" />
                </Picker>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.halfWidth}>
                <FormField
                  label="Price"
                  required
                  value={editFormData.price}
                  onChangeText={(text) => updateEditFormData('price', text)}
                  placeholder="25000"
                  keyboardType="numeric"
                  error={editErrors.price}
                />
              </View>

              <View style={styles.halfWidth}>
                <View style={styles.pickerContainer}>
                  <Text style={styles.label}>Price Unit</Text>
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={editFormData.priceUnit}
                      onValueChange={(value) => updateEditFormData('priceUnit', value)}
                      style={styles.picker}
                    >
                      <Picker.Item label="Per Hour" value="per hour" />
                      <Picker.Item label="Per Day" value="per day" />
                      <Picker.Item label="Per Acre" value="per acre" />
                      <Picker.Item label="Total Price" value="total price" />
                    </Picker>
                  </View>
                </View>
              </View>
            </View>

            <FormField
              label="Location"
              required
              value={editFormData.location}
              onChangeText={(text) => updateEditFormData('location', text)}
              placeholder="e.g., Ludhiana, Punjab"
              error={editErrors.location}
            />

            <FormField
              label="Owner Name"
              required
              value={editFormData.ownerName}
              onChangeText={(text) => updateEditFormData('ownerName', text)}
              placeholder="Your full name"
              error={editErrors.ownerName}
            />

            <FormField
              label="Phone Number"
              required
              value={editFormData.ownerPhone}
              onChangeText={(text) => updateEditFormData('ownerPhone', text)}
              placeholder="9876543210"
              keyboardType="phone-pad"
              maxLength={10}
              error={editErrors.ownerPhone}
            />

            <View style={styles.modalButtons}>
              <Button
                title="Cancel"
                onPress={() => setEditingListing(null)}
                variant="secondary"
                size="large"
                style={styles.cancelButton}
              />
              <Button
                title="Save Changes"
                onPress={handleSaveEdit}
                loading={editLoading}
                size="large"
                style={styles.saveButton}
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerText: {
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 15,
    color: '#6B7280',
    marginTop: 2,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 26,
    fontWeight: '800',
    color: '#22C55E',
  },
  statLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '600',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  listingContainer: {
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
    gap: 8,
  },
  editButton: {
    minWidth: 90,
  },
  deleteButton: {
    minWidth: 90,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  closeButton: {
    padding: 8,
    borderRadius: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  placeholder: {
    width: 40,
  },
  modalScrollView: {
    flex: 1,
  },
  modalForm: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  required: {
    color: '#EF4444',
  },
  pickerContainer: {
    marginBottom: 16,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  picker: {
    height: 48,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 1,
  },
});