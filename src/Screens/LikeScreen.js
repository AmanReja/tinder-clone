import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Animated,
} from "react-native";
import Tindericon from "../assets/icons/tinder.svg";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { getLikedUsers } from "../Redux/action"; // <-- make sure this action exists
import { useDispatch, useSelector } from "react-redux";

const { width } = Dimensions.get("window");

const TINDER_RED = "#f25d67";
const TINDER_PINK = "#FF6B8A";
const TINDER_ORANGE = "#FF8C42";
const CARD_WIDTH = (width - 48) / 2;

// ─── Animated Card ────────────────────────────────────────────────────────────
function LikeCard({ item, index, onPress, isGoldUser }) {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 320,
        delay: index * 60,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 320,
        delay: index * 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
    >
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.88}
        onPress={() => onPress(item)}
      >
        {/* Blurred image for non-gold users */}
        <Image
          source={{ uri: item.profile_image || item.image }}
          style={[styles.image, !isGoldUser && styles.imageBlurred]}
          blurRadius={isGoldUser ? 0 : 18}
        />

        {/* Heart pulse badge */}
        {item.liked_recently && (
          <View style={styles.recentBadge}>
            <Text style={styles.recentText}>❤️ Today</Text>
          </View>
        )}

        {/* Super like badge */}
        {item.superliked && (
          <View style={styles.superlikeBadge}>
            <Text style={styles.superlikeText}>⭐ Super</Text>
          </View>
        )}

        {/* Lock overlay for non-gold */}
        {!isGoldUser && (
          <View style={styles.lockOverlay}>
            <Text style={styles.lockIcon}>🔒</Text>
          </View>
        )}

        {/* Bottom info strip */}
        <View style={styles.overlay}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name} numberOfLines={1}>
              {isGoldUser
                ? `${item.name}, ${item.age || "?"}`
                : `${item.name?.charAt(0) ?? "?"}••••, ${item.age ?? "?"}`}
            </Text>
            {item.distance_km != null && (
              <Text style={styles.distance}>
                📍 {item.distance_km} km away
              </Text>
            )}
          </View>

          {isGoldUser && (
            <TouchableOpacity
              style={styles.likeBtn}
              activeOpacity={0.8}
              onPress={() => onPress(item)}
            >
              <Text style={styles.likeBtnText}>💬</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function LikeScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isGoldUser] = useState(false); // toggle to true for gold users

  const dispatch = useDispatch();

  // Adjust selector path to match your Redux store shape
  const {likedusers} = useSelector((state) => state.users ?? []);
  console.log(likedusers);
  

  const loadLikes = useCallback(async () => {
    try {
      await dispatch(getLikedUsers(setLoading));
    } catch (error) {
      console.error("Error loading likes:", error);
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    loadLikes();
  }, [loadLikes]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadLikes();
    setRefreshing(false);
  }, [loadLikes]);

  const handleCardPress = (item) => {
    if (!isGoldUser) {
      navigation?.navigate("GoldScreen"); // prompt upgrade
      return;
    }
    navigation?.navigate("ChatScreen", {
      userId: item.id,
      userName: item.name,
      userImage: item.profile_image || item.image,
      matchId: item.match_id,
    });
  };

  // ── Loading ──
  if (loading && !refreshing) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={TINDER_RED} />
            <Text style={styles.loadingText}>Finding people who like you…</Text>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  // ── Empty ──
  if (!likedusers || likedusers.length === 0) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor="#fff" />

          <View style={styles.header}>
            <View style={styles.logoRow}>
              <Tindericon height={32} width={22} />
              <Text style={styles.logoText}>Likes</Text>
            </View>
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>0</Text>
            </View>
          </View>

          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>💔</Text>
            <Text style={styles.emptyTitle}>No likes yet</Text>
            <Text style={styles.emptySubtitle}>
              Be more active — swipe, update your photos, and let people find you!
            </Text>
            <TouchableOpacity
              style={styles.swipeButton}
              onPress={() => navigation?.navigate("MainApp")}
            >
              <Text style={styles.swipeButtonText}>Start Swiping 🔥</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  // ── Main ──
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />

        {/* Header */}
        <View style={styles.header}>
          <View>
            <View style={styles.logoRow}>
              <Tindericon height={28} width={20} />
              <Text style={styles.logoText}>Likes You</Text>
            </View>
            <Text style={styles.headerSub}>
              {likedusers.length} {likedusers.length === 1 ? "person" : "people"} liked your profile
            </Text>
          </View>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>{likedusers.length}</Text>
          </View>
        </View>

        {/* Gold upgrade banner (shown to free users) */}
        {!isGoldUser && (
          <TouchableOpacity
            style={styles.goldBanner}
            activeOpacity={0.85}
            onPress={() => navigation?.navigate("GoldScreen")}
          >
            <Text style={styles.goldIcon}>👑</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.goldTitle}>Unlock all {likedusers.length} profiles</Text>
              <Text style={styles.goldSub}>Upgrade to Gold to see who likes you</Text>
            </View>
            <Text style={styles.goldArrow}>›</Text>
          </TouchableOpacity>
        )}

        {/* Grid */}
        <FlatList
          data={likedusers}
          keyExtractor={(item) =>
            item.id?.toString() ?? item.match_id?.toString() ?? Math.random().toString()
          }
          renderItem={({ item, index }) => (
            <LikeCard
              item={item}
              index={index}
              onPress={handleCardPress}
              isGoldUser={isGoldUser}
            />
          )}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[TINDER_RED]}
              tintColor={TINDER_RED}
              title="Pull to refresh..."
              titleColor={TINDER_RED}
            />
          }
          ListFooterComponent={
            <View style={styles.footer}>
              <Text style={styles.footerText}>{likedusers.length} total likes</Text>
            </View>
          }
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: "#999",
    fontWeight: "500",
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: "#fff",
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  logoText: {
    fontSize: 22,
    fontWeight: "800",
    fontStyle: "italic",
    color: TINDER_RED,
    letterSpacing: 0.4,
  },
  headerSub: {
    fontSize: 13,
    color: "#aaa",
    marginTop: 3,
    fontWeight: "500",
    paddingLeft: 2,
  },
  headerBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: TINDER_RED,
    alignItems: "center",
    justifyContent: "center",
  },
  headerBadgeText: { color: "#fff", fontWeight: "800", fontSize: 15 },

  // Gold Banner
  goldBanner: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 14,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#FFF8E1",
    borderWidth: 1,
    borderColor: "#FFD700",
    gap: 10,
  },
  goldIcon: { fontSize: 20 },
  goldTitle: { fontSize: 14, fontWeight: "700", color: "#7A5C00" },
  goldSub: { fontSize: 12, color: "#A07C00", marginTop: 1 },
  goldArrow: { fontSize: 22, color: "#FFD700", fontWeight: "700" },

  // List
  listContent: { paddingHorizontal: 16, paddingBottom: 100 },
  row: { justifyContent: "space-between", marginBottom: 12 },

  // Card
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.45,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#eee",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  image: { width: "100%", height: "100%", position: "absolute" },
  imageBlurred: { opacity: 0.85 },

  // Badges
  recentBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(242,93,103,0.92)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    zIndex: 2,
  },
  recentText: { color: "#fff", fontSize: 11, fontWeight: "700" },

  superlikeBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(61,174,255,0.92)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    zIndex: 2,
  },
  superlikeText: { color: "#fff", fontSize: 11, fontWeight: "700" },

  // Lock overlay (free users)
  lockOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  lockIcon: { fontSize: 32 },

  // Overlay strip
  overlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  name: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 13,
    flex: 1,
    letterSpacing: 0.2,
  },
  distance: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 11,
    marginTop: 2,
    fontWeight: "500",
  },

  // Message Button
  likeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: TINDER_RED,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
  },
  likeBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 18,
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    marginTop: 80,
  },
  emptyEmoji: { fontSize: 64, marginBottom: 20 },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 15,
    color: "#999",
    textAlign: "center",
    marginBottom: 30,
    lineHeight: 22,
  },
  swipeButton: {
    backgroundColor: TINDER_RED,
    paddingHorizontal: 30,
    paddingVertical: 13,
    borderRadius: 25,
    shadowColor: TINDER_RED,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  swipeButtonText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  // Footer
  footer: { paddingVertical: 20, alignItems: "center" },
  footerText: { fontSize: 12, color: "#bbb", fontWeight: "500" },
});