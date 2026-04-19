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
  ActivityIndicator
} from "react-native";
import Tindericon from "../assets/icons/tinder.svg" 
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { getMyMatches } from "../Redux/action";
import { useDispatch, useSelector } from "react-redux";

const { width } = Dimensions.get("window");

const TINDER_RED = "#f25d67";
const TINDER_GREEN = "#4CCC93";
const TINDER_BLUE = "#3DAEFF";

const CARD_WIDTH = (width - 48) / 2;

export default function MatchScreen({ navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const dispatch = useDispatch();
  const matchdata = useSelector((state) => state.matches.matches?.matches
);
  
  console.log("matchdata", matchdata);

  // Load matches function
  const loadMatches = useCallback(async () => {
    try {
      await dispatch(getMyMatches(setLoading));
    } catch (error) {
      console.error("Error loading matches:", error);
    }
  }, [dispatch]);

  // Initial load
  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  // Pull to refresh handler
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadMatches();
    setRefreshing(false);
  }, [loadMatches]);

  // Handle like button press (match interaction)
  const handleLikePress = (item) => {
    console.log("Liked user:", item.name);
    // Navigate to chat or show match options
    navigation?.navigate("ChatScreen", {
      userId: item.id,
      userName: item.name,
      userImage: item.image,
      matchId: item.match_id
    });
  };

  // Render each match card
  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.card} 
      activeOpacity={0.88}
      onPress={() => handleLikePress(item)}
    >
      {/* Profile Image */}
      <Image source={{ uri: item.profile_image || item.image }} style={styles.image} />

      {/* Superlike badge */}
      {item.superliked && (
        <View style={styles.superlikeBadge}>
          <Text style={styles.superlikeText}>⭐ Super</Text>
        </View>
      )}

      {/* New match badge */}
      {item.is_new_match && (
        <View style={styles.newMatchBadge}>
          <Text style={styles.newMatchText}>NEW!</Text>
        </View>
      )}

      {/* Bottom gradient info */}
      <View style={styles.overlay}>
        <Text style={styles.name}>
          {item.name}, {item.age || item.age_range || '?'}
        </Text>

        {/* Like/Message button */}
        <TouchableOpacity 
          style={styles.likeBtn} 
          activeOpacity={0.8}
          onPress={() => handleLikePress(item)}
        >
          <Text style={styles.likeBtnText}>💬</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  // Loading state
  if (loading && !refreshing) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={TINDER_RED} />
            <Text style={styles.loadingText}>Loading your matches...</Text>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  // Empty state
  if (!matchdata || matchdata.length === 0) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor="#fff" />
          
          <View style={styles.header}>
                      <View style={styles.topBar}>
                     
            
                        <View style={styles.logoRow}>
                          <Tindericon height={60} width={40} />
                          <Text style={styles.logoTextTop}>Minder</Text>
                        </View>
            
                    
                      </View>
          
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>0</Text>
            </View>
          </View>

          <View style={styles.emptyContainer}>
            <Tindericon height={60} width={40} />
            <Text style={styles.emptyTitle}>No matches yet</Text>
            <Text style={styles.emptySubtitle}>
              Keep swiping right to find people who like you back!
            </Text>
            <TouchableOpacity 
              style={styles.swipeButton}
              onPress={() => navigation?.navigate('SwipeScreen')}
            >
              <Text style={styles.swipeButtonText}>Start Swiping 🔥</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Likes You</Text>
            <Text style={styles.headerSub}>
              {matchdata.length} {matchdata.length === 1 ? 'person' : 'people'} liked your profile
            </Text>
          </View>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>{matchdata.length}</Text>
          </View>
        </View>

        {/* Gold promo banner (optional - show only for free users) */}
        <TouchableOpacity onPress={()=>{navigation.navigate("Like")}} style={styles.goldBanner} activeOpacity={0.85}>
          <Text style={styles.goldIcon}>👑</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.goldTitle}>See who likes you</Text>
            <Text style={styles.goldSub}>Upgrade to Gold to unlock all profiles</Text>
          </View>
          <Text style={styles.goldArrow}>›</Text>
        </TouchableOpacity>

        {/* Grid with RefreshControl */}
        <FlatList
          data={matchdata}
          keyExtractor={(item) => item.id?.toString() || item.match_id?.toString()}
          renderItem={renderItem}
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
              <Text style={styles.footerText}>
                {matchdata.length} total matches
              </Text>
            </View>
          }
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  // Loading state
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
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
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1a1a1a",
    letterSpacing: 0.3,
  },
  headerSub: {
    fontSize: 13,
    color: "#aaa",
    marginTop: 2,
    fontWeight: "500",
  },
  headerBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: TINDER_RED,
    alignItems: "center",
    justifyContent: "center",
  },
  headerBadgeText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
  },

  // Gold Banner
  goldBanner: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#FFF8E1",
    borderWidth: 1,
    borderColor: "#FFD700",
    gap: 10,
  },
  goldIcon: { fontSize: 20 },
  goldTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#7A5C00",
  },
  goldSub: {
    fontSize: 12,
    color: "#A07C00",
    marginTop: 1,
  },
  goldArrow: {
    fontSize: 22,
    color: "#FFD700",
    fontWeight: "700",
  },

  // List
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 12,
  },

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
  image: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },

  // Badges
  superlikeBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(61,174,255,0.92)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    zIndex: 1,
  },
  superlikeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },
  newMatchBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: TINDER_GREEN,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    zIndex: 1,
  },
  newMatchText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
  },

  // Overlay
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
    fontSize: 14,
    flex: 1,
    letterSpacing: 0.2,
  },

  // Like Button
  likeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: TINDER_GREEN,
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
    marginTop: 100,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
    marginBottom: 30,
    lineHeight: 22,
  },
  swipeButton: {
    backgroundColor: TINDER_RED,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: TINDER_RED,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  swipeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },

  // Footer
  footer: {
    paddingVertical: 20,
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
    color: "#bbb",
    fontWeight: "500",
  }, logoRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  logoFlame: { fontSize: 22 },
  logoTextTop: {
    fontSize: 22, fontWeight: '800',color:"red",
    fontStyle: 'italic', letterSpacing: 0.5,
  },
});