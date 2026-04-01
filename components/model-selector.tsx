import { Pressable, type PressableProps } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { StyleSheet } from 'react-native';
import { useWhisperModels } from '@/hooks/use-whisperModels';

export type ModelSelectorProps = {
  selectedModelId: string | null;
  onModelSelect: (modelId: string) => void;
  disabled?: boolean;
};

export function ModelSelector({
  selectedModelId,
  onModelSelect,
  disabled = false,
}: ModelSelectorProps) {
  const { availableModels, isInitializingModel, getCurrentModel } = useWhisperModels();
  const currentModel = getCurrentModel();

  const backgroundColor = useThemeColor({
    light: disabled ? '#f3f4f6' : '#fff',
    dark: disabled ? '#374151' : '#1f2937',
  }, 'background');

  const borderColor = useThemeColor({
    light: '#e5e7eb',
    dark: '#374151',
  }, 'background');

  const textColor = useThemeColor({
    light: disabled ? '#9ca3af' : '#11181c',
    dark: disabled ? '#6b7280' : '#e5e7eb',
  }, 'text');

  const handlePress = () => {
    if (!disabled && availableModels.length > 0) {
      // Simple model cycling - in a real app you'd show a modal/picker
      const currentIndex = availableModels.findIndex(m => m.id === selectedModelId);
      const nextIndex = (currentIndex + 1) % availableModels.length;
      onModelSelect(availableModels[nextIndex].id);
    }
  };

  return (
    <ThemedView
      style={[
        styles.container,
        { backgroundColor, borderColor: !disabled ? borderColor : 'transparent' },
        !disabled && styles.pressable
      ]}
      lightColor={disabled ? '#f3f4f6' : '#fff'}
      darkColor={disabled ? '#374151' : '#1f2937'}
    >
      <Pressable
        disabled={disabled || isInitializingModel}
        onPress={handlePress}
        style={styles.pressableArea}
      >
        {isInitializingModel ? (
          <ThemedText type="caption" style={styles.initializingText}>
            Initializing...
          </ThemedText>
        ) : (
          <>
            <ThemedText type="defaultSemiBold" style={styles.modelLabel}>
              {currentModel?.label || 'Select Model'}
            </ThemedText>
            <IconSymbol
              size={16}
              color={textColor}
              name="chevron.down"
              style={styles.chevron}
            />
          </>
        )}
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginVertical: 8,
  },
  pressable: {
    borderWidth: 1,
  },
  pressableArea: {
    flex: 1,
  },
  modelLabel: {
    flexShrink: 1,
  },
  initializingText: {
    textAlign: 'center',
  },
  chevron: {
    marginLeft: 8,
  },
});