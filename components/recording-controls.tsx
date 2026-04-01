import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useThemeColor } from "@/hooks/use-theme-color";
import {
  ActivityIndicator,
  StyleSheet,
  Pressable,
  type PressableProps,
} from "react-native";

export type RecordingControlProps = PressableProps & {
  isRecording: boolean;
  isProcessing?: boolean;
  label?: string;
};

export function RecordingControl({
  isRecording,
  isProcessing = false,
  label,
  style,
  ...props
}: RecordingControlProps) {
  const backgroundColor = useThemeColor({
    light: isRecording ? "#ef4444" : "#10b981",
    dark: isRecording ? "#f87171" : "#34d399",
  }, 'background');

  const iconColor = useThemeColor({
    light: "#fff",
    dark: "#fff",
  }, 'tint');

  return (
    <Pressable
      {...props}
      style={(state) => [
        styles.container,
        { backgroundColor },
        typeof style === "function" ? style(state) : style,
      ]}
    >
      {isProcessing ? (
        <ActivityIndicator size="small" color={iconColor} />
      ) : (
        <IconSymbol
          size={24}
          color={iconColor}
          name={isRecording ? "stop.fill" : "mic.fill"}
        />
      )}
      {label && (
        <ThemedText type="defaultSemiBold" style={styles.label}>
          {label}
        </ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    margin: 8,
  },
  label: {
    marginTop: 4,
    fontSize: 12,
  },
});
