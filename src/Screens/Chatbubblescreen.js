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

const { width } = Dimensions.get("window");

const TINDER_RED = "#f25d67";
const TINDER_GREEN = "#4CCC93";

// ── Sample user passed via navigation (replace with route.params in real app) ──
const CHAT_USER = {
  id: "m1",
  name: "Riya",
  image: "https://i.pravatar.cc/150?img=1",
  online: true,
};

// ── Initial messages ──────────────────────────────────────────────────────────
const INITIAL_MESSAGES = [
  {
    id: "1",
    text: "Hey! I saw you like hiking too 😊",
    mine: false,
    time: "10:04 AM",
    status: null,
  },
  {
    id: "2",
    text: "Yes! I was just at Sandakphu last month 🏔",
    mine: true,
    time: "10:06 AM",
    status: "read",
  },
  {
    id: "3",
    text: "No way, I went there in March! The views were unreal 📸",
    mine: false,
    time: "10:07 AM",
    status: null,
  },
  {
    id: "4",
    text: "We literally could have run into each other 😂",
    mine: true,
    time: "10:09 AM",
    status: "read",
  },
  {
    id: "5",
    text: "Maybe the universe is giving us a second chance ✨",
    mine: false,
    time: "10:11 AM",
    reaction: "❤️",
    status: null,
  },
];

const AUTO_REPLIES = [
  "Haha that's so funny 😂",
  "Tell me more about yourself!",
  "You seem really interesting 😊",
  "We should plan a trip together!",
  "Okay this is actually so cool ✨",
  "I was just thinking the same thing 😄",
];

// ── Helpers ───────────────────────────────────────────────────────────────────
function getTime() {
  const d = new Date();
  let h = d.getHours(),
    m = d.getMinutes(),
    ap = "AM";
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
      <Image source={{ uri: avatar }} style={styles.msgAvatar} />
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
      {/* Avatar — only for their messages, show on last in a group */}
      {!item.mine && (
        <Image
          source={{ uri: avatar }}
          style={[styles.msgAvatar, !showAvatar && styles.msgAvatarHidden]}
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
// In your app, accept navigation + route props:
// export default function ChatBubbleScreen({ navigation, route }) {
//   const user = route.params?.user ?? CHAT_USER;
export default function ChatBubbleScreen() {
  const user = CHAT_USER;

  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [replyIdx, setReplyIdx] = useState(0);
  const flatListRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleSend = () => {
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

    // Simulate reply
    setTimeout(() => {
      setIsTyping(true);
      scrollToBottom();
    }, 600);

    setTimeout(() => {
      setIsTyping(false);
      const reply = {
        id: (Date.now() + 1).toString(),
        text: AUTO_REPLIES[replyIdx % AUTO_REPLIES.length],
        mine: false,
        time: getTime(),
        status: null,
      };
      setMessages((prev) => {
        // Mark last mine msg as read
        return [...prev.map((m) =>
          m.mine && m.status === "sent" ? { ...m, status: "read" } : m
        ), reply];
      });
      setReplyIdx((i) => i + 1);
      scrollToBottom();
    }, 2400);
  };

  const renderItem = ({ item, index }) => {
    const nextMsg = messages[index + 1];
    const showAvatar = !nextMsg || nextMsg.mine !== item.mine;
    return (
      <MessageBubble
        item={item}
        avatar={user.image}
        showAvatar={showAvatar}
      />
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />

        {/* ── Header ── */}
        <View style={styles.header}>
          {/* Back */}
          <TouchableOpacity style={styles.iconBtn}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>

          {/* Avatar + info */}
          <TouchableOpacity style={styles.headerProfile} activeOpacity={0.8}>
            <View style={styles.headerAvatarWrap}>
              <Image source={{ uri: user.image }} style={styles.headerAvatar} />
              {user.online && <View style={styles.headerOnlineDot} />}
            </View>
            <View>
              <Text style={styles.headerName}>{user.name}</Text>
              <Text style={styles.headerStatus}>
                {user.online ? "Active now" : "Offline"}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Actions */}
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
            You and {user.name} matched! Say something nice 👋
          </Text>
        </View>

        {/* ── Messages ── */}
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
            ListFooterComponent={
              isTyping ? <TypingIndicator avatar={user.image} /> : null
            }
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
                onChangeText={setInputText}
                multiline
                maxLength={500}
                onSubmitEditing={handleSend}
              />
            </View>

            <TouchableOpacity
              style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
              onPress={handleSend}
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

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
    backgroundColor: "#fff",
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f5f5f5",
    alignItems: "center",
    justifyContent: "center",
  },
  backArrow: { fontSize: 18, color: "#333" },
  iconText: { fontSize: 18 },
  headerProfile: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerAvatarWrap: { position: "relative" },
  headerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: TINDER_RED,
  },
  headerOnlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: TINDER_GREEN,
    borderWidth: 2,
    borderColor: "#fff",
  },
  headerName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1a1a1a",
    letterSpacing: 0.1,
  },
  headerStatus: { fontSize: 12, color: TINDER_GREEN, fontWeight: "500" },
  headerActions: { flexDirection: "row", gap: 6 },

  // Match banner
  matchBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: "#fff5f5",
    borderBottomWidth: 0.5,
    borderBottomColor: "#ffd6d8",
    gap: 6,
  },
  matchBannerEmoji: { fontSize: 14 },
  matchBannerText: {
    fontSize: 12.5,
    color: TINDER_RED,
    fontWeight: "600",
    textAlign: "center",
    flex: 1,
  },

  // Messages list
  messagesList: {
    paddingHorizontal: 14,
    paddingVertical: 16,
    gap: 6,
    paddingBottom: 10,
  },

  // Message row
  msgRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 4,
    gap: 8,
  },
  msgRowMine: { flexDirection: "row-reverse" },
  msgAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#eee",
  },
  msgAvatarHidden: { opacity: 0 },
  msgGroup: { maxWidth: "72%", alignItems: "flex-start" },
  msgGroupMine: { alignItems: "flex-end" },

  // Bubble
  bubble: {
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 18,
    position: "relative",
  },
  bubbleTheirs: {
    backgroundColor: "#f2f2f2",
    borderBottomLeftRadius: 4,
  },
  bubbleMine: {
    backgroundColor: TINDER_RED,
    borderBottomRightRadius: 4,
  },
  bubbleText: {
    fontSize: 14,
    color: "#1a1a1a",
    lineHeight: 20,
  },
  bubbleTextMine: { color: "#fff" },

  // Reaction
  reactionBadge: {
    position: "absolute",
    bottom: -10,
    right: 6,
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 1,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  reactionText: { fontSize: 13 },

  // Meta
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 3,
    paddingHorizontal: 2,
  },
  metaRowMine: { flexDirection: "row-reverse" },
  msgTime: { fontSize: 10.5, color: "#bbb", fontWeight: "400" },
  readStatus: { fontSize: 10.5, color: TINDER_RED, fontWeight: "600" },

  // Typing indicator
  typingBubble: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 5,
    marginBottom: 4,
  },
  typingDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#bbb",
  },

  // Input bar
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 0.5,
    borderTopColor: "#eee",
    backgroundColor: "#fff",
    gap: 8,
  },
  mediaBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f5f5f5",
    alignItems: "center",
    justifyContent: "center",
  },
  mediaBtnText: { fontSize: 18 },
  inputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#f5f5f5",
    borderRadius: 22,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
    borderWidth: 0.5,
    borderColor: "#eee",
  },
  emojiBtn: { paddingBottom: 1 },
  emojiBtnText: { fontSize: 18 },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: "#1a1a1a",
    maxHeight: 100,
    paddingVertical: 0,
    lineHeight: 20,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: TINDER_RED,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: { backgroundColor: "#f9b4b8" },
  sendIcon: { fontSize: 16, color: "#fff", marginLeft: 2 },
});