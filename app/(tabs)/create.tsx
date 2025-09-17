import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';
import { Camera, ArrowLeft, Upload, X } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import FormField from '@/components/FormField';
import Button from '@/components/Button';
import { api } from '@/lib/api';
import { categories } from '@/lib/dummyData';
import { NewListing } from '@/lib/types';

export default function CreateListingScreen() {
  const [formData, setFormData] = useState<NewListing>({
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
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof NewListing, string>>>({});
  const router = useRouter();

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera roll permissions to upload images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof NewListing, string>> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.price.trim()) {
      newErrors.price = 'Price is required';
    } else if (isNaN(Number(formData.price.replace(/,/g, '')))) {
      newErrors.price = 'Please enter a valid price';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!formData.ownerName.trim()) {
      newErrors.ownerName = 'Owner name is required';
    }

    if (!formData.ownerPhone.trim()) {
      newErrors.ownerPhone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.ownerPhone.replace(/\s/g, ''))) {
      newErrors.ownerPhone = 'Please enter a valid 10-digit phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fill in all required fields correctly.');
      return;
    }

    try {
      setLoading(true);
      const listingData = {
        ...formData,
        imageUrl: selectedImage || undefined,
      };
      await api.createListing(listingData);
      
      Alert.alert(
        'Success!', 
        'Your equipment has been listed successfully.',
        [
          {
            text: 'OK',
            onPress: () => router.back(), // Navigate back to previous screen
          }
        ]
      );
    } catch (error) {
      console.error('Error creating listing:', error);
      Alert.alert('Error', 'Failed to create listing. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (field: keyof NewListing, value: string) => {
    setFormData({ ...formData, [field]: value });
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <ArrowLeft size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>List Equipment</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.form}
        showsVerticalScrollIndicator={false}
      >
        <FormField
          label="Equipment Title"
          required
          value={formData.title}
          onChangeText={(text) => updateFormData('title', text)}
          placeholder="e.g., Swaraj 744 Tractor for Sale"
          error={errors.title}
        />

        <FormField
          label="Description"
          required
          value={formData.description}
          onChangeText={(text) => updateFormData('description', text)}
          placeholder="Describe the equipment condition, age, features..."
          multiline
          numberOfLines={4}
          style={{ minHeight: 100 }}
          error={errors.description}
        />

        <View style={styles.pickerContainer}>
          <Text style={styles.label}>
            Category<Text style={styles.required}>*</Text>
          </Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={formData.category}
              onValueChange={(value) => updateFormData('category', value)}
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
              selectedValue={formData.type}
              onValueChange={(value: 'rent' | 'sale') => updateFormData('type', value)}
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
              value={formData.price}
              onChangeText={(text) => updateFormData('price', text)}
              placeholder="25000"
              keyboardType="numeric"
              error={errors.price}
            />
          </View>

          <View style={styles.halfWidth}>
            <View style={styles.pickerContainer}>
              <Text style={styles.label}>Price Unit</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={formData.priceUnit}
                  onValueChange={(value) => updateFormData('priceUnit', value)}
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
          value={formData.location}
          onChangeText={(text) => updateFormData('location', text)}
          placeholder="e.g., Ludhiana, Punjab"
          error={errors.location}
        />

        <FormField
          label="Owner Name"
          required
          value={formData.ownerName}
          onChangeText={(text) => updateFormData('ownerName', text)}
          placeholder="Your full name"
          error={errors.ownerName}
        />

        <FormField
          label="Phone Number"
          required
          value={formData.ownerPhone}
          onChangeText={(text) => updateFormData('ownerPhone', text)}
          placeholder="9876543210"
          keyboardType="phone-pad"
          maxLength={10}
          error={errors.ownerPhone}
        />

        <View style={styles.imageSection}>
          <Text style={styles.label}>Equipment Photo (Optional)</Text>
          
          {selectedImage ? (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: selectedImage }} style={styles.imagePreview} />
              <TouchableOpacity style={styles.removeImageButton} onPress={removeImage}>
                <X size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.photoUpload} onPress={pickImage}>
              <Upload size={32} color="#6B7280" />
              <Text style={styles.photoUploadText}>Upload Equipment Photo</Text>
              <Text style={styles.photoUploadSubtext}>Tap to select from gallery</Text>
            </TouchableOpacity>
          )}
          
          {selectedImage && (
            <TouchableOpacity style={styles.changeImageButton} onPress={pickImage}>
              <Camera size={16} color="#22C55E" />
              <Text style={styles.changeImageText}>Change Photo</Text>
            </TouchableOpacity>
          )}
        </View>

        <Button
          title="List Equipment"
          onPress={handleSubmit}
          loading={loading}
          size="large"
          style={styles.submitButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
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
  backButton: {
    padding: 8,
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  form: {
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
  imageSection: {
    marginBottom: 24,
  },
  imagePreviewContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#EF4444',
    borderRadius: 20,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  changeImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 6,
  },
  changeImageText: {
    fontSize: 14,
    color: '#22C55E',
    fontWeight: '600',
  },
  photoUpload: {
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    paddingVertical: 40,
    alignItems: 'center',
    marginBottom: 12,
  },
  photoUploadText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#374151',
    marginTop: 8,
  },
  photoUploadSubtext: {
    fontSize: 15,
    color: '#6B7280',
    marginTop: 4,
    fontWeight: '500',
  },
  submitButton: {
    marginTop: 16,
  },
});