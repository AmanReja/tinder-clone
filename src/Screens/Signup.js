import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
  StatusBar,
  Image,
  Alert,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import Tindericon from '../assets/icons/tinder.svg';
import { signup } from '../Redux/action';
import { useDispatch } from 'react-redux';
import SwipeDownLoader from "../Components/SwipeDownLoader"

import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import Geolocation from '@react-native-community/geolocation';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

const TINDER_GRADIENT_TOP = '#f25d67';
const TINDER_GRADIENT_BOTTOM = '#FF655B';

// ─── Gender Option ───────────────────────────────────────────────────────────
const GenderOption = ({ label, selected, onPress, icon }) => (
  <TouchableOpacity
    style={[styles.genderOption, selected && styles.genderOptionSelected]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <Text style={styles.genderIcon}>{icon}</Text>
    <Text style={[styles.genderLabel, selected && styles.genderLabelSelected]}>
      {label}
    </Text>
  </TouchableOpacity>
);

// ─── Floating Label Input ────────────────────────────────────────────────────
const FloatingLabelInput = ({
  label,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  multiline,
  numberOfLines,
}) => {
  const [focused, setFocused] = useState(false);
  const animValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  const handleFocus = () => {
    setFocused(true);
    Animated.timing(animValue, { toValue: 1, duration: 180, useNativeDriver: false }).start();
  };

  const handleBlur = () => {
    setFocused(false);
    if (!value) {
      Animated.timing(animValue, { toValue: 0, duration: 180, useNativeDriver: false }).start();
    }
  };

  const labelTop = animValue.interpolate({ inputRange: [0, 1], outputRange: [multiline ? 16 : 18, 0] });
  const labelSize = animValue.interpolate({ inputRange: [0, 1], outputRange: [15, 11] });
  const labelColor = animValue.interpolate({ inputRange: [0, 1], outputRange: ['#aaa', TINDER_GRADIENT_TOP] });

  return (
    <View style={[styles.inputWrapper, focused && styles.inputWrapperFocused, multiline && styles.inputWrapperMultiline]}>
      <Animated.Text style={[styles.floatingLabel, { top: labelTop, fontSize: labelSize, color: labelColor }]}>
        {label}
      </Animated.Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline]}
        value={value}
        onChangeText={onChangeText}
        onFocus={handleFocus}
        onBlur={handleBlur}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType || 'default'}
        multiline={multiline}
        numberOfLines={numberOfLines}
        autoCapitalize="none"
        placeholderTextColor="transparent"
      />
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────
export default function Signup() {
  const navigation = useNavigation();
  const [load, setLoad] = useState(false);
  const dispatch = useDispatch();

  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    gender: '',
    bio: '',
    image: null,
    birthDate: null,
    location_lat: null,
    location_lng: null,
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [locationFetching, setLocationFetching] = useState(false);
  const [locationGranted, setLocationGranted] = useState(false);
  
  // New state for initial location prompt
  const [showLocationPrompt, setShowLocationPrompt] = useState(true);
  const [initialLocationFetching, setInitialLocationFetching] = useState(false);

  const [currentStep, setCurrentStep] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const promptFadeAnim = useRef(new Animated.Value(1)).current;

  const steps = [
    { key: 'name', label: "What's your name?" },
    { key: 'email', label: 'Your email address' },
    { key: 'password', label: 'Create a password' },
    { key: 'gender', label: 'I am a...' },
    { key: 'birthDate', label: 'Your date of birth' },
    { key: 'image', label: 'Add your best photo 📸' },
    { key: 'location', label: 'Enable your location 📍' },
    { key: 'bio', label: 'About you' },
  ];

  // ── Capture location on initial button press ──────────────────────────────
  const handleInitialLocationCapture = async () => {
    setInitialLocationFetching(true);
    try {
      const permission =
        Platform.OS === 'ios'
          ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
          : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

      const result = await request(permission);
      if (result === RESULTS.GRANTED) {
        Geolocation.getCurrentPosition(
          pos => {
            setForm(f => ({
              ...f,
              location_lat: pos.coords.latitude,
              location_lng: pos.coords.longitude,
            }));
            setLocationGranted(true);
            setInitialLocationFetching(false);
            // Animate out the prompt
            Animated.timing(promptFadeAnim, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }).start(() => {
              setShowLocationPrompt(false);
            });
          },
          err => {
            console.log('Location error:', err.message);
            setInitialLocationFetching(false);
            // Still dismiss prompt but location not captured
            Animated.timing(promptFadeAnim, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }).start(() => {
              setShowLocationPrompt(false);
            });
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
        );
      } else {
        setInitialLocationFetching(false);
        // Dismiss prompt even if permission denied
        Animated.timing(promptFadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          setShowLocationPrompt(false);
        });
      }
    } catch (e) {
      console.log('Permission error:', e.message);
      setInitialLocationFetching(false);
      Animated.timing(promptFadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setShowLocationPrompt(false);
      });
    }
  };

  const handleSkipLocation = () => {
    Animated.timing(promptFadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowLocationPrompt(false);
    });
  };

  // ── Animate between steps ──────────────────────────────────────────────────
  const animateStep = (direction, nextStep) => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: direction === 'forward' ? -30 : 30, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      setCurrentStep(nextStep);
      slideAnim.setValue(direction === 'forward' ? 30 : -30);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    });
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      animateStep('forward', currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) animateStep('backward', currentStep - 1);
  };

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setForm({
      email: '',
      password: '',
      name: '',
      gender: '',
      bio: '',
      image: null,
      birthDate: null,
      location_lat: null,
      location_lng: null,
    });
    setCurrentStep(0);
    setLocationGranted(false);
    setRefreshing(false);
  };

  const handleSubmit = () => {
    setLoad(true);
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('email', form.email);
    fd.append('password', form.password);
    fd.append('gender', form.gender);
    fd.append('bio', form.bio);
    fd.append('location_lat', String(form.location_lat));
    fd.append('location_lng', String(form.location_lng));
    fd.append('birthDate', form.birthDate.toISOString().split('T')[0]);
    fd.append('image', {
      uri: Platform.OS === 'android' ? form.image.uri : form.image.uri.replace('file://', ''),
      type: form.image.type ?? 'image/jpeg',
      name: form.image.fileName ?? 'profile.jpg',
    });
    dispatch(signup(fd, setLoad, navigation));
  };

  const isStepValid = () => {
    const key = steps[currentStep].key;
    switch (key) {
      case 'name':
      case 'email':
      case 'password':
      case 'bio':
      case 'gender':
        return !!form[key] && form[key].trim() !== '';
      case 'birthDate':
        return !!form.birthDate;
      case 'image':
        return !!form.image;
      case 'location':
        return form.location_lat !== null && form.location_lng !== null;
      default:
        return true;
    }
  };

  const handlePickImage = () => {
    Alert.alert('Choose Photo', 'Select from gallery or take a new one', [
      {
        text: 'Camera',
        onPress: () =>
          launchCamera({ mediaType: 'photo', quality: 0.8, saveToPhotos: false }, res => {
            if (!res.didCancel && res.assets?.[0]) {
              setForm(f => ({ ...f, image: res.assets[0] }));
            }
          }),
      },
      {
        text: 'Gallery',
        onPress: () =>
          launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, res => {
            if (!res.didCancel && res.assets?.[0]) {
              setForm(f => ({ ...f, image: res.assets[0] }));
            }
          }),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleGetLocation = async () => {
    setLocationFetching(true);
    try {
      const permission =
        Platform.OS === 'ios'
          ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
          : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

      const result = await request(permission);
      if (result !== RESULTS.GRANTED) {
        Alert.alert('Permission Denied', 'Location permission is required to continue.');
        setLocationFetching(false);
        return;
      }

      Geolocation.getCurrentPosition(
        pos => {
          setForm(f => ({
            ...f,
            location_lat: pos.coords.latitude,
            location_lng: pos.coords.longitude,
          }));
          setLocationGranted(true);
          setLocationFetching(false);
        },
        err => {
          Alert.alert('Location Error', err.message);
          setLocationFetching(false);
        },
        { enableHighAccuracy: true, timeout: 10000 },
      );
    } catch (e) {
      Alert.alert('Error', e.message);
      setLocationFetching(false);
    }
  };

  const formatDate = date => {
    if (!date) return '';
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const getAge = date => {
    if (!date) return null;
    const diff = Date.now() - date.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  };

  const maxBirthDate = new Date();
  maxBirthDate.setFullYear(maxBirthDate.getFullYear() - 18);

  const progress = ((currentStep + 1) / steps.length) * 100;
  const currentKey = steps[currentStep].key;

  // ── Initial Location Prompt Overlay ────────────────────────────────────────
  if (showLocationPrompt) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="light-content" backgroundColor={TINDER_GRADIENT_TOP} />
          <Animated.View style={[styles.locationPromptContainer, { opacity: promptFadeAnim }]}>
            <View style={styles.locationPromptContent}>
              <View style={styles.locationPromptIconContainer}>
                <Text style={styles.locationPromptIcon}>📍</Text>
              </View>
              <Text style={styles.locationPromptTitle}>Enable Location</Text>
              <Text style={styles.locationPromptSubtitle}>
                Allow Minder to access your location to find matches near you
              </Text>
              
              <TouchableOpacity
                style={[styles.locationPromptBtn, initialLocationFetching && styles.locationPromptBtnLoading]}
                onPress={handleInitialLocationCapture}
                disabled={initialLocationFetching}
                activeOpacity={0.8}
              >
                {initialLocationFetching ? (
                  <>
                    <ActivityIndicator color="#fff" size="small" />
                    <Text style={styles.locationPromptBtnText}>Getting Location...</Text>
                  </>
                ) : (
                  <Text style={styles.locationPromptBtnText}>Allow Location Access</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.locationPromptSkipBtn}
                onPress={handleSkipLocation}
                disabled={initialLocationFetching}
              >
                <Text style={styles.locationPromptSkipText}>Maybe Later</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <SwipeDownLoader visible={load} message="Creating your account..." />
        <StatusBar barStyle="light-content" backgroundColor={TINDER_GRADIENT_TOP} />

        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.logoIconWrapper}>
              <Tindericon height={60} width={40} />
            </View>
            <Text style={styles.logoText}>Minder</Text>
          </View>
        </View>

        {/* ── Progress Bar ── */}
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
        </View>

        <KeyboardAvoidingView 
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          {/* ── Main Content Area ── */}
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={['#f25d67']}
                tintColor="#f25d67"
                title="Release to reset..."
                titleColor="#f25d67"
              />
            }
          >
            <Text style={styles.stepIndicator}>
              {currentStep + 1} of {steps.length}
            </Text>

            {/* ── Animated Step ── */}
            <Animated.View
              style={[styles.stepContent, { opacity: fadeAnim, transform: [{ translateX: slideAnim }] }]}
            >
              <Text style={styles.stepTitle}>{steps[currentStep].label}</Text>

              {/* Name */}
              {currentKey === 'name' && (
                <FloatingLabelInput
                  label="Full Name"
                  value={form.name}
                  onChangeText={v => setForm(f => ({ ...f, name: v }))}
                />
              )}

              {/* Email */}
              {currentKey === 'email' && (
                <FloatingLabelInput
                  label="Email Address"
                  value={form.email}
                  onChangeText={v => setForm(f => ({ ...f, email: v }))}
                  keyboardType="email-address"
                />
              )}

              {/* Password */}
              {currentKey === 'password' && (
                <>
                  <FloatingLabelInput
                    label="Password"
                    value={form.password}
                    onChangeText={v => setForm(f => ({ ...f, password: v }))}
                    secureTextEntry
                  />
                  <Text style={styles.hint}>Use at least 8 characters</Text>
                </>
              )}

              {/* Gender */}
              {currentKey === 'gender' && (
                <View style={styles.genderContainer}>
                  <GenderOption label="Man" icon="👨" selected={form.gender === 'male'} onPress={() => setForm(f => ({ ...f, gender: 'male' }))} />
                  <GenderOption label="Woman" icon="👩" selected={form.gender === 'female'} onPress={() => setForm(f => ({ ...f, gender: 'female' }))} />
                  <GenderOption label="Other" icon="🧑" selected={form.gender === 'other'} onPress={() => setForm(f => ({ ...f, gender: 'other' }))} />
                </View>
              )}

              {/* Birth Date */}
              {currentKey === 'birthDate' && (
                <View style={styles.dateContainer}>
                  <TouchableOpacity
                    style={styles.datePickerBtn}
                    onPress={() => setShowDatePicker(true)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.datePickerIcon}>🎂</Text>
                    <Text style={[styles.datePickerText, !form.birthDate && styles.datePickerPlaceholder]}>
                      {form.birthDate ? formatDate(form.birthDate) : 'Select your birthday'}
                    </Text>
                  </TouchableOpacity>

                  {form.birthDate && (
                    <View style={styles.ageBadge}>
                      <Text style={styles.ageBadgeText}>
                        🎉 You are {getAge(form.birthDate)} years old
                      </Text>
                    </View>
                  )}

                  {showDatePicker && (
                    <DateTimePicker
                      value={form.birthDate || maxBirthDate}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      maximumDate={maxBirthDate}
                      minimumDate={new Date(1920, 0, 1)}
                      onChange={(event, selectedDate) => {
                        setShowDatePicker(Platform.OS === 'ios');
                        if (selectedDate) {
                          setForm(f => ({ ...f, birthDate: selectedDate }));
                        }
                      }}
                    />
                  )}

                  <Text style={styles.hint}>You must be at least 18 years old</Text>
                </View>
              )}

              {/* Image Upload */}
              {currentKey === 'image' && (
                <View style={styles.imageContainer}>
                  {form.image ? (
                    <>
                      <Image source={{ uri: form.image.uri }} style={styles.previewImage} />
                      <TouchableOpacity style={styles.changePhotoBtn} onPress={handlePickImage}>
                        <Text style={styles.changePhotoBtnText}>Change Photo</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <TouchableOpacity style={styles.photoUploadBox} onPress={handlePickImage} activeOpacity={0.8}>
                      <Text style={styles.photoUploadIcon}>📷</Text>
                      <Text style={styles.photoUploadTitle}>Add a profile photo</Text>
                      <Text style={styles.photoUploadSub}>Choose from your gallery or take a new one</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              {/* Location */}
              {currentKey === 'location' && (
                <View style={styles.locationContainer}>
                  {locationGranted || (form.location_lat && form.location_lng) ? (
                    <View style={styles.locationSuccess}>
                      <Text style={styles.locationSuccessIcon}>✅</Text>
                      <Text style={styles.locationSuccessTitle}>Location captured!</Text>
                      <Text style={styles.locationCoords}>
                        {form.location_lat?.toFixed(5)}, {form.location_lng?.toFixed(5)}
                      </Text>
                      <TouchableOpacity onPress={handleGetLocation} style={styles.retryBtn}>
                        <Text style={styles.retryBtnText}>Refresh Location</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.locationBtn, locationFetching && styles.locationBtnLoading]}
                      onPress={handleGetLocation}
                      disabled={locationFetching}
                      activeOpacity={0.8}
                    >
                      {locationFetching ? (
                        <>
                          <ActivityIndicator color="#fff" size="small" />
                          <Text style={styles.locationBtnText}>Detecting location...</Text>
                        </>
                      ) : (
                        <>
                          <Text style={styles.locationBtnIcon}>📍</Text>
                          <Text style={styles.locationBtnText}>Allow Location Access</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  )}
                  <Text style={styles.hint}>
                    We use your location to show nearby people. You can update this anytime.
                  </Text>
                </View>
              )}

              {/* Bio */}
              {currentKey === 'bio' && (
                <>
                  <FloatingLabelInput
                    label="Write something about yourself..."
                    value={form.bio}
                    onChangeText={v => setForm(f => ({ ...f, bio: v }))}
                    multiline
                    numberOfLines={4}
                  />
                  <Text style={styles.charCount}>{form.bio.length}/150</Text>
                </>
              )}
            </Animated.View>

            {/* ── Navigation Buttons ── */}
            <View style={styles.buttonsRow}>
              {currentStep > 0 && (
                <TouchableOpacity style={styles.backBtn} onPress={handleBack} activeOpacity={0.8}>
                  <Text style={styles.backBtnText}>←</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  styles.nextBtn,
                  !isStepValid() && styles.nextBtnDisabled,
                  currentStep === 0 && styles.nextBtnFull,
                ]}
                onPress={handleNext}
                disabled={!isStepValid() || load}
                activeOpacity={0.85}
              >
                {load && currentStep === steps.length - 1 ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.nextBtnText}>
                    {currentStep === steps.length - 1 ? 'Create Account' : 'Continue'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* ── Step Dots ── */}
            <View style={styles.dotsContainer}>
              {steps.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    i === currentStep && styles.dotActive,
                    i < currentStep && styles.dotDone,
                  ]}
                />
              ))}
            </View>
          </ScrollView>

          {/* ── Fixed Footer ── */}
          <View style={styles.footer}>
            <Text style={styles.termsText}>
              By tapping Continue, you agree to our{' '}
              <Text style={styles.termsLink}>Terms</Text> and{' '}
              <Text style={styles.termsLink}>Privacy Policy</Text>
            </Text>

            {currentStep === 0 && (
              <TouchableOpacity
                style={styles.loginLink}
                onPress={() => navigation.navigate('login')}
              >
                <Text style={styles.loginLinkText}>
                  Already have an account?{' '}
                  <Text style={styles.loginLinkBold}>Log in</Text>
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },

  keyboardView: {
    flex: 1,
  },

  // Header
  header: {
    backgroundColor: TINDER_GRADIENT_TOP,
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingBottom: 24,
    alignItems: 'center',
    shadowColor: TINDER_GRADIENT_BOTTOM,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  logoContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 6, 
    width: "100%", 
    justifyContent: "center" 
  },
  logoIconWrapper: {
    backgroundColor: "#fff",
    height: 60,
    width: 60,
    borderRadius: 20,
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },
  logoText: { 
    fontSize: 28, 
    fontWeight: '800', 
    color: '#fff', 
    letterSpacing: 1, 
    fontStyle: 'italic' 
  },

  // Progress
  progressBarContainer: { 
    height: 3, 
    backgroundColor: '#f0e0e0', 
    width: '100%' 
  },
  progressBarFill: { 
    height: 3, 
    backgroundColor: TINDER_GRADIENT_TOP 
  },

  // Scroll
  scrollContent: { 
    flexGrow: 1, 
    paddingHorizontal: 28, 
    paddingTop: 32, 
    paddingBottom: 20 
  },
  stepIndicator: { 
    fontSize: 12, 
    color: '#bbb', 
    fontWeight: '600', 
    letterSpacing: 1.2, 
    textTransform: 'uppercase', 
    marginBottom: 10 
  },
  stepContent: { 
    marginBottom: 32, 
    minHeight: 200 
  },
  stepTitle: { 
    fontSize: 26, 
    fontWeight: '800', 
    color: '#1a1a1a', 
    marginBottom: 28, 
    lineHeight: 32 
  },

  // Input
  inputWrapper: { 
    borderBottomWidth: 2, 
    borderBottomColor: '#e0e0e0', 
    paddingTop: 18, 
    paddingBottom: 8, 
    marginBottom: 8, 
    position: 'relative' 
  },
  inputWrapperFocused: { 
    borderBottomColor: TINDER_GRADIENT_TOP 
  },
  inputWrapperMultiline: { 
    borderWidth: 1.5, 
    borderColor: '#e0e0e0', 
    borderRadius: 12, 
    paddingHorizontal: 14, 
    paddingTop: 22, 
    paddingBottom: 12 
  },
  floatingLabel: { 
    position: 'absolute', 
    left: 0, 
    fontWeight: '500' 
  },
  input: { 
    fontSize: 16, 
    color: '#1a1a1a', 
    paddingVertical: 2, 
    fontWeight: '500' 
  },
  inputMultiline: { 
    height: 100, 
    textAlignVertical: 'top' 
  },
  hint: { 
    fontSize: 12, 
    color: '#aaa', 
    marginTop: 10, 
    fontWeight: '400' 
  },
  charCount: { 
    fontSize: 12, 
    color: '#bbb', 
    textAlign: 'right', 
    marginTop: 6 
  },

  // Gender
  genderContainer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    gap: 10, 
    marginTop: 4 
  },
  genderOption: { 
    flex: 1, 
    alignItems: 'center', 
    paddingVertical: 18, 
    borderRadius: 16, 
    borderWidth: 2, 
    borderColor: '#e8e8e8', 
    backgroundColor: '#fafafa' 
  },
  genderOptionSelected: { 
    borderColor: TINDER_GRADIENT_TOP, 
    backgroundColor: '#fff0f3' 
  },
  genderIcon: { 
    fontSize: 28, 
    marginBottom: 6 
  },
  genderLabel: { 
    fontSize: 13, 
    fontWeight: '600', 
    color: '#888' 
  },
  genderLabelSelected: { 
    color: TINDER_GRADIENT_TOP 
  },

  // Date Picker
  dateContainer: { 
    gap: 16 
  },
  datePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e8e8e8',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
    backgroundColor: '#fafafa',
    gap: 12,
  },
  datePickerIcon: { 
    fontSize: 24 
  },
  datePickerText: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: '#1a1a1a' 
  },
  datePickerPlaceholder: { 
    color: '#bbb', 
    fontWeight: '400' 
  },
  ageBadge: {
    backgroundColor: '#fff0f3',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
  },
  ageBadgeText: { 
    color: TINDER_GRADIENT_TOP, 
    fontWeight: '700', 
    fontSize: 14 
  },

  // Image Upload
  imageContainer: { 
    alignItems: 'center', 
    gap: 16 
  },
  photoUploadBox: {
    width: width - 56,
    height: 220,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#e8e8e8',
    borderStyle: 'dashed',
    backgroundColor: '#fafafa',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  photoUploadIcon: { 
    fontSize: 40 
  },
  photoUploadTitle: { 
    fontSize: 16, 
    fontWeight: '700', 
    color: '#1a1a1a' 
  },
  photoUploadSub: { 
    fontSize: 12, 
    color: '#aaa', 
    textAlign: 'center', 
    paddingHorizontal: 20 
  },
  previewImage: { 
    width: width - 56, 
    height: 300, 
    borderRadius: 20 
  },
  changePhotoBtn: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: TINDER_GRADIENT_TOP,
  },
  changePhotoBtnText: { 
    color: TINDER_GRADIENT_TOP, 
    fontWeight: '700', 
    fontSize: 14 
  },

  // Location
  locationContainer: { 
    gap: 16, 
    alignItems: 'center' 
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: TINDER_GRADIENT_TOP,
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 30,
    shadowColor: TINDER_GRADIENT_TOP,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  locationBtnLoading: { 
    opacity: 0.8 
  },
  locationBtnIcon: { 
    fontSize: 22 
  },
  locationBtnText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: '700' 
  },
  locationSuccess: { 
    alignItems: 'center', 
    gap: 8 
  },
  locationSuccessIcon: { 
    fontSize: 40 
  },
  locationSuccessTitle: { 
    fontSize: 18, 
    fontWeight: '800', 
    color: '#1a1a1a' 
  },
  locationCoords: { 
    fontSize: 12, 
    color: '#aaa', 
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' 
  },
  retryBtn: { 
    marginTop: 6, 
    paddingVertical: 8, 
    paddingHorizontal: 20, 
    borderRadius: 16, 
    borderWidth: 1.5, 
    borderColor: '#e8e8e8' 
  },
  retryBtnText: { 
    color: '#888', 
    fontWeight: '600', 
    fontSize: 13 
  },

  // Buttons
  buttonsRow: { 
    flexDirection: 'row', 
    gap: 12, 
    alignItems: 'center', 
    marginBottom: 28 
  },
  backBtn: { 
    width: 52, 
    height: 52, 
    borderRadius: 26, 
    borderWidth: 2, 
    borderColor: '#eee', 
    alignItems: 'center', 
    justifyContent: 'center', 
    backgroundColor: '#fff' 
  },
  backBtnText: { 
    fontSize: 20, 
    color: '#555', 
    fontWeight: '700' 
  },
  nextBtn: { 
    flex: 1, 
    height: 52, 
    borderRadius: 26, 
    backgroundColor: TINDER_GRADIENT_TOP, 
    alignItems: 'center', 
    justifyContent: 'center', 
    shadowColor: TINDER_GRADIENT_TOP, 
    shadowOffset: { width: 0, height: 6 }, 
    shadowOpacity: 0.35, 
    shadowRadius: 10, 
    elevation: 6 
  },
  nextBtnFull: { 
    flex: 1 
  },
  nextBtnDisabled: { 
    backgroundColor: '#f0c0c8', 
    shadowOpacity: 0, 
    elevation: 0 
  },
  nextBtnText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: '700', 
    letterSpacing: 0.3 
  },

  // Dots
  dotsContainer: { 
    flexDirection: 'row', 
    justifyContent: 'center', 
    gap: 7, 
    marginBottom: 24 
  },
  dot: { 
    width: 7, 
    height: 7, 
    borderRadius: 4, 
    backgroundColor: '#e8e8e8' 
  },
  dotActive: { 
    width: 20, 
    backgroundColor: TINDER_GRADIENT_TOP 
  },
  dotDone: { 
    backgroundColor: '#ffb3c1' 
  },

  // Fixed Footer
  footer: {
    paddingHorizontal: 28,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  termsText: { 
    fontSize: 12, 
    color: '#aaa', 
    textAlign: 'center', 
    lineHeight: 18 
  },
  termsLink: { 
    color: TINDER_GRADIENT_TOP, 
    fontWeight: '600' 
  },
  loginLink: { 
    alignItems: 'center', 
    paddingVertical: 8,
    marginTop: 8,
  },
  loginLinkText: { 
    fontSize: 14, 
    color: '#888' 
  },
  loginLinkBold: { 
    color: TINDER_GRADIENT_TOP, 
    fontWeight: '700' 
  },

  // Initial Location Prompt
  locationPromptContainer: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  locationPromptContent: {
    alignItems: 'center',
    width: '100%',
  },
  locationPromptIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#fff0f3',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  locationPromptIcon: {
    fontSize: 50,
  },
  locationPromptTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 12,
    textAlign: 'center',
  },
  locationPromptSubtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  locationPromptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: TINDER_GRADIENT_TOP,
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 30,
    width: '100%',
    shadowColor: TINDER_GRADIENT_TOP,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  locationPromptBtnLoading: {
    opacity: 0.8,
  },
  locationPromptBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  locationPromptSkipBtn: {
    marginTop: 20,
    paddingVertical: 12,
  },
  locationPromptSkipText: {
    color: '#aaa',
    fontSize: 14,
    fontWeight: '600',
  },
});
