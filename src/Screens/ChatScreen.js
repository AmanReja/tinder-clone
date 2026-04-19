import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Dimensions,
  ScrollView,
  RefreshControl,Platform
} from "react-native";
import Tindericon from "../assets/icons/tinder.svg"
import Ionicons from "react-native-vector-icons/Ionicons";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { getMyMatches,getMessages,sendMessage } from "../Redux/action";
  import { getSocket } from "../helpers/socket";


const { width } = Dimensions.get("window");

const TINDER_RED = "#f25d67";
const TINDER_GREEN = "#4CCC93";

// ── Match Bubble ──────────────────────────────────────────────────────────────
const MatchBubble = ({ item, onPress }) => (
  <TouchableOpacity style={styles.matchBubble} activeOpacity={0.85} onPress={() => onPress(item)}>
    <View style={styles.matchAvatarWrapper}>
      <Image source={{ uri: item.profile_image || item.image }} style={styles.matchAvatar} />
      {item.is_new_match && <View style={styles.matchNewDot} />}
    </View>
    <Text style={styles.matchName} numberOfLines={1}>{item.name}</Text>
  </TouchableOpacity>
);

// ── Chat Row ──────────────────────────────────────────────────────────────────
const ChatRow = ({ item, onPress }) => (
  <TouchableOpacity style={styles.chatRow} activeOpacity={0.75} onPress={() => onPress(item)}>
    <View style={styles.avatarWrapper}>
      <Image source={{ uri: item.profile_image || item.image }} style={styles.avatar} />
      {item.isonline && <View style={styles.onlineDot} />}
    </View>
    <View style={styles.chatMeta}>
      <View style={styles.chatTopRow}>
        <Text style={styles.chatName}>{item.name}</Text>
        <Text style={[styles.chatTime, item.unread > 0 && styles.chatTimeUnread]}>
          {item.matched_at ? new Date(item.matched_at).toLocaleDateString() : ""}
        </Text>
      </View>
      <View style={styles.chatBottomRow}>
        <Text
          style={[styles.chatMessage, item.unread_count > 0 && styles.chatMessageUnread]}
          numberOfLines={1}
        >
          {item.last_message || "Say hi! 👋"}
        </Text>
        {item.unread_count > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{item.unread_count}</Text>
          </View>
        )}
      </View>
    </View>
  </TouchableOpacity>
);

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function ChatScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [onlineusers, setOnlineusers] = useState([]);
  console.log("onlineusers",onlineusers);
  





useEffect(() => {
  const socket = getSocket();
  
  console.log("📱 Platform:", Platform.OS);
  console.log("🔍 Socket:", socket);
  console.log("🔍 Socket connected:", socket?.connected);
  console.log("🔍 Socket id:", socket?.id);

  if (!socket) return;
 socket.emit("getMyOnlineMatches");
  socket.on("getonline", (data) => {
    console.log("🔥 getonline received on", Platform.OS, ":", data);
    setOnlineusers(data);
  });

  socket.on("userOnline", (userId) => {
    console.log("🟢 userOnline received:", userId);
    setOnlineusers((prev) => [...new Set([...prev, String(userId)])]);
  });

  socket.on("userOffline", (userId) => {
    console.log("🔴 userOffline received:", userId);
    setOnlineusers((prev) => prev.filter((id) => id !== String(userId)));
  });

  return () => {
    socket.off("getonline");
    socket.off("userOnline");
    socket.off("userOffline");
  };
}, []);

  const dispatch = useDispatch();
  const matchdata = useSelector((state) => state.matches.matches?.matches);
  console.log(matchdata);
const enrichedMatches = (matchdata || []).map((item) => ({
  ...item,
  isonline: onlineusers.includes(String(item.user_id
)), // 🔥 correct
}));
  

  useEffect(() => {
    dispatch(getMyMatches(setLoading));
  }, [dispatch]);

  // Add below your loading state
const [refreshing, setRefreshing] = useState(false);

const onRefresh = () => {
  dispatch(getMyMatches(setRefreshing));
};

  const filteredChats = (enrichedMatches || []).filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase())
  );

  const openChat = (user) => {
    navigation.navigate("ChatBubble", { user });
  };


  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />

        {/* ── Top Bar ── */}
        <View style={styles.topBar}>
          <View style={styles.logoRow}>
           <Tindericon height={60} width={40} />
            <Text style={styles.logoText}>Minder</Text>
          </View>
          <TouchableOpacity style={styles.topBarBtn}>
            <Text style={styles.topBarIcon}><Ionicons
                          name="notifications"
                          size={26}
                          color={"#c5f25d"}
                        /></Text>
          </TouchableOpacity>
        </View>

        {/* ── Search ── */}
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}><Ionicons
                          name="search"
                          size={26}
                          color={"#070902"}
                        /></Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search matches..."
            placeholderTextColor="#bbb"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Text style={styles.clearBtn}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={filteredChats}
          keyExtractor={(item) => item.id?.toString() || item.match_id?.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={           // ✅ add this
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      colors={[TINDER_RED]}
      tintColor={TINDER_RED}
      title="Pull to refresh..."
      titleColor={TINDER_RED}
    />}
          ListHeaderComponent={
            <>
              {/* ── New Matches ── */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>New Matches</Text>
                <Text style={styles.sectionCount}>{enrichedMatches?.length || 0}</Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.matchesRow}
              >
                {(enrichedMatches || []).map((m) => (
                  <MatchBubble key={m.id?.toString()} item={m} onPress={openChat} />
                ))}
              </ScrollView>

              {/* ── Messages header ── */}
              <View style={[styles.sectionHeader, { marginTop: 20 }]}>
                <Text style={styles.sectionTitle}>Messages</Text>
                <View style={styles.filterBtn}>
                  <Text style={styles.filterBtnText}>Unread</Text>
                </View>
              </View>
            </>
          }
          renderItem={({ item }) => <ChatRow item={item} onPress={openChat} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>💬</Text>
              <Text style={styles.emptyTitle}>No chats found</Text>
              <Text style={styles.emptySub}>Try a different name</Text>
            </View>
          }
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// ── Styles (unchanged) ────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  logoFlame: { fontSize: 22 },
  logoText: {
    fontSize: 22,
    fontWeight: "800",
    color: TINDER_RED,
    fontStyle: "italic",
    letterSpacing: 0.5,
  },
  topBarBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    alignItems: "center",
    justifyContent: "center",
  },
  topBarIcon: { fontSize: 18 },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#f5f5f5",
    borderRadius: 14,
    gap: 8,
  },
  searchIcon: { fontSize: 15 },
  searchInput: { flex: 1, fontSize: 14, color: "#1a1a1a", paddingVertical: 0 },
  clearBtn: { fontSize: 13, color: "#bbb", fontWeight: "700" },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: "#1a1a1a", letterSpacing: 0.2 },
  sectionCount: { fontSize: 13, fontWeight: "700", color: TINDER_RED },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: TINDER_RED,
  },
  filterBtnText: { fontSize: 12, color: TINDER_RED, fontWeight: "700" },

  matchesRow: { paddingLeft: 16, paddingRight: 8, gap: 14 },
  matchBubble: { alignItems: "center", width: 66 },
  matchAvatarWrapper: { position: "relative", marginBottom: 6 },
  matchAvatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2.5,
    borderColor: TINDER_RED,
  },
  matchNewDot: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: TINDER_GREEN,
    borderWidth: 2,
    borderColor: "#fff",
  },
  matchName: { fontSize: 12, fontWeight: "600", color: "#1a1a1a", textAlign: "center" },

  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  avatarWrapper: { position: "relative", marginRight: 12 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: "#eee" },
  onlineDot: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: TINDER_GREEN,
    borderWidth: 2,
    borderColor: "#fff",
  },
  chatMeta: { flex: 1 },
  chatTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  chatName: { fontSize: 15, fontWeight: "700", color: "#1a1a1a" },
  chatTime: { fontSize: 12, color: "#bbb", fontWeight: "500" },
  chatTimeUnread: { color: TINDER_RED, fontWeight: "700" },
  chatBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  chatMessage: { fontSize: 13, color: "#aaa", flex: 1, fontWeight: "400" },
  chatMessageUnread: { color: "#444", fontWeight: "600" },
  unreadBadge: {
    backgroundColor: TINDER_RED,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
    marginLeft: 8,
  },
  unreadText: { color: "#fff", fontSize: 11, fontWeight: "800" },
  separator: { height: 1, backgroundColor: "#f2f2f2", marginLeft: 84 },

  emptyBox: { alignItems: "center", marginTop: 60, gap: 10 },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: "#1a1a1a" },
  emptySub: { fontSize: 13, color: "#bbb" },
});