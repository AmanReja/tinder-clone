import React, { useState ,useEffect} from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as ImagePicker from "react-native-image-picker";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Tindericon from "../assets/icons/tinder.svg";
import { useDispatch ,useSelector} from "react-redux";
import { updateMyProfile,getMyProfile } from "../Redux/action";


// ─── Preset Interests ─────────────────────────────────────────────────────────
const PRESET_INTERESTS = [
  { label: "☕ Coffee", value: "Coffee" },
  { label: "💃 Dancing", value: "Dancing" },
  { label: "🎵 Music", value: "Music" },
  { label: "🏋️ Gym", value: "Gym" },
  { label: "✈️ Travel", value: "Travel" },
  { label: "📸 Photography", value: "Photography" },
  { label: "🎮 Gaming", value: "Gaming" },
  { label: "🍕 Foodie", value: "Foodie" },
  { label: "📚 Reading", value: "Reading" },
  { label: "🎨 Art", value: "Art" },
  { label: "🏄 Surfing", value: "Surfing" },
  { label: "🐶 Dogs", value: "Dogs" },
  { label: "🧘 Yoga", value: "Yoga" },
  { label: "🎭 Theatre", value: "Theatre" },
  { label: "🍷 Wine", value: "Wine" },
  { label: "🚴 Cycling", value: "Cycling" },
  { label: "🎬 Movies", value: "Movies" },
  { label: "🏕️ Hiking", value: "Hiking" },
];

const SHOW_PREFERENCES = [
  { label: "👩 Women", value: "Women" },
  { label: "👨 Men", value: "Men" },
  { label: "🌈 Everyone", value: "Everyone" },
];

const GENDERS = [
  { label: "👨 Male", value: "Male" },
  { label: "👩 Female", value: "Female" },
  { label: "✨ Other", value: "Other" },
];

const TINDER_RED = "#f25d67";
const TINDER_PINK = "#FF6B8A";

// ─── Section Header ────────────────────────────────────────────────────────────
function SectionHeader({ emoji, title, subtitle }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionEmoji}>{emoji}</Text>
      <View>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSub}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

// ─── Divider ───────────────────────────────────────────────────────────────────
function Divider() {
  return <View style={styles.divider} />;
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function EditProfileScreen() {

  const dispatch = useDispatch();
  const [load, setLoad] = useState(false);
  const { me } = useSelector((state) => state.users);
  console.log(me);
  

  useEffect(() => {
    dispatch(getMyProfile());
  }, [dispatch]);

  // ── Sync form with `me` once loaded ──
  useEffect(() => {
    if (me) {
      setForm({

        name:    me.name    || "",
        gender:  me.gender  || "",
        bio:     me.bio     || "",
        image:   me.profile_image || null,
        tags:    me.tags    || [],
        showMe:  me.gender_preference  || "",
      });
    }
  }, [me]);

  const [form, setForm] = useState({

    name: "",
    gender: "",
    bio: "",
    image: null,
    tags: [],
    showMe: "",
  });

  const [tagInput, setTagInput] = useState("");

  const handleChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const pickImage = () => {
    ImagePicker.launchImageLibrary({ mediaType: "photo" }, (response) => {
      if (response.assets?.length > 0) {
        handleChange("image", response.assets[0].uri);
      }
    });
  };

  const togglePresetTag = (value) => {
    const already = form.tags.includes(value);
    setForm((prev) => ({
      ...prev,
      tags: already
        ? prev.tags.filter((t) => t !== value)
        : [...prev.tags, value],
    }));
  };

  const addCustomTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !form.tags.includes(trimmed)) {
      setForm((prev) => ({ ...prev, tags: [...prev.tags, trimmed] }));
      setTagInput("");
    }
  };

  const removeTag = (tag) =>
    setForm((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));

  // ── Submit: build FormData to support image upload ──
  const handleSubmit = async () => {
    setLoad(true);
    try {
      const formData = {
      name:form.name,
      gender: form.gender,
      bio:    form.bio,
     gender_preference: form.gender_preference,
      tags: JSON.stringify(form.tags)
      };

      

      // Only send password if the user typed one
      

      // // Only attach image if the user picked a new one (local URI, not a remote URL)
      // if (form.image && form.image.startsWith("image")) {
      //   const filename = form.image.split("/").pop();
      //   const ext      = filename.split(".").pop().toLowerCase();
      //   const mimeType = ext === "png" ? "image/png" : "image/jpeg";
      //   formData.append("profile_image", {
      //     uri:  form.image,
      //     name: filename,
      //     type: mimeType,
      //   });
      // }

      await dispatch(updateMyProfile(formData));
    } catch (err) {
      console.error("Update profile error:", err);
    } finally {
      setLoad(false);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
        >      <View style={styles.topBar}>
                     
            
                        <View style={styles.logoRow}>
                          <Tindericon height={60} width={40} />
                          <Text style={styles.logoTextTop}>Minder</Text>
                        </View>
            
                    
                      </View>
          <ScrollView
            contentContainerStyle={styles.container}
            showsVerticalScrollIndicator={false}
          >
            {/* ── Page Title ── */}
               
            <Text style={styles.pageTitle}>Edit Profile</Text>
            <Text style={styles.pageSubtitle}>Make yourself stand out ✨</Text>

            {/* ── Profile Photo ── */}
            <TouchableOpacity onPress={pickImage} style={styles.imageWrapper}>
              <Image
                source={{ uri: form?.
image
 || "https://i.pravatar.cc/300" }}
                style={styles.image}
              />
              <View style={styles.editBadge}>
                <Text style={styles.editBadgeText}>📷 Edit</Text>
              </View>
            </TouchableOpacity>

            <Divider />

            {/* ── Basic Info ── */}
            <SectionHeader emoji="👤" title="Basic Info" />

            <TextInput
              placeholder="Your name"
              placeholderTextColor="#bbb"
              style={styles.input}
              value={form?.name}
              onChangeText={(v) => handleChange("name", v)}
            />
            

            <Divider />

            {/* ── Gender ── */}
            <SectionHeader emoji="🪪" title="I am" />
            <View style={styles.chipRow}>
              {GENDERS.map((g) => (
                <TouchableOpacity
                  key={g.value}
                  style={[
                    styles.chip,
                    form.gender === g.value && styles.chipSelected,
                  ]}
                  onPress={() => handleChange("gender", g.value)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      form.gender === g.value && styles.chipTextSelected,
                    ]}
                  >
                    {g.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Divider />

            {/* ── Show Me ── */}
            <SectionHeader
              emoji="👀"
              title="Show Me"
              subtitle="Who do you want to see?"
            />
            <View style={styles.preferenceGrid}>
              {SHOW_PREFERENCES.map((pref) => {
                const selected = form.showMe === pref.value;
                return (
                  <TouchableOpacity
                    key={pref.value}
                    style={[
                      styles.prefCard,
                      selected && styles.prefCardSelected,
                    ]}
                    onPress={() => handleChange("showMe", pref.value)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.prefEmoji}>
                      {pref.label.split(" ")[0]}
                    </Text>
                    <Text
                      style={[
                        styles.prefLabel,
                        selected && styles.prefLabelSelected,
                      ]}
                    >
                      {pref.label.split(" ").slice(1).join(" ")}
                    </Text>
                    {selected && (
                      <View style={styles.prefCheck}>
                        <Text style={{ color: "#fff", fontSize: 10 }}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <Divider />

            {/* ── Bio ── */}
            <SectionHeader emoji="✍️" title="About Me" subtitle="Max 150 chars" />
            <TextInput
              placeholder="Write something interesting about yourself…"
              placeholderTextColor="#bbb"
              multiline
              maxLength={150}
              style={[styles.input, styles.bioInput]}
              value={form.bio}
              onChangeText={(v) => handleChange("bio", v)}
            />
            <Text style={styles.charCount}>{form.bio.length}/150</Text>

            <Divider />

            {/* ── Interests ── */}
            <SectionHeader
              emoji="🎯"
              title="Interests"
              subtitle="Pick what you love (tap to toggle)"
            />

            <View style={styles.presetGrid}>
              {PRESET_INTERESTS.map((interest) => {
                const active = form.tags.includes(interest.value);
                return (
                  <TouchableOpacity
                    key={interest.value}
                    style={[styles.interestChip, active && styles.interestChipActive]}
                    onPress={() => togglePresetTag(interest.value)}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={[
                        styles.interestChipText,
                        active && styles.interestChipTextActive,
                      ]}
                    >
                      {interest.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Custom tag input */}
            <View style={styles.tagInputRow}>
              <TextInput
                placeholder="Add custom interest…"
                placeholderTextColor="#bbb"
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                value={tagInput}
                onChangeText={setTagInput}
                onSubmitEditing={addCustomTag}
                returnKeyType="done"
              />
              <TouchableOpacity style={styles.addBtn} onPress={addCustomTag}>
                <Text style={styles.addBtnText}>+ Add</Text>
              </TouchableOpacity>
            </View>

            {/* Custom tags display */}
            {form.tags.filter(
              (t) => !PRESET_INTERESTS.map((p) => p.value).includes(t)
            ).length > 0 && (
              <View style={styles.customTagsWrap}>
                {form.tags
                  .filter((t) => !PRESET_INTERESTS.map((p) => p.value).includes(t))
                  .map((tag) => (
                    <TouchableOpacity
                      key={tag}
                      style={styles.customTag}
                      onPress={() => removeTag(tag)}
                    >
                      <Text style={styles.customTagText}>{tag} ✕</Text>
                    </TouchableOpacity>
                  ))}
              </View>
            )}

            {/* Selected count pill */}
            {form.tags.length > 0 && (
              <View style={styles.selectedPill}>
                <Text style={styles.selectedPillText}>
                  🎯 {form.tags.length} interest{form.tags.length > 1 ? "s" : ""} selected
                </Text>
              </View>
            )}

            {/* ── Save Button ── */}
           <TouchableOpacity
  style={[styles.submitBtn, load && { opacity: 0.7 }]}
  onPress={handleSubmit}
  disabled={load}
  activeOpacity={0.88}
>
  <Text style={styles.submitText}>
    {load ? "Saving…" : "Save Changes ✓"}
  </Text>
</TouchableOpacity>

            <View style={{ height: 40 }} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { padding: 20, gap: 14 },

  // Page title
  pageTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#1a1a1a",
    textAlign: "center",
    letterSpacing: 0.3,
  },
  pageSubtitle: {
    fontSize: 14,
    color: "#aaa",
    textAlign: "center",
    marginTop: 2,
    marginBottom: 8,
    fontWeight: "500",
  },

  // Photo
  imageWrapper: { alignSelf: "center", position: "relative", marginBottom: 4 },
  image: { height: 130, width: 130, borderRadius: 65, borderWidth: 3, borderColor: TINDER_RED },
  editBadge: {
    position: "absolute",
    bottom: 4,
    right: 0,
    backgroundColor: TINDER_RED,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    shadowColor: TINDER_RED,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  editBadgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },

  // Divider
  divider: {
    height: 1,
    backgroundColor: "#f0f0f0",
    marginVertical: 6,
  },

  // Section header
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 4,
  },
  sectionEmoji: { fontSize: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#1a1a1a" },
  sectionSub: { fontSize: 12, color: "#bbb", marginTop: 1, fontWeight: "500" },

  // Input
  input: {
    borderWidth: 1.5,
    borderColor: "#eee",
    borderRadius: 12,
    padding: 13,
    backgroundColor: "#fafafa",
    fontSize: 15,
    color: "#1a1a1a",
    marginBottom: 2,
  },
  bioInput: { height: 90, textAlignVertical: "top" },
  charCount: { fontSize: 11, color: "#bbb", textAlign: "right", marginTop: -2, fontWeight: "500" },

  // Gender chips
  chipRow: { flexDirection: "row", gap: 10 },
  chip: {
    flex: 1,
    paddingVertical: 11,
    borderWidth: 1.5,
    borderColor: "#e0e0e0",
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#fafafa",
  },
  chipSelected: { backgroundColor: TINDER_RED, borderColor: TINDER_RED },
  chipText: { fontSize: 13, fontWeight: "600", color: "#555" },
  chipTextSelected: { color: "#fff", fontWeight: "700" },

  // Preference cards
  preferenceGrid: { flexDirection: "row", gap: 10 },
  prefCard: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#e8e8e8",
    alignItems: "center",
    backgroundColor: "#fafafa",
    position: "relative",
    overflow: "hidden",
  },
  prefCardSelected: {
    borderColor: TINDER_RED,
    backgroundColor: "#fff0f1",
  },
  prefEmoji: { fontSize: 26, marginBottom: 6 },
  prefLabel: { fontSize: 13, fontWeight: "600", color: "#555" },
  prefLabelSelected: { color: TINDER_RED, fontWeight: "800" },
  prefCheck: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: TINDER_RED,
    alignItems: "center",
    justifyContent: "center",
  },

  // Preset interests grid
  presetGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  interestChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#e0e0e0",
    backgroundColor: "#fafafa",
  },
  interestChipActive: {
    backgroundColor: TINDER_RED,
    borderColor: TINDER_RED,
  },
  interestChipText: { fontSize: 13, fontWeight: "600", color: "#555" },
  interestChipTextActive: { color: "#fff", fontWeight: "700" },

  // Custom tag input
  tagInputRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  addBtn: {
    backgroundColor: TINDER_RED,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 12,
    justifyContent: "center",
  },
  addBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },

  // Custom tags
  customTagsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  customTag: {
    backgroundColor: "#FF8C42",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  customTagText: { color: "#fff", fontSize: 13, fontWeight: "600" },

  // Selected count
  selectedPill: {
    alignSelf: "flex-start",
    backgroundColor: "#fff0f1",
    borderWidth: 1,
    borderColor: "#ffc0c5",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  selectedPillText: { color: TINDER_RED, fontWeight: "700", fontSize: 13 },

  // Submit
  submitBtn: {
    backgroundColor: TINDER_RED,
    padding: 16,
    borderRadius: 30,
    marginTop: 10,
    shadowColor: TINDER_RED,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  submitText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "800",
    fontSize: 16,
    letterSpacing: 0.3,
  },
  topBar: {
    
    position:"fixed",
    top:0,
    



    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  topBarBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 6, elevation: 3,
  },
  topBarIcon: { fontSize: 20 },
  notifDot: {
    position: 'absolute', top: 8, right: 8,
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: TINDER_RED, borderWidth: 1.5, borderColor: '#f8f8f8',
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  logoFlame: { fontSize: 22 },
  logoTextTop: {
    fontSize: 22, fontWeight: '800', color: TINDER_RED,
    fontStyle: 'italic', letterSpacing: 0.5,
  },
});