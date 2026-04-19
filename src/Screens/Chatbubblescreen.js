import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
} from "react-native";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { getMessages, getMyProfile, sendMessage } from "../Redux/action";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { getSocket } from "../helpers/socket";

const { width } = Dimensions.get("window");
const TINDER_RED = "#f25d67";
const TINDER_GREEN = "#4CCC93";

// ── Helpers ───────────────────────────────────────────────────────────────────
function getTime() {
  const d = new Date();
  let h = d.getHours(), m = d.getMinutes(), ap = "AM";
  if (h >= 12) { ap = "PM"; if (h > 12) h -= 12; }
  if (h === 0) h = 12;
  return `${h}:${m < 10 ? "0" + m : m} ${ap}`;
}

// ── Typing Indicator ──────────────────────────────────────────────────────────
const TypingIndicator = ({ avatar }) => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = (dot, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: -5, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(600),
        ])
      );
    const a1 = anim(dot1, 0);
    const a2 = anim(dot2, 200);
    const a3 = anim(dot3, 400);
    a1.start(); a2.start(); a3.start();
    return () => { a1.stop(); a2.stop(); a3.stop(); };
  }, []);

  return (
    <View style={styles.msgRow}>
      {avatar ? (
        <Image source={{ uri: avatar }} style={styles.msgAvatar} />
      ) : (
        <View style={[styles.msgAvatar, { backgroundColor: "#eee" }]} />
      )}
      <View style={styles.typingBubble}>
        {[dot1, dot2, dot3].map((dot, i) => (
          <Animated.View
            key={i}
            style={[styles.typingDot, { transform: [{ translateY: dot }] }]}
          />
        ))}
      </View>
    </View>
  );
};

// ── Message Bubble ────────────────────────────────────────────────────────────
const MessageBubble = ({ item, avatar, showAvatar }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(item.mine ? 20 : -20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.msgRow,
        item.mine && styles.msgRowMine,
        { opacity: fadeAnim, transform: [{ translateX: slideAnim }] },
      ]}
    >
       {avatar ? (
        <Image
          source={{ uri: avatar }}
          style={[styles.msgAvatar, !showAvatar && styles.msgAvatarHidden]}
        />
      ) : (
        <View
          style={[
            styles.msgAvatar,
            { backgroundColor: "#eee" },
            !showAvatar && styles.msgAvatarHidden,
          ]}
        />
      )}

      <View style={[styles.msgGroup, item.mine && styles.msgGroupMine]}>
        <View style={[styles.bubble, item.mine ? styles.bubbleMine : styles.bubbleTheirs]}>
          <Text style={[styles.bubbleText, item.mine && styles.bubbleTextMine]}>
            {item.text}
          </Text>
          {item.reaction && (
            <View style={styles.reactionBadge}>
              <Text style={styles.reactionText}>{item.reaction}</Text>
            </View>
          )}
        </View>
        <View style={[styles.metaRow, item.mine && styles.metaRowMine]}>
          <Text style={styles.msgTime}>{item.time}</Text>
          {item.mine && item.status === "read" && (
            <Text style={styles.readStatus}> · Seen</Text>
          )}
        </View>
      </View>
    </Animated.View>
  );
};

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function ChatBubbleScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = route.params;

  const dispatch = useDispatch();
  const { me } = useSelector((state) => state.users);
  const messagesdata = useSelector((state) => state.messages.messages);

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isOnline, setIsOnline] = useState(user?.isonline || false); // ✅ real-time online state
  const flatListRef = useRef(null);
  const inputRef = useRef(null);

  const avatar = user?.profile_image ?? null;
  const myAvatar = me?.profile_image;
  console.log("myAvatar",myAvatar);
  
  const matchUserId = String(user?.user_id || user?.id || "");

  // ── Fetch profile once on mount ───────────────────────────────────────────
  useEffect(() => {
    dispatch(getMyProfile()); // ✅ fixed: dependency array added
  }, [dispatch]);

  // ── Fetch messages on mount ───────────────────────────────────────────────
  useEffect(() => {
    if (user?.match_id) {
      dispatch(getMessages(user.match_id));
    }
  }, [dispatch, user?.match_id]);

  // ── Socket: real-time messages + typing + online status ──────────────────
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    // ✅ Listen for incoming messages
    const handleNewMessage = (data) => {
      console.log("📨 New message received:", data);
      // Only add if it's from this match conversation
      if (String(data.sender_id) === matchUserId || String(data.match_id) === String(user?.match_id)) {
        const newMsg = {
          id: String(data.id || Date.now()),
          text: data.content ?? data.text ?? data.message ?? "",
          mine: false,
          time: data.created_at
            ? new Date(data.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : getTime(),
          status: "sent",
          reaction: data.reaction ?? null,
        };
        setMessages((prev) => [...prev, newMsg]);
        scrollToBottom();
      }
    };

    // ✅ Listen for typing indicator
    const handleTyping = (data) => {
      if (String(data.sender_id) === matchUserId) {
        setIsTyping(true);
        // auto-hide after 3s if no more typing events
        setTimeout(() => setIsTyping(false), 3000);
      }
    };

    const handleStopTyping = (data) => {
      if (String(data.sender_id) === matchUserId) {
        setIsTyping(false);
      }
    };

    // ✅ Real-time online/offline for THIS user
    const handleUserOnline = (userId) => {
      if (String(userId) === matchUserId) {
        console.log("🟢 Match came online:", userId);
        setIsOnline(true);
      }
    };

    const handleUserOffline = (userId) => {
      if (String(userId) === matchUserId) {
        console.log("🔴 Match went offline:", userId);
        setIsOnline(false);
      }
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("typing", handleTyping);
    socket.on("stopTyping", handleStopTyping);
    socket.on("userOnline", handleUserOnline);
    socket.on("userOffline", handleUserOffline);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("typing", handleTyping);
      socket.off("stopTyping", handleStopTyping);
      socket.off("userOnline", handleUserOnline);
      socket.off("userOffline", handleUserOffline);
    };
  }, [matchUserId, user?.match_id]);

  // ── Map Redux messages → local state ─────────────────────────────────────
  useEffect(() => {
    if (Array.isArray(messagesdata) && messagesdata.length > 0) {
      const mapped = messagesdata.map((msg) => ({
        id: String(msg.id),
        text: msg.content ?? msg.text ?? msg.message ?? "",
        mine: msg.sender_id === me?.id,
        time: msg.created_at
          ? new Date(msg.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          : getTime(),
        status: msg.is_read ? "read" : "sent",
        reaction: msg.reaction ?? null,
      }));
      setMessages(mapped);
    } else if (Array.isArray(messagesdata) && messagesdata.length === 0) {
      setMessages([]);
    }
  }, [messagesdata, me?.id]);

  const scrollToBottom = () => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  };

  // ── Typing emit ───────────────────────────────────────────────────────────
  const typingTimeout = useRef(null);
  const handleInputChange = (text) => {
    setInputText(text);
    const socket = getSocket();
    if (!socket) return;

    socket.emit("typing", { match_id: user?.match_id, receiver_id: matchUserId });

    // emit stopTyping after 2s of no input
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("stopTyping", { match_id: user?.match_id, receiver_id: matchUserId });
    }, 2000);
  };

  // ── Send message ──────────────────────────────────────────────────────────
  const handleSend = async () => {
    const text = inputText.trim();
    if (!text) return;

    const newMsg = {
      id: Date.now().toString(),
      text,
      mine: true,
      time: getTime(),
      status: "sent",
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
    scrollToBottom();

    // stop typing indicator
    const socket = getSocket();
    if (socket) socket.emit("stopTyping", { match_id: user?.match_id, receiver_id: matchUserId });

    try {
      await dispatch(sendMessage(user.match_id, text));
      setMessages((prev) =>
        prev.map((m) => (m.id === newMsg.id ? { ...m, status: "read" } : m))
      );
    } catch (err) {
      console.error("Send message failed:", err);
    }
  };

  const renderItem = ({ item, index }) => {
    const nextMsg = messages[index + 1];
    const showAvatar = !nextMsg || nextMsg.mine !== item.mine;
    return <MessageBubble item={item}  avatar={item.mine ? myAvatar : avatar} showAvatar={showAvatar} />;
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />

        {/* ── Header ── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.headerProfile} activeOpacity={0.8}>
            <View style={styles.headerAvatarWrap}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={styles.headerAvatar} />
              ) : (
                <View
                  style={[
                    styles.headerAvatar,
                    { backgroundColor: "#eee", alignItems: "center", justifyContent: "center" },
                  ]}
                >
                  <Text style={{ fontSize: 18, color: "#999" }}>
                    {user?.name?.charAt(0)?.toUpperCase() ?? "?"}
                  </Text>
                </View>
              )}
              {isOnline && <View style={styles.headerOnlineDot} />}
            </View>
            <View>
              <Text style={styles.headerName}>{user?.name ?? ""}</Text>
              <Text style={[styles.headerStatus, !isOnline && styles.headerStatusOffline]}>
                {isOnline ? "Active now" : "Offline"}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconBtn}>
              <Text style={styles.iconText}>📞</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Text style={styles.iconText}>⋮</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Match Banner ── */}
        <View style={styles.matchBanner}>
          <Text style={styles.matchBannerEmoji}>❤️</Text>
          <Text style={styles.matchBannerText}>
            You and {user?.name ?? "this person"} matched! Say something nice 👋
          </Text>
        </View>

        {/* ── Messages + Input ── */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
        >
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={scrollToBottom}
            ListEmptyComponent={
              <Text style={styles.emptyText}>No messages yet. Say hi! 👋</Text>
            }
            ListFooterComponent={isTyping ? <TypingIndicator avatar={avatar} /> : null}
          />

          {/* ── Input Bar ── */}
          <View style={styles.inputBar}>
            <TouchableOpacity style={styles.mediaBtn}>
              <Text style={styles.mediaBtnText}>📷</Text>
            </TouchableOpacity>

            <View style={styles.inputWrap}>
              <TouchableOpacity style={styles.emojiBtn}>
                <Text style={styles.emojiBtnText}>😊</Text>
              </TouchableOpacity>
              <TextInput
                ref={inputRef}
                style={styles.textInput}
                placeholder="Type a message..."
                placeholderTextColor="#bbb"
                value={inputText}
                onChangeText={handleInputChange} // ✅ now emits typing event
                multiline
                maxLength={500}
                onSubmitEditing={handleSend}
              />
            </View>

            <TouchableOpacity
              style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
              onPress={handleSend}
              disabled={!inputText.trim()}
              activeOpacity={0.8}
            >
              <Text style={styles.sendIcon}>➤</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  header: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 12, paddingVertical: 10,
    borderBottomWidth: 0.5, borderBottomColor: "#eee",
    backgroundColor: "#fff", gap: 8,
  },
  iconBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "#f5f5f5", alignItems: "center", justifyContent: "center",
  },
  backArrow: { fontSize: 18, color: "#333" },
  iconText: { fontSize: 18 },
  headerProfile: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  headerAvatarWrap: { position: "relative" },
  headerAvatar: {
    width: 42, height: 42, borderRadius: 21,
    borderWidth: 2, borderColor: TINDER_RED,
  },
  headerOnlineDot: {
    position: "absolute", bottom: 1, right: 1,
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: TINDER_GREEN, borderWidth: 2, borderColor: "#fff",
  },
  headerName: { fontSize: 15, fontWeight: "700", color: "#1a1a1a", letterSpacing: 0.1 },
  headerStatus: { fontSize: 12, color: TINDER_GREEN, fontWeight: "500" },
  headerStatusOffline: { color: "#bbb" }, // ✅ offline styling

  headerActions: { flexDirection: "row", gap: 6 },

  matchBanner: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    paddingVertical: 10, paddingHorizontal: 16,
    backgroundColor: "#fff5f5",
    borderBottomWidth: 0.5, borderBottomColor: "#ffd6d8", gap: 6,
  },
  matchBannerEmoji: { fontSize: 14 },
  matchBannerText: {
    fontSize: 12.5, color: TINDER_RED, fontWeight: "600",
    textAlign: "center", flex: 1,
  },

  messagesList: {
    paddingHorizontal: 14, paddingVertical: 16,
    gap: 6, paddingBottom: 10,
  },
  emptyText: {
    textAlign: "center", color: "#bbb",
    fontSize: 14, marginTop: 40,
  },

  msgRow: {
    flexDirection: "row", alignItems: "flex-end",
    marginBottom: 4, gap: 8,
  },
  msgRowMine: { flexDirection: "row-reverse" },
  msgAvatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: "#eee" },
  msgAvatarHidden: { opacity: 0 },
  msgGroup: { maxWidth: "72%", alignItems: "flex-start" },
  msgGroupMine: { alignItems: "flex-end" },

  bubble: { paddingVertical: 9, paddingHorizontal: 13, borderRadius: 18, position: "relative" },
  bubbleTheirs: { backgroundColor: "#f2f2f2", borderBottomLeftRadius: 4 },
  bubbleMine: { backgroundColor: TINDER_RED, borderBottomRightRadius: 4 },
  bubbleText: { fontSize: 14, color: "#1a1a1a", lineHeight: 20 },
  bubbleTextMine: { color: "#fff" },

  reactionBadge: {
    position: "absolute", bottom: -10, right: 6,
    backgroundColor: "#fff", borderRadius: 10,
    paddingHorizontal: 4, paddingVertical: 1,
    shadowColor: "#000", shadowOpacity: 0.1,
    shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 2,
  },
  reactionText: { fontSize: 13 },

  metaRow: {
    flexDirection: "row", alignItems: "center",
    marginTop: 3, paddingHorizontal: 2,
  },
  metaRowMine: { flexDirection: "row-reverse" },
  msgTime: { fontSize: 10.5, color: "#bbb", fontWeight: "400" },
  readStatus: { fontSize: 10.5, color: TINDER_RED, fontWeight: "600" },

  typingBubble: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#f2f2f2", borderRadius: 18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14, paddingVertical: 12, gap: 5, marginBottom: 4,
  },
  typingDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: "#bbb" },

  inputBar: {
    flexDirection: "row", alignItems: "flex-end",
    paddingHorizontal: 12, paddingVertical: 10,
    borderTopWidth: 0.5, borderTopColor: "#eee",
    backgroundColor: "#fff", gap: 8,
  },
  mediaBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: "#f5f5f5", alignItems: "center", justifyContent: "center",
  },
  mediaBtnText: { fontSize: 18 },
  inputWrap: {
    flex: 1, flexDirection: "row", alignItems: "flex-end",
    backgroundColor: "#f5f5f5", borderRadius: 22,
    paddingHorizontal: 12, paddingVertical: 8, gap: 6,
    borderWidth: 0.5, borderColor: "#eee",
  },
  emojiBtn: { paddingBottom: 1 },
  emojiBtnText: { fontSize: 18 },
  textInput: {
    flex: 1, fontSize: 14, color: "#1a1a1a",
    maxHeight: 100, paddingVertical: 0, lineHeight: 20,
  },
  sendBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: TINDER_RED, alignItems: "center", justifyContent: "center",
  },
  sendBtnDisabled: { backgroundColor: "#f9b4b8" },
  sendIcon: { fontSize: 16, color: "#fff", marginLeft: 2 },
});