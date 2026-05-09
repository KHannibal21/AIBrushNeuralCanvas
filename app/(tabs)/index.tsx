// app/(tabs)/index.tsx
// AI Brush — Главный экран
// Финальная версия с двухэтапной генерацией, информативным хедером и анимациями

import { BlurView } from 'expo-blur';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { GeminiError, generateImage } from '@/services/gemini';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Примеры промптов с эмодзи
const EXAMPLE_PROMPTS = [
  { label: '🌌 Ғарыш', prompt: 'Ғарыштағы мысық' },
  { label: '🏙️ Киберпанк', prompt: 'Футуристік қала, жаңбыр' },
  { label: '🎨 Акварель', prompt: 'Сиқырлы орман, акварель' },
  { label: '🤖 Робот', prompt: 'Бала робот күліп тұр' },
  { label: '🌅 Табиғат', prompt: 'Тауда күн батуы' },
];

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const insets = useSafeAreaInsets();

  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<'enhancing' | 'generating' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showEnhancedPreview, setShowEnhancedPreview] = useState(false);
  const [lastGeneration, setLastGeneration] = useState<{
    original: string;
    enhanced: string;
  } | null>(null);

  // Анимации
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const enhancedCardAnim = useRef(new Animated.Value(0)).current;
  const headerFadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(headerFadeAnim, {
        toValue: 1,
        duration: 400,
        delay: 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handlePromptSelect = useCallback((text: string) => {
    setPrompt(text);
    setError(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const handleClear = useCallback(() => {
    setPrompt('');
    setError(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const handleCopyEnhanced = useCallback(async () => {
    if (lastGeneration?.enhanced) {
      await Clipboard.setStringAsync(lastGeneration.enhanced);
      Alert.alert('Көшірілді', 'Жақсартылған промпт алмасу буферіне көшірілді');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [lastGeneration]);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Сурет салу үшін мәтін енгізіңіз');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setError(null);
    setIsLoading(true);
    setLoadingStep('enhancing');
    setShowEnhancedPreview(false);
    setLastGeneration(null);

    // Анимация нажатия
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.97,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      // Запускаем генерацию (внутри два этапа: улучшение промпта и генерация изображения)
      const result = await generateImage(prompt.trim());

      // Переключаем визуальное состояние на этап генерации изображения
      setLoadingStep('generating');
      // Небольшая задержка, чтобы пользователь заметил смену текста
      await new Promise(resolve => setTimeout(resolve, 200));

      if (result.originalPrompt && result.enhancedPrompt) {
        setLastGeneration({
          original: result.originalPrompt,
          enhanced: result.enhancedPrompt,
        });
        Animated.spring(enhancedCardAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 50,
          friction: 7,
        }).start();
        setShowEnhancedPreview(true);
      }

      // Переходим на экран результата
      router.push({
        pathname: '/result',
        params: {
          imageBase64: result.base64,
          mimeType: result.mimeType,
          modelUsed: result.modelUsed,
          prompt: result.originalPrompt || prompt.trim(),
          enhancedPrompt: result.enhancedPrompt,
        },
      });
    } catch (err) {
      const geminiError = err as GeminiError;
      let errorMessage = 'Суретті генерациялау мүмкін болмады';
      
      if (geminiError.allErrors?.length) {
        errorMessage += `\n\nМодельдер: ${geminiError.allErrors.map(e => e.model).join(', ')}`;
      } else if (geminiError.message) {
        errorMessage = geminiError.message;
      }
      
      setError(errorMessage);
      Alert.alert('Қате', errorMessage);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsLoading(false);
      setLoadingStep(null);
    }
  }, [prompt, router]);

  const isDark = colorScheme === 'dark';
  const characterCount = prompt.length;
  const maxCharacters = 500;
  const isNearLimit = characterCount > maxCharacters * 0.8;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={['left', 'right', 'top']}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 20 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Хедер с информацией */}
          <Animated.View style={{ opacity: headerFadeAnim }}>
            <View style={styles.headerContainer}>
              <LinearGradient
                colors={[theme.accent + '20', theme.primary + '10']}
                style={styles.headerGradient}
              >
                <View style={styles.logoWrapper}>
                  <LinearGradient
                    colors={[theme.accent, theme.primary]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.logoGradient}
                  >
                    <IconSymbol name="wand.and.stars" size={36} color="#FFFFFF" />
                  </LinearGradient>
                </View>
                <Text style={[styles.appTitle, { color: theme.text }]}>
                  AI Brush
                </Text>
                <Text style={[styles.appSubtitle, { color: theme.textSecondary }]}>
                  Нейрожелілер сурет салады
                </Text>
                <Text style={[styles.appDescription, { color: theme.textSecondary }]}>
                  Сипаттама енгізіңіз, AI оны жақсартып, бірегей сурет жасайды
                </Text>
                
                {/* Декоративные фичи */}
                <View style={styles.featuresRow}>
                  <View style={styles.featureItem}>
                    <IconSymbol name="wand.and.stars" size={16} color={theme.accent} />
                    <Text style={[styles.featureText, { color: theme.textSecondary }]}>AI күшейту</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <IconSymbol name="photo" size={16} color={theme.accent} />
                    <Text style={[styles.featureText, { color: theme.textSecondary }]}>1024x1024</Text>
                  </View>
                  <View style={styles.featureItem}>
                    <IconSymbol name="info.circle" size={16} color={theme.accent} />
                    <Text style={[styles.featureText, { color: theme.textSecondary }]}>Flux модель</Text>
                  </View>
                </View>
              </LinearGradient>
            </View>
          </Animated.View>

          {/* Поле ввода */}
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
              marginTop: 20,
            }}
          >
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: theme.text }]}>
                Сипаттама енгізіңіз
              </Text>
              <Text
                style={[
                  styles.charCount,
                  { color: isNearLimit ? theme.error : theme.textSecondary },
                ]}
              >
                {characterCount}/{maxCharacters}
              </Text>
            </View>
            <View
              style={[
                styles.inputWrapper,
                {
                  backgroundColor: theme.surface,
                  borderColor: error ? theme.error : theme.border,
                },
              ]}
            >
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Мысалы: Ғарыштағы кеме..."
                placeholderTextColor={theme.textSecondary}
                value={prompt}
                onChangeText={(text) => {
                  if (text.length <= maxCharacters) {
                    setPrompt(text);
                    setError(null);
                  }
                }}
                multiline
                maxLength={maxCharacters}
                editable={!isLoading}
                textAlignVertical="top"
              />
              {prompt.length > 0 && !isLoading && (
                <TouchableOpacity
                  onPress={handleClear}
                  style={styles.clearButton}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <IconSymbol name="trash" size={20} color={theme.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
            {error && (
              <Animated.Text style={[styles.errorText, { color: theme.error }]}>
                {error}
              </Animated.Text>
            )}
          </Animated.View>

          {/* Примеры промптов */}
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
              marginTop: 20,
            }}
          >
            <Text style={[styles.label, { color: theme.text }]}>
              Немесе дайын нұсқалар
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.examplesContainer}
            >
              {EXAMPLE_PROMPTS.map((example, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.exampleChip,
                    {
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                    },
                  ]}
                  onPress={() => handlePromptSelect(example.prompt)}
                  disabled={isLoading}
                >
                  <Text style={[styles.exampleText, { color: theme.text }]}>
                    {example.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>

          {/* Кнопка генерации с индикатором этапов */}
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
              marginTop: 32,
            }}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleGenerate}
              disabled={isLoading}
              style={styles.generateButtonContainer}
            >
              <LinearGradient
                colors={
                  isLoading
                    ? [theme.primaryMuted, theme.primaryMuted]
                    : [theme.accent, theme.primary]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.generateButton}
              >
                {isLoading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text style={styles.generateButtonText}>
                      {loadingStep === 'enhancing' ? 'Промпт жақсартылуда...' : 'Сурет салынуда...'}
                    </Text>
                    <View style={styles.stepIndicatorContainer}>
                      <View style={[styles.stepDot, loadingStep === 'enhancing' && styles.stepDotActive]} />
                      <View style={[styles.stepDot, loadingStep === 'generating' && styles.stepDotActive]} />
                    </View>
                  </View>
                ) : (
                  <View style={styles.loadingContainer}>
                    <IconSymbol name="wand.and.stars" size={22} color="#FFFFFF" />
                    <Text style={styles.generateButtonText}>Сурет салу</Text>
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Превью улучшенного промпта */}
          {showEnhancedPreview && lastGeneration && (
            <Animated.View
              style={{
                opacity: enhancedCardAnim,
                transform: [
                  {
                    translateY: enhancedCardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
                marginTop: 20,
              }}
            >
              <BlurView
                intensity={30}
                tint={isDark ? 'dark' : 'light'}
                style={[styles.enhancedCard, { backgroundColor: theme.surface + '60' }]}
              >
                <View style={styles.enhancedHeader}>
                  <View style={styles.enhancedTitleRow}>
                    <IconSymbol name="wand.and.stars" size={16} color={theme.accent} />
                    <Text style={[styles.enhancedTitle, { color: theme.accent }]}>
                      AI жақсартқан промпт
                    </Text>
                  </View>
                  <TouchableOpacity onPress={handleCopyEnhanced}>
                    <IconSymbol name="doc.on.doc" size={18} color={theme.textSecondary} />
                  </TouchableOpacity>
                </View>
                <Text style={[styles.enhancedPrompt, { color: theme.text }]}>
                  {lastGeneration.enhanced}
                </Text>
                <Text style={[styles.originalPrompt, { color: theme.textSecondary }]}>
                  Сіздің нұсқаңыз: "{lastGeneration.original}"
                </Text>
              </BlurView>
            </Animated.View>
          )}

          {/* Подсказка */}
          <Animated.View
            style={{
              opacity: fadeAnim,
              marginTop: 16,
              alignItems: 'center',
            }}
          >
            <BlurView
              intensity={30}
              tint={isDark ? 'dark' : 'light'}
              style={styles.hintContainer}
            >
              <IconSymbol name="info.circle" size={14} color={theme.textSecondary} />
              <Text style={[styles.hintText, { color: theme.textSecondary }]}>
                AI сіздің сипаттамаңызды автоматты түрде жақсартады
              </Text>
            </BlurView>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  headerContainer: {
    marginBottom: 8,
  },
  headerGradient: {
    borderRadius: 28,
    padding: 20,
    alignItems: 'center',
    overflow: 'hidden',
  },
  logoWrapper: {
    marginBottom: 12,
  },
  logoGradient: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#9C6ADE',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 12,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  appSubtitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  appDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
    paddingHorizontal: 10,
  },
  featuresRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featureText: {
    fontSize: 13,
    fontWeight: '500',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
    marginLeft: 4,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  charCount: {
    fontSize: 13,
    fontWeight: '500',
  },
  inputWrapper: {
    borderWidth: 1.5,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 14,
    minHeight: 130,
    position: 'relative',
  },
  input: {
    fontSize: 16,
    lineHeight: 23,
    paddingRight: 35,
    flex: 1,
    fontWeight: '400',
  },
  clearButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    padding: 6,
  },
  errorText: {
    fontSize: 13,
    marginTop: 8,
    marginLeft: 8,
  },
  examplesContainer: {
    paddingVertical: 8,
    gap: 12,
  },
  exampleChip: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 30,
    borderWidth: 1,
    marginRight: 10,
  },
  exampleText: {
    fontSize: 14,
    fontWeight: '600',
  },
  generateButtonContainer: {
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#9C6ADE',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 25,
    elevation: 12,
  },
  generateButton: {
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  stepIndicatorContainer: {
    flexDirection: 'row',
    gap: 6,
    marginLeft: 8,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  stepDotActive: {
    backgroundColor: '#FFFFFF',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  enhancedCard: {
    borderRadius: 20,
    padding: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(156, 106, 222, 0.3)',
  },
  enhancedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  enhancedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  enhancedTitle: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  enhancedPrompt: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '500',
    marginBottom: 12,
  },
  originalPrompt: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  hintContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 40,
    overflow: 'hidden',
    gap: 8,
  },
  hintText: {
    fontSize: 13,
    fontWeight: '400',
  },
});