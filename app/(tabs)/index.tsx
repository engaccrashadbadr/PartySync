import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  I18nManager,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { VideoView, useVideoPlayer } from "expo-video";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const VIDEO_SOURCE = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

type Device = { name: string; role: string; latency: string; quality: "ممتاز" | "جيد" };

const devices: Device[] = [
  { name: "هاتفك", role: "المضيف", latency: "—", quality: "ممتاز" },
  { name: "Galaxy S24", role: "مشاهد", latency: "18ms", quality: "ممتاز" },
  { name: "iPhone 14", role: "مشاهد", latency: "32ms", quality: "جيد" },
];

export default function HomeScreen() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRoomOpen, setIsRoomOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"room" | "devices">("room");
  const player = useVideoPlayer(VIDEO_SOURCE, (instance) => {
    instance.loop = true;
  });
  const syncLabel = useMemo(() => (isRoomOpen ? "متزامن · 18ms" : "جاهز للاتصال"), [isRoomOpen]);

  const togglePlayback = () => {
    if (isPlaying) player.pause();
    else player.play();
    setIsPlaying((value) => !value);
  };

  return (
    <ScreenContainer containerClassName="bg-background" className="px-5" edges={["top", "left", "right"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>مشاهدة جماعية بلا تأخير</Text>
            <Text style={styles.title}>PartySync</Text>
          </View>
          <View style={styles.avatar}><Text style={styles.avatarText}>PS</Text></View>
        </View>

        <View style={styles.connectionRow}>
          <View style={styles.liveDot} />
          <Text style={styles.connectionText}>{syncLabel}</Text>
          <View style={styles.connectionSpacer} />
          <IconSymbol name="wifi" size={16} color="#35D399" />
          <Text style={styles.networkText}>Wi‑Fi محلي</Text>
        </View>

        <View style={styles.videoCard}>
          <VideoView style={styles.video} player={player} contentFit="cover" allowsFullscreen allowsPictureInPicture />
          <View style={styles.videoShade} />
          {player.status === "loading" && <ActivityIndicator color="#FFFFFF" size="small" style={styles.loader} />}
          <View style={styles.videoTopRow}>
            <View style={styles.livePill}><View style={styles.livePillDot} /><Text style={styles.livePillText}>غرفة مباشرة</Text></View>
            <View style={styles.smallIcon}><IconSymbol name="fullscreen" size={18} color="#FFFFFF" /></View>
          </View>
          <View style={styles.videoBottom}>
            <Text style={styles.videoTitle}>Big Buck Bunny</Text>
            <Text style={styles.videoMeta}>00:00 / 09:56</Text>
            <View style={styles.progressTrack}><View style={styles.progressFill} /></View>
            <View style={styles.playerControls}>
              <Pressable style={styles.controlButton} onPress={togglePlayback}><IconSymbol name={isPlaying ? "pause" : "play-arrow"} size={24} color="#080B14" /></Pressable>
              <View style={styles.controlSide}><IconSymbol name="replay-10" size={22} color="#FFFFFF" /><Text style={styles.controlLabel}>10</Text></View>
              <View style={styles.controlSpacer} />
              <Text style={styles.syncBadge}>±18ms</Text>
            </View>
          </View>
        </View>

        <View style={styles.roomCard}>
          <View style={styles.roomHeader}>
            <View><Text style={styles.roomLabel}>الغرفة الحالية</Text><Text style={styles.roomName}>{isRoomOpen ? "ليلة الأفلام" : "لم تنضم إلى غرفة"}</Text></View>
            <View style={styles.roomCode}><Text style={styles.roomCodeLabel}>الرمز</Text><Text style={styles.roomCodeValue}>{isRoomOpen ? "7K4P9Q" : "—"}</Text></View>
          </View>
          <View style={styles.roomActions}>
            <Pressable style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} onPress={() => setIsRoomOpen(true)}><IconSymbol name="add-to-queue" size={19} color="#FFFFFF" /><Text style={styles.primaryText}>إنشاء غرفة</Text></Pressable>
            <Pressable style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]} onPress={() => setIsRoomOpen(true)}><IconSymbol name="login" size={19} color="#C6C1FF" /><Text style={styles.secondaryText}>انضمام</Text></Pressable>
          </View>
        </View>

        <View style={styles.tabRow}>
          <Pressable style={[styles.tab, activeTab === "room" && styles.activeTab]} onPress={() => setActiveTab("room")}><Text style={[styles.tabText, activeTab === "room" && styles.activeTabText]}>نظرة عامة</Text></Pressable>
          <Pressable style={[styles.tab, activeTab === "devices" && styles.activeTab]} onPress={() => setActiveTab("devices")}><Text style={[styles.tabText, activeTab === "devices" && styles.activeTabText]}>الأجهزة ({devices.length})</Text></Pressable>
        </View>

        {activeTab === "room" ? (
          <View style={styles.insightGrid}>
            <View style={styles.insightCard}><IconSymbol name="speed" size={20} color="#35D399" /><Text style={styles.insightValue}>18ms</Text><Text style={styles.insightLabel}>تأخير المزامنة</Text></View>
            <View style={styles.insightCard}><IconSymbol name="people" size={20} color="#6D5EF7" /><Text style={styles.insightValue}>3</Text><Text style={styles.insightLabel}>مشاهدون متصلون</Text></View>
          </View>
        ) : (
          <View style={styles.deviceList}>{devices.map((device) => <View key={device.name} style={styles.deviceRow}><View style={styles.deviceIcon}><IconSymbol name="smartphone" size={20} color="#C6C1FF" /></View><View style={styles.deviceDetails}><Text style={styles.deviceName}>{device.name}</Text><Text style={styles.deviceRole}>{device.role} · {device.latency}</Text></View><Text style={[styles.quality, device.quality === "ممتاز" ? styles.good : styles.ok]}>{device.quality}</Text></View>)}</View>
        )}

        <View style={styles.footerHint}><IconSymbol name="shield" size={16} color="#9AA9C2" /><Text style={styles.footerText}>اتصال محلي مشفر · لا نستخدم خوادم خارجية للبث</Text></View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 18, paddingBottom: 34, gap: 16 },
  header: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  eyebrow: { color: "#9AA9C2", fontSize: 12, textAlign: "right", marginBottom: 3 },
  title: { color: "#F8FAFC", fontSize: 30, fontWeight: "800", textAlign: "right", letterSpacing: -0.5 },
  avatar: { width: 44, height: 44, borderRadius: 16, backgroundColor: "#6D5EF7", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  connectionRow: { flexDirection: "row-reverse", alignItems: "center", gap: 7 },
  connectionSpacer: { flex: 1 }, liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#35D399" },
  connectionText: { color: "#35D399", fontSize: 12, fontWeight: "700" }, networkText: { color: "#9AA9C2", fontSize: 12 },
  videoCard: { height: 235, borderRadius: 24, overflow: "hidden", backgroundColor: "#111827", position: "relative" },
  video: { ...StyleSheet.absoluteFillObject }, videoShade: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(8,11,20,0.32)" }, loader: { position: "absolute", top: "46%", left: "48%" },
  videoTopRow: { position: "absolute", top: 14, left: 14, right: 14, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  livePill: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(8,11,20,0.65)", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 }, livePillDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#35D399" }, livePillText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" }, smallIcon: { width: 34, height: 34, borderRadius: 12, backgroundColor: "rgba(8,11,20,0.62)", alignItems: "center", justifyContent: "center" },
  videoBottom: { position: "absolute", bottom: 14, left: 16, right: 16 }, videoTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "800", textAlign: "right" }, videoMeta: { color: "#D4D8E1", fontSize: 11, textAlign: "right", marginTop: 3 }, progressTrack: { height: 3, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.3)", marginTop: 10 }, progressFill: { width: "13%", height: 3, borderRadius: 2, backgroundColor: "#6D5EF7" }, playerControls: { flexDirection: "row-reverse", alignItems: "center", marginTop: 9 }, controlButton: { width: 39, height: 39, borderRadius: 20, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }, controlSide: { flexDirection: "row", alignItems: "center", gap: 1, marginHorizontal: 14 }, controlLabel: { color: "#FFFFFF", fontSize: 10 }, controlSpacer: { flex: 1 }, syncBadge: { color: "#D6D2FF", fontSize: 11, backgroundColor: "rgba(109,94,247,0.45)", paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8 },
  roomCard: { backgroundColor: "#111827", borderColor: "#263653", borderWidth: 1, borderRadius: 20, padding: 16 }, roomHeader: { flexDirection: "row-reverse", justifyContent: "space-between", alignItems: "flex-start" }, roomLabel: { color: "#9AA9C2", fontSize: 12, textAlign: "right" }, roomName: { color: "#F8FAFC", fontSize: 17, fontWeight: "700", textAlign: "right", marginTop: 4 }, roomCode: { alignItems: "flex-start" }, roomCodeLabel: { color: "#9AA9C2", fontSize: 10 }, roomCodeValue: { color: "#C6C1FF", fontSize: 16, fontWeight: "800", letterSpacing: 2, marginTop: 3 }, roomActions: { flexDirection: "row-reverse", gap: 10, marginTop: 16 }, primaryButton: { flex: 1, flexDirection: "row-reverse", justifyContent: "center", alignItems: "center", gap: 7, backgroundColor: "#6D5EF7", paddingVertical: 13, borderRadius: 13 }, secondaryButton: { flex: 1, flexDirection: "row-reverse", justifyContent: "center", alignItems: "center", gap: 7, backgroundColor: "#182338", paddingVertical: 13, borderRadius: 13, borderWidth: 1, borderColor: "#34446A" }, primaryText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" }, secondaryText: { color: "#C6C1FF", fontSize: 13, fontWeight: "800" }, pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
  tabRow: { flexDirection: "row-reverse", borderBottomWidth: 1, borderBottomColor: "#263653" }, tab: { paddingVertical: 10, marginLeft: 24 }, activeTab: { borderBottomColor: "#6D5EF7", borderBottomWidth: 2 }, tabText: { color: "#71809A", fontSize: 13, fontWeight: "700" }, activeTabText: { color: "#F8FAFC" },
  insightGrid: { flexDirection: "row-reverse", gap: 12 }, insightCard: { flex: 1, backgroundColor: "#111827", borderRadius: 16, borderWidth: 1, borderColor: "#263653", padding: 14, alignItems: "flex-end" }, insightValue: { color: "#F8FAFC", fontSize: 22, fontWeight: "800", marginTop: 9 }, insightLabel: { color: "#9AA9C2", fontSize: 11, marginTop: 3 },
  deviceList: { gap: 9 }, deviceRow: { flexDirection: "row-reverse", alignItems: "center", padding: 12, borderRadius: 15, backgroundColor: "#111827" }, deviceIcon: { width: 37, height: 37, borderRadius: 12, backgroundColor: "#182338", alignItems: "center", justifyContent: "center" }, deviceDetails: { flex: 1, marginRight: 10, alignItems: "flex-end" }, deviceName: { color: "#F8FAFC", fontSize: 13, fontWeight: "700" }, deviceRole: { color: "#9AA9C2", fontSize: 11, marginTop: 3 }, quality: { fontSize: 10, fontWeight: "700" }, good: { color: "#35D399" }, ok: { color: "#F6C453" }, footerHint: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 3 }, footerText: { color: "#71809A", fontSize: 10 },
});
