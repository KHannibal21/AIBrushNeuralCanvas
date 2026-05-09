// app/(tabs)/result.tsx
import { BlurView } from 'expo-blur';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ResultScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const insets = useSafeAreaInsets();

  const params = useLocalSearchParams<{
    imageBase64: string;
    mimeType: string;
    modelUsed: string;
    prompt: string;
    enhancedPrompt?: string;
  }>();

  const [isSharing, setIsSharing] = useState(false);
  const [imageError, setImageError] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideUpAnim = useRef(new Animated.Value(30)).current;
  const enhancedCardAnim = useRef(new Animated.Value(0)).current;

  const hasImage = !!params.imageBase64;
  const hasEnhancedPrompt = !!params.enhancedPrompt && params.enhancedPrompt !== params.prompt;

  useEffect(() => {
    if (hasImage) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(slideUpAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start(() => {
        if (hasEnhancedPrompt) {
          Animated.spring(enhancedCardAnim, {
            toValue: 1,
            useNativeDriver: true,
            tension: 50,
            friction: 7,
          }).start();
        }
      });
    } else {
      fadeAnim.setValue(1);
      slideUpAnim.setValue(0);
    }
  }, [hasImage, hasEnhancedPrompt]);

  const imageUri = hasImage ? `data:${params.mimeType || 'image/png'};base64,${params.imageBase64}` : '';

  const handleCopyEnhancedPrompt = useCallback(async () => {
    if (params.enhancedPrompt) {
      await Clipboard.setStringAsync(params.enhancedPrompt);
      Alert.alert('Көшірілді', 'Жақсартылған промпт алмасу буферіне көшірілді');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [params.enhancedPrompt]);

  const handleShare = useCallback(async () => {
    if (!hasImage) return;

    setIsSharing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const fileUri = FileSystem.cacheDirectory + `ai_brush_${Date.now()}.png`;
      await FileSystem.writeAsStringAsync(fileUri, params.imageBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'image/png',
          dialogTitle: 'Суретті сақтау немесе бөлісу',
          UTI: 'public.png',
        });
      } else {
        Alert.alert('Бөлісу', 'Бұл құрылғыда бөлісу мүмкін емес');
      }
    } catch (error) {
      console.error('Share error:', error);
      Alert.alert('Қате', 'Бөлісу кезінде қате орын алды');
    } finally {
      setIsSharing(false);
    }
  }, [params.imageBase64, hasImage]);

  const handleNewImage = useCallback(() => {
    router.back();
  }, []);

  const handleGoHome = useCallback(() => {
    router.replace('/');
  }, []);

  const isDark = colorScheme === 'dark';

  // Если нет изображения — показываем плейсхолдер
  if (!hasImage) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['left', 'right', 'top']}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <View style={styles.emptyContainer}>
          <View style={styles.emptyContent}>
            <LinearGradient
              colors={[theme.accent + '20', theme.primary + '10']}
              style={styles.emptyIconContainer}
            >
              <IconSymbol name="photo" size={64} color={theme.textSecondary} />
            </LinearGradient>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              Сурет жоқ
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
              Алдымен промпт енгізіп, сурет салыңыз
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={handleGoHome}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[theme.accent, theme.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.emptyButtonGradient}
              >
                <IconSymbol name="wand.and.stars" size={20} color="#FFFFFF" />
                <Text style={styles.emptyButtonText}>Басты бетке өту</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['left', 'right', 'top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Заголовок с моделью */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideUpAnim }],
            marginBottom: 16,
          }}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={[styles.backButton, { backgroundColor: theme.surface }]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <IconSymbol name="chevron.right" size={24} color={theme.text} />
            </TouchableOpacity>
            <BlurView
              intensity={30}
              tint={isDark ? 'dark' : 'light'}
              style={[styles.modelBadge, { backgroundColor: theme.surface + '80' }]}
            >
              <IconSymbol name="wand.and.stars" size={14} color={theme.accent} />
              <Text style={[styles.modelText, { color: theme.textSecondary }]}>
                {params.modelUsed || 'AI Model'}
              </Text>
            </BlurView>
          </View>
        </Animated.View>

        {/* Изображение */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideUpAnim }],
          }}
        >
          <View style={[styles.imageContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {imageError ? (
              <View style={styles.imageErrorContainer}>
                <IconSymbol name="info.circle" size={48} color={theme.textSecondary} />
                <Text style={[styles.imageErrorText, { color: theme.textSecondary }]}>
                  Суретті жүктеу мүмкін болмады
                </Text>
              </View>
            ) : (
              <Image
                source={{ uri: imageUri }}
                style={styles.image}
                resizeMode="contain"
                onError={() => setImageError(true)}
              />
            )}
          </View>
        </Animated.View>

        {/* Блок с промптами */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideUpAnim }],
            marginTop: 16,
          }}
        >
          {/* Оригинальный промпт */}
          <BlurView
            intensity={40}
            tint={isDark ? 'dark' : 'light'}
            style={[styles.promptCard, { backgroundColor: theme.surface + '40' }]}
          >
            <Text style={[styles.promptLabel, { color: theme.textSecondary }]}>
              Сіздің сипаттамаңыз
            </Text>
            <Text style={[styles.promptText, { color: theme.text }]}>
              {params.prompt}
            </Text>
          </BlurView>

          {/* Улучшенный промпт (если есть и отличается) */}
          {hasEnhancedPrompt && (
            <Animated.View
              style={{
                opacity: enhancedCardAnim,
                transform: [{ translateY: enhancedCardAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [10, 0],
                }) }],
                marginTop: 12,
              }}
            >
              <BlurView
                intensity={40}
                tint={isDark ? 'dark' : 'light'}
                style={[styles.enhancedPromptCard, { 
                  backgroundColor: theme.accent + '10',
                  borderColor: theme.accent + '30',
                }]}
              >
                <View style={styles.enhancedHeader}>
                  <IconSymbol name="wand.and.stars" size={16} color={theme.accent} />
                  <Text style={[styles.enhancedLabel, { color: theme.accent }]}>
                    AI жақсартқан нұсқа
                  </Text>
                  <TouchableOpacity onPress={handleCopyEnhancedPrompt}>
                    <IconSymbol name="info.circle" size={18} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>
                <Text style={[styles.promptText, { color: theme.text }]}>
                  {params.enhancedPrompt}
                </Text>
              </BlurView>
            </Animated.View>
          )}
        </Animated.View>

        {/* Кнопки действий */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideUpAnim }],
            marginTop: 24,
          }}
        >
          <TouchableOpacity
            style={styles.primaryActionButton}
            onPress={handleShare}
            disabled={isSharing}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[theme.accent, theme.primary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.primaryActionGradient}
            >
              {isSharing ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <IconSymbol name="paperplane.fill" size={20} color="#FFFFFF" />
                  <Text style={styles.primaryActionText}>Сақтау / Бөлісу</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.newImageButton}
            onPress={handleNewImage}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[theme.surface, theme.surface]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.newImageGradient, { borderColor: theme.border }]}
            >
              <IconSymbol name="wand.and.stars" size={20} color={theme.accent} />
              <Text style={[styles.newImageText, { color: theme.accent }]}>Жаңа сурет</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyContent: {
    alignItems: 'center',
    width: '100%',
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
  },
  emptyButton: {
    width: '100%',
    borderRadius: 30,
    overflow: 'hidden',
  },
  emptyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '180deg' }],
  },
  modelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 30,
    overflow: 'hidden',
    gap: 6,
  },
  modelText: {
    fontSize: 13,
    fontWeight: '500',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageErrorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  imageErrorText: {
    marginTop: 12,
    fontSize: 15,
    textAlign: 'center',
  },
  promptCard: {
    borderRadius: 20,
    padding: 16,
    overflow: 'hidden',
  },
  promptLabel: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  promptText: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
  },
  enhancedPromptCard: {
    borderRadius: 20,
    padding: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  enhancedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  enhancedLabel: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    flex: 1,
  },
  primaryActionButton: {
    borderRadius: 30,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#9C6ADE',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  primaryActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 10,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  newImageButton: {
    borderRadius: 30,
    overflow: 'hidden',
  },
  newImageGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 10,
    borderWidth: 1.5,
  },
  newImageText: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});