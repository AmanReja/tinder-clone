import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
  TouchableOpacity,
  Image,
  StatusBar,
  Platform,
  RefreshControl
} from 'react-native';
import MatchModel from "../Components/MatchModal"
import Tindericon from "../assets/icons/tinder.svg"
import {connectSocket,disconnectSocket} from '../helpers/socket'
import { jwtDecode } from "jwt-decode";
import { getToken } from '../utils/authStorage';

import { getusers,swipeLeft,swipeRight,superLike,getMyMatches } from '../Redux/action';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.92;
const CARD_HEIGHT = SCREEN_HEIGHT * 0.66;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;
const ROTATION_ANGLE = 12;

const TINDER_RED = '#f25d67';
const TINDER_GREEN = '#4CCC93';
const TINDER_BLUE = '#3DAEFF';
const TINDER_YELLOW = '#FFD700';

// ─── Helper: calculate age from birth_date ────────────────────────────────────
const getAge = (birth_date) => {
  if (!birth_date) return '';
  const today = new Date();
  const dob = new Date(birth_date);
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
};

// ─── Helper: map backend user → card profile ─────────────────────────────────
const mapUserToProfile = (user) => ({
  id: String(user.id),
  name: user.name || 'Unknown',
  age: getAge(user.birth_date) || user.age || '',
  distance: user.distance_km !== undefined ? `${user.distance_km} km away` : 'Nearby',
  bio: user.bio || '',
  tags: Array.isArray(user.tags) ? user.tags :        // ["Music", "Gaming"]
        Array.isArray(user.interests) ? user.interests : // some backends call it interests
        typeof user.tags === 'string' ? JSON.parse(user.tags) : // stored as JSON string
        [],
  image: user.profile_image ? { uri: user.profile_image } : null,
  verified: user.verified || false,
  email: user.email,
});

// ─── Placeholder avatar when no image ────────────────────────────────────────
const AvatarPlaceholder = ({ name }) => (
  <View style={styles.avatarPlaceholder}>
    <Text style={styles.avatarInitial}>
      {name ? name.charAt(0).toUpperCase() : '?'}
    </Text>
  </View>
);

// ─── Action Label Overlay ────────────────────────────────────────────────────
const ActionLabel = ({ type, opacity }) => {
  const isLike = type === 'LIKE';
  const isSuperlike = type === 'SUPERLIKE';
  return (
    <Animated.View
      style={[
        styles.actionLabel,
        isLike
          ? styles.actionLabelLike
          : isSuperlike
          ? styles.actionLabelSuperlike
          : styles.actionLabelNope,
        { opacity },
      ]}
    >
      <Text
        style={[
          styles.actionLabelText,
          {
            color: isLike
              ? TINDER_GREEN
              : isSuperlike
              ? TINDER_BLUE
              : TINDER_RED,
          },
        ]}
      >
        {isLike ? 'LIKE' : isSuperlike ? 'SUPER' : 'NOPE'}
      </Text>
    </Animated.View>
  );
};

// ─── Single Swipeable Card ───────────────────────────────────────────────────
const SwipeCard = ({ profile, onSwipeLeft, onSwipeRight, onSuperlike, isTop }) => {
  const position = useRef(new Animated.ValueXY()).current;

  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
    outputRange: [`-${ROTATION_ANGLE}deg`, '0deg', `${ROTATION_ANGLE}deg`],
    extrapolate: 'clamp',
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const nopeOpacity = position.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const superlikeOpacity = position.y.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => isTop,
      onMoveShouldSetPanResponder: () => isTop,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          swipeOut('right');
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          swipeOut('left');
        } else if (gesture.dy < -SWIPE_THRESHOLD) {
          swipeOut('up');
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  const swipeOut = (direction) => {
    const x =
      direction === 'right'
        ? SCREEN_WIDTH * 1.5
        : direction === 'left'
        ? -SCREEN_WIDTH * 1.5
        : 0;
    const y = direction === 'up' ? -SCREEN_HEIGHT : 0;

    Animated.timing(position, {
      toValue: { x, y },
      duration: 350,
      useNativeDriver: true,
    }).start(() => {
      if (direction === 'right') onSwipeRight(profile);
      else if (direction === 'left') onSwipeLeft(profile);
      else onSuperlike(profile);
    });
  };

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      useNativeDriver: true,
      friction: 5,
    }).start();
  };

  // Expose swipeOut for button triggers
  SwipeCard.swipeOutRef = swipeOut;

  const cardStyle = isTop
    ? {
        transform: [
          { translateX: position.x },
          { translateY: position.y },
          { rotate },
        ],
      }
    : {
        transform: [{ scale: 0.95 }],
        top: 10,
      };

  return (
    <Animated.View
      style={[styles.card, cardStyle, !isTop && styles.cardBehind]}
      {...(isTop ? panResponder.panHandlers : {})}
    >
      {/* Profile Image or Placeholder */}
      {profile.image ? (
        <Image source={profile.image} style={styles.cardImage} resizeMode="cover" />
      ) : (
        <AvatarPlaceholder name={profile.name} />
      )}

      {/* Action Labels */}
      {isTop && (
        <>
          <ActionLabel type="LIKE" opacity={likeOpacity} />
          <ActionLabel type="NOPE" opacity={nopeOpacity} />
          <ActionLabel type="SUPERLIKE" opacity={superlikeOpacity} />
        </>
      )}

      {/* Verified Badge */}
      {profile.verified && (
        <View style={styles.verifiedBadge}>
          <Text style={styles.verifiedText}>✓ Verified</Text>
        </View>
      )}

      {/* Card Info */}
      <View style={styles.cardInfo}>
        <View style={styles.nameRow}>
          <Text style={styles.cardName}>
            {profile.name}{profile.age ? `, ${profile.age}` : ''}
          </Text>
        </View>
        <View style={styles.distanceRow}>
          <Text style={styles.distanceText}>📍 {profile.distance}</Text>
        </View>
        {!!profile.bio && (
          <Text style={styles.cardBio} numberOfLines={2}>
            {profile.bio}
          </Text>
        )}
        {profile.tags.length > 0 && (
          <View style={styles.tagsRow}>
            {profile.tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </Animated.View>
  );
};

// ─── Empty State ─────────────────────────────────────────────────────────────
const EmptyState = ({ onReset }) => (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyEmoji}>🔥</Text>
    <Text style={styles.emptyTitle}>You've seen everyone!</Text>
    <Text style={styles.emptySub}>Check back later for new people nearby</Text>
    <TouchableOpacity style={styles.resetBtn} onPress={onReset} activeOpacity={0.85}>
      <Text style={styles.resetBtnText}>Start Over</Text>
    </TouchableOpacity>
  </View>
);

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function SwipeScreen({ navigation }) {
  const dispatch = useDispatch();
  const usersdata = useSelector((state) => state.users.users?.users);
  console.log("usersdata",usersdata);
  

  const [refreshing, setRefreshing] = useState(false);
  const [profiles, setProfiles] = useState([]);
  const [originalProfiles, setOriginalProfiles] = useState([]);
  const [swipeHistory, setSwipeHistory] = useState([]);
  const [lastAction, setLastAction] = useState(null);
  const actionFade = useRef(new Animated.Value(0)).current;

const [showMatchModal, setShowMatchModal] = useState(false);
const [matchedUser, setMatchedUser] = useState(null);

  // ── Load users from Redux into profiles ──────────────────────────────────
  useEffect(() => {
    dispatch(getusers());
  }, [dispatch]);


useEffect(() => {
  const initSocket = async () => {
    const token = await getToken();
    if (!token) return;

    const decoded = jwtDecode(token);
    const userId = decoded.id;

    connectSocket(userId);
  };

  initSocket();
}, []);

  useEffect(() => {
    if (usersdata && Array.isArray(usersdata)) {
      const mapped = usersdata.map(mapUserToProfile);
      setProfiles(mapped);
      setOriginalProfiles(mapped);
      setSwipeHistory([]);
    }
  }, [usersdata]);

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(getusers());
    setRefreshing(false);
  };

  // ── Toast ────────────────────────────────────────────────────────────────
  const showActionToast = (type, name) => {
    setLastAction({ type, name });
    actionFade.setValue(1);
    Animated.timing(actionFade, {
      toValue: 0,
      duration: 1200,
      delay: 600,
      useNativeDriver: true,
    }).start();
  };

  // ── Swipe handlers ───────────────────────────────────────────────────────
  const handleSwipeLeft = useCallback((profile) => {
    setSwipeHistory((h) => [...h, { profile, action: 'nope' }]);
    setProfiles((p) => p.filter((pr) => pr.id !== profile.id));
    showActionToast('NOPE', profile.name);
  }, []);

const handleSwipeRight = useCallback(async (profile) => {
  setSwipeHistory((h) => [...h, { profile, action: "like" }]);
  setProfiles((p) => p.filter((pr) => pr.id !== profile.id));
  showActionToast("LIKE", profile.name);

  try {
    const res = await dispatch(swipeRight(profile.id));
    console.log("Swipe right response:", res); // will now show or error below will catch
    
    if (res?.match) {
      setMatchedUser(profile);
      setShowMatchModal(true);
     
    }
  } catch (err) {
    console.log("❌ swipeRight error:", err); // 👈 this will tell us exactly what's failing
  }
}, []);


  const handleSuperlike = useCallback((profile) => {
    setSwipeHistory((h) => [...h, { profile, action: 'superlike' }]);
    setProfiles((p) => p.filter((pr) => pr.id !== profile.id));
    showActionToast('SUPER', profile.name);
  }, []);

const handleUndo = () => {
  setSwipeHistory((h) => {
    if (h.length === 0) return h;
    const last = h[h.length - 1];
    setProfiles((p) => [...p, last.profile]); // push to END — top card is last index
    return h.slice(0, -1);
  });
};
  // Reset uses the original mapped backend data, not static
  const handleReset = () => {
    setProfiles([...originalProfiles]);
    setSwipeHistory([]);
  };

  const triggerSwipe = (direction) => {
    if (SwipeCard.swipeOutRef) SwipeCard.swipeOutRef(direction);
  };

  const topProfile = profiles[profiles.length - 1];
  const nextProfile = profiles[profiles.length - 2];

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#f25d67']}
              tintColor="#f25d67"
              title="Release to refresh..."
              titleColor="#f25d67"
            />
          }
        >
          <StatusBar barStyle="dark-content" backgroundColor="#f8f8f8" />

          {/* ── Top Bar ── */}
          <View style={styles.topBar}>
         

            <View style={styles.logoRow}>
              <Tindericon height={60} width={40} />
              <Text style={styles.logoTextTop}>Minder</Text>
            </View>

        
          </View>

          {/* ── Card Stack ── */}
          <View style={styles.cardStack}>
            {profiles.length === 0 ? (
              <EmptyState onReset={handleReset} />
            ) : (
              <>
                {nextProfile && (
                  <SwipeCard
                    key={nextProfile.id + '_next'}
                    profile={nextProfile}
                    isTop={false}
                    onSwipeLeft={() => {}}
                    onSwipeRight={() => {}}
                    onSuperlike={() => {}}
                  />
                )}
                {topProfile && (
                  <SwipeCard
                    key={topProfile.id}
                    profile={topProfile}
                    isTop={true}
                    onSwipeLeft={handleSwipeLeft}
                    onSwipeRight={handleSwipeRight}
                    onSuperlike={handleSuperlike}
                  />
                )}
              </>
            )}
          </View>

          {/* ── Action Toast ── */}
          {lastAction && (
            <Animated.View
              style={[
                styles.actionToast,
                {
                  opacity: actionFade,
                  backgroundColor:
                    lastAction.type === 'LIKE'
                      ? TINDER_GREEN
                      : lastAction.type === 'SUPER'
                      ? TINDER_BLUE
                      : TINDER_RED,
                },
              ]}
            >
              <Text style={styles.actionToastText}>
                {lastAction.type === 'LIKE'
                  ? `❤️ You liked ${lastAction.name}`
                  : lastAction.type === 'SUPER'
                  ? `⭐ Super liked ${lastAction.name}`
                  : `👋 Passed on ${lastAction.name}`}
              </Text>
            </Animated.View>
          )}

          {/* ── Action Buttons ── */}
          {profiles.length > 0 && (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.actionBtnSmall, styles.actionBtnUndo]}
                onPress={handleUndo}
                disabled={swipeHistory.length === 0}
                activeOpacity={0.8}
              >
                <Text style={styles.actionBtnIconSmall}>↩️</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.actionBtnNope]}
                onPress={() => triggerSwipe('left')}
                activeOpacity={0.8}
              >
                <Text style={styles.actionBtnIcon}>✕</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.actionBtnSmall, styles.actionBtnSuper]}
                onPress={() => triggerSwipe('up')}
                activeOpacity={0.8}
              >
                <Text style={styles.actionBtnIconSmall}>⭐</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.actionBtnLike]}
                onPress={() => triggerSwipe('right')}
                activeOpacity={0.8}
              >
                <Text style={styles.actionBtnIcon}>♥</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.actionBtnSmall, styles.actionBtnBoost]}
                activeOpacity={0.8}
              >
                <Text style={styles.actionBtnIconSmall}>⚡</Text>
              </TouchableOpacity>
            </View>
          )}
          <MatchModel
  visible={showMatchModal}
  user={matchedUser}
  onClose={() => setShowMatchModal(false)}
  onChat={() => {
    setShowMatchModal(false);
    navigation.navigate("Chat", {
      user: matchedUser,
    });
  }}
/>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}



// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },

  // Avatar placeholder
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 80,
    fontWeight: '800',
    color: '#999',
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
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

  cardStack: {
    flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 4,
  },
  card: {
    position: 'absolute', width: CARD_WIDTH, height: CARD_HEIGHT,
    marginBottom:40,
    borderRadius: 20, overflow: 'hidden', backgroundColor: '#ddd',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18, shadowRadius: 16, elevation: 10,
  },
  cardBehind: { zIndex: 0 },
  cardImage: { width: '100%', height: '100%', position: 'absolute' },
  cardInfo: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: 20, paddingBottom: 24,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderBottomLeftRadius: 20, borderBottomRightRadius: 20, gap: 6,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardName: { fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: 0.3 },
  distanceRow: { flexDirection: 'row', alignItems: 'center' },
  distanceText: { fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },
  cardBio: { fontSize: 14, color: 'rgba(255,255,255,0.9)', lineHeight: 20, fontWeight: '400' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)',
  },
  tagText: { color: '#fff', fontSize: 11, fontWeight: '600' },

  verifiedBadge: {
    position: 'absolute', top: 16, right: 16,
    backgroundColor: 'rgba(61,174,255,0.9)',
    borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4,
  },
  verifiedText: { color: '#fff', fontSize: 11, fontWeight: '700' },

  actionLabel: {
    position: 'absolute', top: 50, borderWidth: 3,
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, zIndex: 999,
  },
  actionLabelLike: { left: 20, borderColor: TINDER_GREEN, transform: [{ rotate: '-20deg' }] },
  actionLabelNope: { right: 20, borderColor: TINDER_RED, transform: [{ rotate: '20deg' }] },
  actionLabelSuperlike: {
    alignSelf: 'center', left: CARD_WIDTH / 2 - 50, top: 40, borderColor: TINDER_BLUE,
  },
  actionLabelText: { fontSize: 28, fontWeight: '900', letterSpacing: 2 },

  actionButtons: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 16 : 20,
    paddingTop: 12, gap: 14, marginBottom: 40,
  },
  actionBtn: {
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12, shadowRadius: 8, elevation: 5,
  },
  actionBtnSmall: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff' },
  actionBtnNope: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff',
    borderWidth: 2, borderColor: TINDER_RED,
  },
  actionBtnLike: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff',
    borderWidth: 2, borderColor: TINDER_GREEN,
  },
  actionBtnSuper: { borderWidth: 1.5, borderColor: TINDER_BLUE },
  actionBtnUndo: { borderWidth: 1.5, borderColor: TINDER_YELLOW },
  actionBtnBoost: { borderWidth: 1.5, borderColor: '#C13BED' },
  actionBtnIcon: { fontSize: 26, fontWeight: '700' },
  actionBtnIconSmall: { fontSize: 18 },

  actionToast: {
    position: 'absolute', bottom: 140, alignSelf: 'center',
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 8, elevation: 8,
  },
  actionToastText: { color: '#fff', fontWeight: '700', fontSize: 14, },

  emptyContainer: { alignItems: 'center', gap: 14, paddingHorizontal: 40 },
  emptyEmoji: { fontSize: 64 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: '#1a1a1a', textAlign: 'center' },
  emptySub: { fontSize: 14, color: '#aaa', textAlign: 'center', lineHeight: 20 },
  resetBtn: {
    marginTop: 8, backgroundColor: TINDER_RED,
    paddingHorizontal: 32, paddingVertical: 14, borderRadius: 30,
    shadowColor: TINDER_RED, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 10, elevation: 6,
  },
  resetBtnText: { color: '#fff', fontWeight: '800', fontSize: 15, letterSpacing: 0.5 },
});
