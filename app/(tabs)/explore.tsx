import React from 'react';
import { StyleSheet, ScrollView, View, Linking, Platform } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import ParallaxScrollView from '@/components/parallax-scroll-view';

export default function ExploreScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#0A84FF', dark: '#004080' }}
      headerImage={
        <IconSymbol
          size={310}
          color="rgba(255,255,255,0.2)"
          name="waveform.circle.fill"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Insights</ThemedText>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">What is Whisper?</ThemedText>
        <ThemedText style={styles.bodyText}>
          Whisper is an automatic speech recognition (ASR) system trained by OpenAI. 
          This app runs Whisper <ThemedText type="defaultSemiBold">entirely on-device</ThemedText>, 
          meaning your audio never leaves your phone, ensuring 100% privacy.
        </ThemedText>
      </ThemedView>

      <View style={styles.modelGrid}>
        <FeatureCard 
          icon="cpu" 
          title="Fast Execution" 
          description="Optimized for mobile hardware using CoreML and Accelerate."
        />
        <FeatureCard 
          icon="lock.fill" 
          title="Private" 
          description="Offline processing ensures your data is always secure."
        />
      </View>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Choosing a Model</ThemedText>
        
        <ModelInfo 
          name="Tiny" 
          size="~75MB" 
          bestFor="Fastest, English-only simple tasks."
        />
        <ModelInfo 
          name="Base" 
          size="~145MB" 
          bestFor="Balance of speed and accuracy/multi-lingual."
        />
        <ModelInfo 
          name="Small" 
          size="~480MB" 
          bestFor="High accuracy for complex vocabulary."
        />
        <ModelInfo 
          name="Large-V3" 
          size="~1.5GB" 
          bestFor="Near-human accuracy (requires 8GB+ RAM)."
        />
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Developer Resources</ThemedText>
        <TouchableOpacity 
          style={styles.linkRow} 
          onPress={() => Linking.openURL('https://github.com/ggerganov/whisper.cpp')}
        >
          <IconSymbol name="link" size={16} color={themeColors.tint} />
          <ThemedText type="link">whisper.cpp repository</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.linkRow} 
          onPress={() => Linking.openURL('https://github.com/Sidi-Ahed/whisper.rn')}
        >
          <IconSymbol name="link" size={16} color={themeColors.tint} />
          <ThemedText type="link">whisper.rn documentation</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </ParallaxScrollView>
  );
}

function FeatureCard({ icon, title, description }: { icon: string, title: string, description: string }) {
  return (
    <ThemedView style={styles.featureCard}>
      <IconSymbol name={icon as any} size={24} color="#0A84FF" />
      <ThemedText style={styles.featureTitle}>{title}</ThemedText>
      <ThemedText style={styles.featureDesc}>{description}</ThemedText>
    </ThemedView>
  );
}

function ModelInfo({ name, size, bestFor }: { name: string, size: string, bestFor: string }) {
  return (
    <View style={styles.modelInfoRow}>
      <View style={styles.modelHeader}>
        <ThemedText type="defaultSemiBold">{name}</ThemedText>
        <ThemedText style={styles.modelSize}>{size}</ThemedText>
      </View>
      <ThemedText style={styles.modelDesc}>{bestFor}</ThemedText>
    </View>
  );
}

import { TouchableOpacity } from 'react-native';

const styles = StyleSheet.create({
  headerImage: {
    bottom: -60,
    left: -40,
    position: 'absolute',
  },
  titleContainer: {
    paddingBottom: 16,
  },
  section: {
    marginBottom: 32,
    gap: 12,
  },
  bodyText: {
    lineHeight: 24,
    opacity: 0.8,
  },
  modelGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  featureCard: {
    flex: 1,
    padding: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(10, 132, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(10, 132, 255, 0.1)',
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 13,
    opacity: 0.6,
    lineHeight: 18,
  },
  modelInfoRow: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  modelSize: {
    fontSize: 12,
    opacity: 0.5,
  },
  modelDesc: {
    fontSize: 14,
    opacity: 0.7,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
});
