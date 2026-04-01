import { RecordingControl } from "@/components/recording-controls";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { WaveformVisualizer } from "@/components/waveform-visualizer";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useWhisperModels } from "@/hooks/use-whisperModels";
import {
  getRecordingPermissionsAsync,
  requestRecordingPermissionsAsync,
} from "expo-audio";
import { Directory, File, Paths } from "expo-file-system";
import * as Haptics from "expo-haptics";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const APP_DIRECTORY_NAME = "whisper-app-files";
const ACCENT_COLOR = "#0A84FF";
const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function HomeScreen() {
  const colorScheme = useColorScheme() ?? "light";
  const themeColors = Colors[colorScheme];

  const [realtimeTranscriber, setRealtimeTranscriber] = useState<any>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isRealtimeActive, setIsRealtimeActive] = useState(false);
  const [transcriptionResult, setTranscriptionResult] = useState<string>("");
  const [realtimeResult, setRealtimeResult] = useState<string>("");
  const [realtimeFinalResult, setRealtimeFinalResult] = useState<string>("");
  const [amplitude, setAmplitude] = useState(0);
  const [error, setError] = useState<string>("");
  const [isDeletingModelId, setIsDeletingModelId] = useState<string | null>(
    null,
  );

  // Simulate amplitude variation during recording
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isRealtimeActive) {
      interval = setInterval(() => {
        setAmplitude(Math.random() * 0.7 + 0.3); // 0.3 - 1.0 range
      }, 150);
    } else {
      setAmplitude(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRealtimeActive]);

  const {
    whisperContext,
    isInitializingModel,
    isDownloading,
    currentModelId,
    modelFiles,
    initializeWhisperModel,
    getCurrentModel,
    getDownloadProgress,
    getModelById,
    deleteModel,
    isModelDownloaded,
  } = useWhisperModels();

  // Handle live transcription update
  const onRealtimeUpdate = useCallback((event: any) => {
    const { isCapturing, data } = event;
    if (data?.result) {
      setRealtimeResult(data.result.trim());
    }
    if (!isCapturing) {
      console.log("Speech segment finished");
    }
  }, []);

  useEffect(() => {
    // Initial model check could go here
  }, []);

  const triggerHaptic = (
    style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light,
  ) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(style);
    }
  };

  const initializeModelWithPermission = async (modelId: string) => {
    triggerHaptic();
    try {
      const model = getModelById(modelId);
      if (!model) return;

      const isSubscribed = isModelDownloaded(modelId);
      if (!isSubscribed) {
        Alert.alert(
          "Download Model",
          `To use the "${model.label}" model, it needs to be downloaded to your device (~250MB). Do you want to proceed?`,
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Download",
              onPress: async () => {
                triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
                await initializeWhisperModel(modelId, { initVad: false });
              },
            },
          ],
        );
      } else {
        await initializeWhisperModel(modelId, { initVad: false });
      }
    } catch (error: any) {
      console.error("Failed to initialize model:", error);
      setError(`Failed to initialize model: ${error.message || error}`);
    }
  };

  const confirmDeleteModel = (modelId: string) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    const model = getModelById(modelId);
    if (!model) return;

    Alert.alert(
      "Delete Model",
      `Remove "${model.label}" from your device? This will free up storage space.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy);
            setIsDeletingModelId(modelId);
            try {
              await deleteModel(modelId);
            } catch (err: any) {
              Alert.alert(
                "Error",
                `Failed to delete model: ${err.message || err}`,
              );
            } finally {
              setIsDeletingModelId(null);
            }
          },
        },
      ],
    );
  };

  const ensureMicrophonePermission = async (): Promise<boolean> => {
    if (Platform.OS === "web") {
      Alert.alert(
        "Unsupported Platform",
        "Real-time transcription is not available on the web.",
      );
      return false;
    }

    try {
      let permissionStatus = await getRecordingPermissionsAsync();
      if (permissionStatus.granted) return true;

      permissionStatus = await requestRecordingPermissionsAsync();
      return permissionStatus.granted;
    } catch (err) {
      console.error("Failed to verify microphone permission:", err);
      return false;
    }
  };

  const transcribeAudio = async () => {
    if (!whisperContext) {
      Alert.alert("Error", "Whisper not initialized. Please load a model.");
      return;
    }

    triggerHaptic();
    try {
      setIsTranscribing(true);
      setTranscriptionResult("");
      setError("");

      const expoAudioPath = new File(
        Paths.document,
        APP_DIRECTORY_NAME,
        "jfk.wav",
      );

      if (!expoAudioPath.exists) {
        const url =
          "https://github.com/ggerganov/whisper.cpp/raw/master/samples/jfk.wav";
        const destination = new Directory(Paths.document, APP_DIRECTORY_NAME);
        destination.create({ intermediates: true });
        await File.downloadFileAsync(url, expoAudioPath);
      }

      const { promise } = whisperContext.transcribe(expoAudioPath.uri, {
        language: "en",
      });
      const { result } = await promise;
      setTranscriptionResult(result || "No result found.");
    } catch (err: any) {
      setError(`Transcription failed: ${err.message || err}`);
    } finally {
      setIsTranscribing(false);
    }
  };

  const startRealtimeTranscription = async () => {
    if (!whisperContext) {
      Alert.alert("Error", "Whisper context not ready.");
      return;
    }

    const hasMicPermission = await ensureMicrophonePermission();
    if (!hasMicPermission) {
      setError("Microphone access is required for real-time transcription.");
      return;
    }

    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    try {
      setIsRealtimeActive(true);
      setRealtimeResult("");

      const { stop, subscribe } = await whisperContext.transcribeRealtime({
        language: "en",
        realtimeAudioSec: 300,
        realtimeAudioSliceSec: 20,
        realtimeAudioMinSec: 2,
      });

      subscribe(onRealtimeUpdate);
      setRealtimeTranscriber({ stop });
    } catch (err: any) {
      setError(`Real-time failed: ${err.message || err}`);
      setIsRealtimeActive(false);
    }
  };

  const stopRealtimeTranscription = async () => {
    triggerHaptic();
    try {
      if (realtimeTranscriber?.stop) {
        await realtimeTranscriber.stop();
        setRealtimeTranscriber(null);
      }
      const final = realtimeResult.trim();
      if (final) setRealtimeFinalResult(final);
      setIsRealtimeActive(false);
    } catch (err) {
      console.error(err);
    }
  };

  const activeModel = getCurrentModel();
  const downloadProgressValue = getDownloadProgress(currentModelId || "");

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: themeColors.background }]}
    >
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <ThemedText style={styles.subtitle}>{getGreeting()}</ThemedText>
            <ThemedText style={styles.title}>Whisper Engine</ThemedText>
          </View>
          <TouchableOpacity style={styles.avatar}>
            <IconSymbol
              name="person.crop.circle.fill"
              size={40}
              color={ACCENT_COLOR}
            />
          </TouchableOpacity>
        </View>

        {/* Active Model Status / Progress */}
        {activeModel || isDownloading ? (
          <ThemedView style={styles.activeModelCard}>
            <View style={styles.cardHeaderSmall}>
              <View style={styles.indicatorRow}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: isDownloading ? "#FF9500" : "#34C759" },
                  ]}
                />
                <ThemedText style={styles.cardHeaderLabel}>
                  {isDownloading ? "DOWNLOADING" : "ACTIVE MODEL"}
                </ThemedText>
              </View>
              {isDownloading && (
                <ThemedText style={styles.progressPercent}>
                  {(downloadProgressValue * 100).toFixed(0)}%
                </ThemedText>
              )}
            </View>

            <ThemedText style={styles.activeModelName}>
              {activeModel?.label || "Model Cache..."}
            </ThemedText>

            {isDownloading && (
              <View style={styles.activeProgressTrack}>
                <View
                  style={[
                    styles.activeProgressBar,
                    { width: `${downloadProgressValue * 100}%` },
                  ]}
                />
              </View>
            )}

            {!isDownloading && (
              <ThemedText style={styles.activeModelDesc}>
                {activeModel?.capabilities.multilingual
                  ? "Multi-lingual Support"
                  : "English-only"}{" "}
                • On-device
              </ThemedText>
            )}
          </ThemedView>
        ) : (
          <ThemedView style={styles.emptyStatusCard}>
            <IconSymbol
              name="waveform.path.badge.plus"
              size={24}
              color="#8E8E93"
            />
            <ThemedText style={styles.emptyStatusText}>
              Select a model below to get started
            </ThemedText>
          </ThemedView>
        )}

        {/* Transcription Board */}
        <ThemedView style={styles.boardCard}>
          <View style={styles.cardHeaderSmall}>
            <ThemedText style={styles.cardHeaderLabel}>
              TRANSCRIPTION BOARD
            </ThemedText>
            {isRealtimeActive && (
              <View style={styles.liveIndicator}>
                <View style={styles.liveDot} />
                <ThemedText style={styles.liveText}>LIVE</ThemedText>
              </View>
            )}
          </View>

          <ThemedText
            style={[
              styles.mainTranscription,
              !(realtimeResult || transcriptionResult) &&
                styles.placeholderText,
            ]}
            numberOfLines={10}
            ellipsizeMode="tail"
          >
            {realtimeResult ||
              transcriptionResult ||
              "Start transcription or Speak now..."}
          </ThemedText>

          <View style={styles.boardActions}>
            {isRealtimeActive && (
              <WaveformVisualizer
                isRecording={true}
                amplitude={amplitude}
                barCount={20}
                height={32}
              />
            )}
            <TouchableOpacity
              style={[
                styles.smallBtn,
                !(realtimeResult || transcriptionResult) && styles.btnDisabled,
              ]}
              disabled={!(realtimeResult || transcriptionResult)}
              onPress={() => {
                triggerHaptic();
                setRealtimeResult("");
                setTranscriptionResult("");
              }}
            >
              <IconSymbol name="trash" size={16} color="#FF3B30" />
              <Text style={[styles.smallBtnText, { color: "#FF3B30" }]}>
                Clear
              </Text>
            </TouchableOpacity>
          </View>
        </ThemedView>

        {/* Dynamic Controls */}
        <View style={styles.recordingSection}>
          <RecordingControl
            isRecording={isRealtimeActive}
            isProcessing={isTranscribing}
            label={isRealtimeActive ? "Stop" : "Speak"}
            disabled={!activeModel || isTranscribing}
            onPress={
              isRealtimeActive
                ? stopRealtimeTranscription
                : startRealtimeTranscription
            }
          />

          <TouchableOpacity
            style={[
              styles.runDemoBtn,
              (!activeModel || isRealtimeActive || isTranscribing) &&
                styles.btnDisabled,
            ]}
            disabled={!activeModel || isRealtimeActive || isTranscribing}
            onPress={transcribeAudio}
          >
            <IconSymbol
              name="play.circle.fill"
              size={20}
              color={ACCENT_COLOR}
            />
            <Text style={styles.runDemoText}>Run Demo File</Text>
          </TouchableOpacity>
        </View>

        {/* Bento Grid: Model Library */}
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>Model Library</ThemedText>
          <ThemedText style={styles.sectionSubtitle}>
            On-device ML models
          </ThemedText>
        </View>

        <View style={styles.bentoGrid}>
          {["tiny", "base", "small", "large-v3-turbo"].map((id, index) => {
            const isActive = currentModelId === id;
            const downloaded = isModelDownloaded(id);
            const deleting = isDeletingModelId === id;
            const canDelete = downloaded && !isActive && !isRealtimeActive;

            return (
              <TouchableOpacity
                key={id}
                style={[
                  styles.bentoCard,
                  isActive && styles.bentoCardActive,
                  (isDownloading || isInitializingModel || deleting) &&
                    styles.btnDisabled,
                ]}
                onPress={() => initializeModelWithPermission(id)}
                disabled={isDownloading || isInitializingModel || deleting}
              >
                <View style={styles.bentoCardHeader}>
                  <ThemedText
                    style={[styles.bentoId, isActive && styles.bentoIdActive]}
                  >
                    {id.replace("-v3-turbo", "").toUpperCase()}
                  </ThemedText>
                  {canDelete && (
                    <TouchableOpacity
                      onPress={() => confirmDeleteModel(id)}
                      style={styles.deleteBtnSmall}
                    >
                      <IconSymbol name="trash.fill" size={14} color="#8E8E93" />
                    </TouchableOpacity>
                  )}
                  {isActive && (
                    <IconSymbol
                      name="checkmark.seal.fill"
                      size={16}
                      color={ACCENT_COLOR}
                    />
                  )}
                </View>

                <ThemedText style={styles.bentoLabel}>
                  {getModelById(id)?.label || id}
                </ThemedText>

                <View style={styles.bentoFooter}>
                  {downloaded ? (
                    <ThemedText style={styles.bentoStatus}>
                      {deleting ? "Removing..." : "Offline"}
                    </ThemedText>
                  ) : (
                    <View style={styles.downloadBadge}>
                      <IconSymbol
                        name="arrow.down"
                        size={10}
                        color={ACCENT_COLOR}
                      />
                      <Text style={styles.downloadBadgeText}>CLOUD</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {error && (
          <ThemedView style={styles.errorBanner}>
            <IconSymbol
              name="exclamationmark.triangle.fill"
              size={16}
              color="#FF3B30"
            />
            <ThemedText style={styles.errorText}>{error}</ThemedText>
          </ThemedView>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 40,
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "600",
    opacity: 0.5,
    marginBottom: 4,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  activeModelCard: {
    padding: 20,
    borderRadius: 24,
    backgroundColor: "rgba(0,122,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(0,122,255,0.12)",
    marginBottom: 24,
  },
  emptyStatusCard: {
    padding: 32,
    borderRadius: 24,
    backgroundColor: "#f2f2f7",
    borderWidth: 1,
    borderColor: "#e5e5ea",
    marginBottom: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyStatusText: {
    fontSize: 14,
    opacity: 0.5,
    fontWeight: "500",
  },
  indicatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cardHeaderSmall: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardHeaderLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    opacity: 0.4,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: "700",
    color: ACCENT_COLOR,
  },
  activeModelName: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  activeModelDesc: {
    fontSize: 13,
    opacity: 0.5,
    fontWeight: "500",
  },
  activeProgressTrack: {
    height: 6,
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: 3,
    marginTop: 8,
    overflow: "hidden",
  },
  activeProgressBar: {
    height: "100%",
    backgroundColor: ACCENT_COLOR,
  },
  boardCard: {
    minHeight: 240,
    borderRadius: 28,
    padding: 24,
    backgroundColor: "#fff",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
    marginBottom: 24,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFE5E5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FF3B30",
  },
  liveText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#FF3B30",
  },
  mainTranscription: {
    fontSize: 22,
    lineHeight: 32,
    fontWeight: "600",
    flex: 1,
  },
  placeholderText: {
    opacity: 0.2,
  },
  recordingSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 32,
    marginBottom: 40,
  },
  runDemoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "rgba(0,122,255,0.08)",
    borderRadius: 20,
  },
  runDemoText: {
    fontSize: 14,
    fontWeight: "700",
    color: ACCENT_COLOR,
  },
  boardActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    minHeight: 40,
  },
  smallBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "#FFF1F1",
    gap: 6,
  },
  smallBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  sectionHeader: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 14,
    opacity: 0.5,
    marginTop: 2,
  },
  bentoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 40,
  },
  bentoCard: {
    width: (SCREEN_WIDTH - 60) / 2,
    minHeight: 110,
    padding: 16,
    borderRadius: 24,
    backgroundColor: "#f2f2f7",
    justifyContent: "space-between",
  },
  bentoCardActive: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: ACCENT_COLOR,
  },
  bentoCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bentoId: {
    fontSize: 12,
    fontWeight: "800",
    opacity: 0.4,
  },
  bentoIdActive: {
    color: ACCENT_COLOR,
    opacity: 1,
  },
  bentoLabel: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 8,
  },
  bentoFooter: {
    marginTop: 12,
  },
  bentoStatus: {
    fontSize: 11,
    fontWeight: "700",
    opacity: 0.4,
  },
  downloadBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,122,255,0.08)",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  downloadBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    color: ACCENT_COLOR,
  },
  deleteBtnSmall: {
    padding: 4,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#FFF1F1",
    gap: 12,
    marginTop: -20,
    marginBottom: 40,
  },
  errorText: {
    color: "#D00000",
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },
  btnDisabled: {
    opacity: 0.4,
  },
});
