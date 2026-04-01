import { ThemedView } from "@/components/themed-view";
import { useThemeColor } from "@/hooks/use-theme-color";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const AnimatedThemedView = Animated.createAnimatedComponent(ThemedView);

export type WaveformVisualizerProps = {
  amplitude: number; // 0-1 normalized amplitude
  isRecording: boolean;
  barCount?: number;
  height?: number;
};

export function WaveformVisualizer({
  amplitude = 0,
  isRecording = false,
  barCount = 5,
  height = 40,
}: WaveformVisualizerProps) {
  const barColor = useThemeColor(
    {
      light: isRecording ? "#ef4444" : "#10b981",
      dark: isRecording ? "#f87171" : "#34d399",
    },
    "tint",
  );

  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isRecording) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 750, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 750, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      );
    } else {
      cancelAnimation(pulse);
      pulse.value = withTiming(0.5, { duration: 300 });
    }
  }, [isRecording]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  // Generate random-like bars based on amplitude for visualization
  const bars = Array.from({ length: barCount }, (_, i) => {
    // Create varying heights based on amplitude and position
    const baseHeight = Math.random() * 0.3 + 0.2; // 0.2-0.5
    const amplitudeFactor = Math.sin(Date.now() / 100 + i) * 0.5 + 0.5; // 0-1
    const finalHeight = baseHeight * amplitudeFactor * amplitude;
    return Math.max(finalHeight * 100, 5); // Minimum 5% height
  });

  return (
    <AnimatedThemedView
      style={[
        styles.container,
        { height },
        isRecording ? styles.recording : styles.idle,
        animatedStyle,
      ]}
      lightColor={isRecording ? "#ef444420" : "#10b98120"}
      darkColor={isRecording ? "#f8717120" : "#34d39920"}
    >
      {bars.map((barHeight, index) => (
        <View
          key={index}
          style={[
            styles.bar,
            {
              width: 4,
              height: `${barHeight}%`,
              backgroundColor: barColor,
              marginRight: index < barCount - 1 ? 2 : 0,
            },
          ]}
        />
      ))}
    </AnimatedThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
  },
  bar: {
    borderRadius: 2,
  },
  recording: {
    // Animation handled via Reanimated
  },
  idle: {
    // Opacity handled via Reanimated pulse.value
  },
});

// Note: For actual audio visualization, you would integrate with Audio API
// This is a placeholder visualization that simulates audio levels
