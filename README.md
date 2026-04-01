# 🎙️ Whisper Engine

**Whisper Engine** is a high-performance, privacy-focused voice transcription application built with **React Native** and **Expo**. It leverages OpenAI's **Whisper** model for state-of-the-art, on-device speech-to-text processing, ensuring your audio never leaves your device.

![Whisper Engine Preview](https://raw.githubusercontent.com/nabinhamal/whisper-text-sppech/main/assets/preview.png)

## ✨ Features

- 🚀 **Real-time Transcription**: See your words appear instantly as you speak.
- 🔒 **Privacy First**: All processing happens locally on your device. No cloud, no data harvesting.
- 📦 **Model Library**: Choose from various model sizes (Tiny, Base, Small, Large) depending on your device's capabilities and accuracy needs.
- 📊 **Live Waveform**: Interactive visual feedback while recording.
- 🧠 **Smart Model Management**: One-tap downloads and easy deletion to manage your device storage.
- 🎨 **Modern Bento UI**: A sleek, card-based interface with dark mode support.
- 📳 **Haptic Feedback**: Meaningful physical sensations for a premium feel.
- 🛠️ **Demo Mode**: Test the engine with sample audio files instantly.

## 🛠️ Tech Stack

- **Framework**: [Expo](https://expo.dev) & [React Native](https://reactnative.dev)
- **Engine**: [whisper.rn](https://github.com/rn-whisper/whisper.rn) (Powered by whisper.cpp)
- **Styling**: [NativeWind](https://www.nativewind.dev) & [Tailwind CSS](https://tailwindcss.com)
- **Animations**: [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/)
- **Haptics**: [expo-haptics](https://docs.expo.dev/versions/latest/sdk/haptics/)
- **Icons**: [SF Symbols](https://developer.apple.com/sf-symbols/) (via expo-symbols)

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) (v18+)
- [Expo Go](https://expo.dev/client) or a custom [Development Build](https://docs.expo.dev/develop/development-builds/introduction/)
- iOS (v13+) or Android (v7+)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/nabinhamal/whisper-text-sppech.git
   cd whisper
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npx expo start
   ```

> [!IMPORTANT]
> Since this project uses native modules for Whisper processing, you **must** use a development build. Run `npx expo run:ios` or `npx expo run:android` to build the app for your device/simulator.

## 📚 Model Guide

Whsiper Engine supports several model variants:

| Model | Size | Best For |
| :--- | :--- | :--- |
| **Tiny** | ~75MB | Fast, lightweight transcription on older devices. |
| **Base** | ~140MB | Good balance of speed and accuracy. |
| **Small** | ~480MB | Higher accuracy, great for clear recordings. |
| **Large V3 Turbo** | ~1.5GB | State-of-the-art accuracy, multilingual support. |

## 🏗️ Architecture

- **`app/`**: Expo Router file-based navigation.
- **`components/`**: Reusable UI components including the Waveform Visualizer and Recording Controls.
- **`hooks/`**: Custom hooks for Whisper context and state management.
- **`constants/`**: Theme colors, model IDs, and configuration.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

Built with ❤️ by [Nabin Hamal](https://github.com/nabinhamal)
