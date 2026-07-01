import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  ScrollView,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import Material from 'react-native-vector-icons/MaterialIcons';
import { Dropdown } from 'react-native-element-dropdown';
import { STATES, getCitiesForState } from '../utilites/indiaData';

const BACKEND_URL = 'http://localhost:3000';

export default function RegisterEvent({ navigation, route }: any) {
  const { event } = route.params;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [designation, setDesignation] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);

  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // FIXED: Adjusted mapping logic to match the correct object schema variables
  const stateOptions = STATES.map((st: any) => ({
    label: st.name || st.label,
    value: st.isoCode || st.value,
  }));

  const cityOptions = state
    ? getCitiesForState(state).map((ct: any) => ({
        label: ct.name || ct.label,
        value: ct.name || ct.value,
      }))
    : [];


  const handleRegister = async () => {
    if (!name || !email || !phone) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const cleanUserId = email.toLowerCase().replace(/[^a-z0-9]/g, '_');

      const response = await fetch(`${BACKEND_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: cleanUserId,
          name,
          email,
          company,
        }),
      });

      const data = await response.json();

      if (response.ok && data.saveUrl && data.qrValue) {
        navigation.navigate('EventQR', {
          userId: cleanUserId,
          qrValue: data.qrValue,
          saveUrl: data.saveUrl,
          event,
          attendeeName: name,
        });
      } else {
        Alert.alert('Registration Failed', data.error || 'Server rejected submission.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Network Error', 'Cannot reach backend server. Ensure it is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <Material name="arrow-back" size={24} color="#0B3158" />
        </Pressable>
        <Text style={styles.appBarTitle}>Register for Event</Text>
        <View style={styles.backButtonPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Full Name <Text style={styles.asterisk}>*</Text></Text>
          <TextInput style={styles.input} placeholder="John Doe" placeholderTextColor="#6B7280" value={name} onChangeText={setName} />
        </View>

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Email Address <Text style={styles.asterisk}>*</Text></Text>
          <TextInput style={styles.input} placeholder="john@example.com" placeholderTextColor="#6B7280" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
        </View>

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Phone Number <Text style={styles.asterisk}>*</Text></Text>
          <TextInput style={styles.input} placeholder="+91 XXXXX XXXXX" placeholderTextColor="#6B7280" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
        </View>

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>Company / College Name</Text>
          <TextInput style={styles.input} placeholder="Your organization name" placeholderTextColor="#6B7280" value={company} onChangeText={setCompany} />
        </View>

        {event?.is_company_required && (
          <View style={styles.fieldWrapper}>
            <Text style={styles.label}>Designation</Text>
            <TextInput style={styles.input} placeholder="e.g. Software Engineer" placeholderTextColor="#6B7280" value={designation} onChangeText={setDesignation} />
          </View>
        )}

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>State / Region</Text>
          <Dropdown
            style={styles.dropdown}
            placeholderStyle={styles.dropdownPlaceholder}
            selectedTextStyle={styles.dropdownSelectedText}
            containerStyle={styles.dropdownContainer}
            data={stateOptions}
            labelField="label"
            valueField="value"
            placeholder="Select state"
            value={state}
            onChange={(item) => { setState(item.value); setCity(''); }}
          />
        </View>

        <View style={styles.fieldWrapper}>
          <Text style={styles.label}>City</Text>
          <Dropdown
            style={styles.dropdown}
            placeholderStyle={styles.dropdownPlaceholder}
            selectedTextStyle={styles.dropdownSelectedText}
            containerStyle={styles.dropdownContainer}
            dropdownPosition="top"
            activeColor="#F0F4F8"
            data={cityOptions}
            labelField="label"
            valueField="value"
            placeholder={state ? 'Select city' : 'Select state first'}
            search
            searchPlaceholder="Search city..."
            value={city}
            onChange={(item) => setCity(item.value)}
            disable={!state}
          />
        </View>

        <Pressable
          onPress={handleRegister}
          disabled={submitting}
          style={[styles.submitButton, { opacity: submitting ? 0.7 : 1 }]}
        >
          {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Register for Event</Text>}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButton: {
    padding: 4,
  },
  appBarTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0B3158',
    textAlign: 'center',
    flex: 1,
  },
  backButtonPlaceholder: {
    width: 32,
  },
  scrollContent: {
    padding: 20,
  },
  imagePickerContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  imageFrame: {
    width: 96,
    height: 96,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderStyle: 'dashed',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  selectedImage: {
    width: '100%',
    height: '100%',
  },
  imagePickerText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
  },
  fieldWrapper: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0B3158',
    marginBottom: 6,
  },
  asterisk: {
    color: '#EF4444',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    height: 48,
    paddingHorizontal: 14,
    backgroundColor: '#FAFBFC',
    fontSize: 14,
    color: '#000000',
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#D9DEE6',
    borderRadius: 8,
    paddingHorizontal: 14,
    height: 48,
    backgroundColor: '#FAFBFC',
  },
  dropdownPlaceholder: {
    fontSize: 14,
    color: '#6B7280',
  },
  dropdownSelectedText: {
    fontSize: 14,
    color: '#000000',
  },
  dropdownContainer: {
    borderRadius: 10,
    marginTop: 2,
  },
  submitButton: {
    backgroundColor: '#0B3158',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});