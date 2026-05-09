// app/(tabs)/theory.tsx
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Советы по промптам (расширенные)
const PROMPT_TIPS = [
  { title: 'Нақты болыңыз', description: '"Мысық" емес, "Терезе алдында отырған үлпілдек сұр мысық".', icon: 'info.circle' },
  { title: 'Стильді көрсетіңіз', description: 'Акварель, киберпанк, фотореалистік, аниме, майлы бояу.', icon: 'photo' },
  { title: 'Жарық пен композиция', description: 'Алтын сағат, студиялық жарық, кең бұрыш, макро.', icon: 'wand.and.stars' },
  { title: 'Саналы модификаторлар', description: '8k, highly detailed, sharp focus, cinematic, masterpiece.', icon: 'info.circle' },
  { title: 'Негативті промпт', description: 'Кейбір жүйелерде не болмауы керектігін көрсетуге болады.', icon: 'trash' },
  { title: 'Қысқа әрі нұсқа', description: '2-3 сөйлем жеткілікті, артық сөзден аулақ болыңыз.', icon: 'info.circle' },
  { title: 'Контекст қосыңыз', description: 'Мысалы, "ғарыш кемесі" орнына "жұлдызды аспанда ұшып бара жатқан ғарыш кемесі".', icon: 'book.fill' },
  { title: 'Түстерді сипаттаңыз', description: 'Ашық қызыл, пастельді реңктер, монохромды.', icon: 'photo' },
];

// Исторические вехи
const HISTORY_MILESTONES = [
  { year: '2014', title: 'GAN пайда болуы', description: 'Ian Goodfellow генеративті-адверсариалды желілерді (GAN) ұсынды.', icon: 'house.fill' },
  { year: '2021', title: 'DALL·E', description: 'OpenAI мәтін бойынша сурет салатын алғашқы үлкен модельді таныстырды.', icon: 'wand.and.stars' },
  { year: '2022', title: 'Stable Diffusion', description: 'Ашық бастапқы кодты модель жарияланып, жаппай қолданыс басталды.', icon: 'photo' },
  { year: '2023', title: 'Midjourney v5 / DALL·E 3', description: 'Фотореализм мен сапа күрт өсті.', icon: 'info.circle' },
  { year: '2024', title: 'FLUX.1', description: 'Black Forest Labs компаниясының сапасы бойынша көшбасшы моделі.', icon: 'wand.and.stars' },
  { year: '2025', title: 'Нейрожелілер күнделікті өмірде', description: 'AI генераторлар дизайн, ойын, кино және жарнамада кең қолданылады.', icon: 'book.fill' },
];

// Глоссарий
const GLOSSARY = [
  { term: 'Диффузиялық модель', definition: 'Кездейсоқ шудан бастап, біртіндеп нақты суретке айналдыратын алгоритм.' },
  { term: 'Промпт', definition: 'AI-ға берілетін мәтіндік сипаттама немесе нұсқау.' },
  { term: 'Промпт инженериясы', definition: 'Қажетті нәтиже алу үшін промпттерді дұрыс құрастыру өнері.' },
  { term: 'Негативті промпт', definition: 'Суретте болмауы керек элементтер тізімі.' },
  { term: 'Энкодер', definition: 'Мәтінді нейрожелі түсінетін сандық векторға түрлендіретін компонент.' },
  { term: 'Декодер', definition: 'Сандық векторды кері қарай суретке айналдыратын компонент.' },
  { term: 'CFG (Classifier-Free Guidance)', definition: 'Промптке сәйкестік деңгейін реттейтін параметр.' },
];

export default function TheoryScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const insets = useSafeAreaInsets();
  const isDark = colorScheme === 'dark';

  const [activeTab, setActiveTab] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const indicatorPosition = useRef(new Animated.Value(0)).current;

  const tabs = ['📘 Негіздер', '💡 Кеңестер', '📜 Тарих', '📖 Глоссарий'];

  useEffect(() => {
    Animated.spring(indicatorPosition, {
      toValue: activeTab,
      useNativeDriver: true,
      tension: 50,
      friction: 7,
    }).start();
  }, [activeTab]);

  const switchTab = (index: number) => {
    if (index === activeTab) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 10, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      setActiveTab(index);
      fadeAnim.setValue(0);
      slideAnim.setValue(-10);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    });
  };

  const renderTabContent = () => {
    const content = (() => {
      switch (activeTab) {
        case 0: // Основы
          return (
            <View style={styles.tabContent}>
              <BlurView intensity={20} tint={isDark ? 'dark' : 'light'} style={[styles.card, { backgroundColor: theme.surface + '30' }]}>
                <View style={styles.cardHeader}>
                  <IconSymbol name="info.circle" size={24} color={theme.accent} />
                  <Text style={[styles.cardTitle, { color: theme.text }]}>Генеративті AI дегеніміз не?</Text>
                </View>
                <Text style={[styles.paragraph, { color: theme.textSecondary }]}>
                  Генеративті жасанды интеллект — бұл мәтін, сурет, музыка немесе басқа да мазмұн түрлерін 
                  өздігінен жасай алатын алгоритмдер жиынтығы. Олар үлкен деректер жиынында оқытылып, 
                  адам шығармашылығына ұқсас нәтижелер береді.
                </Text>
                <Text style={[styles.paragraph, { color: theme.textSecondary, marginTop: 12 }]}>
                  Сурет генерациялау саласында ең танымал модельдер — диффузиялық модельдер (Diffusion Models). 
                  Олар кездейсоқ шудан бастап, біртіндеп нақты суретке айналдырады.
                </Text>
              </BlurView>

              <BlurView intensity={20} tint={isDark ? 'dark' : 'light'} style={[styles.card, { backgroundColor: theme.surface + '30', marginTop: 20 }]}>
                <View style={styles.cardHeader}>
                  <IconSymbol name="wand.and.stars" size={24} color={theme.accent} />
                  <Text style={[styles.cardTitle, { color: theme.text }]}>Қалай жұмыс істейді?</Text>
                </View>
                {[
                  { step: '1', title: 'Мәтінді түсіну', desc: 'Сіздің мәтініңіз (промпт) арнайы энкодер арқылы сандық векторға айналады.' },
                  { step: '2', title: 'Шудан бастау', desc: 'Бастапқы кездейсоқ шу (толық хаос) суреті жасалады.' },
                  { step: '3', title: 'Диффузия процесі', desc: 'Нейрожелі бірнеше қадаммен шуды азайтып, мәтінге сәйкес сурет құрастырады.' },
                  { step: '4', title: 'Декодтау', desc: 'Соңғы сандық матрица пикселдерге айналдырылып, дайын сурет шығады.' },
                ].map((item, index) => (
                  <View key={index} style={styles.stepItem}>
                    <View style={[styles.stepNumber, { backgroundColor: theme.accent + '20' }]}>
                      <Text style={[styles.stepNumberText, { color: theme.accent }]}>{item.step}</Text>
                    </View>
                    <View style={styles.stepTextContainer}>
                      <Text style={[styles.stepTitle, { color: theme.text }]}>{item.title}</Text>
                      <Text style={[styles.stepDescription, { color: theme.textSecondary }]}>{item.desc}</Text>
                    </View>
                  </View>
                ))}
              </BlurView>

              <BlurView intensity={20} tint={isDark ? 'dark' : 'light'} style={[styles.card, { backgroundColor: theme.surface + '30', marginTop: 20 }]}>
                <View style={styles.cardHeader}>
                  <IconSymbol name="photo" size={24} color={theme.accent} />
                  <Text style={[styles.cardTitle, { color: theme.text }]}>AI Brush ерекшеліктері</Text>
                </View>
                <Text style={[styles.paragraph, { color: theme.textSecondary }]}>
                  AI Brush — бұл генеративті AI мүмкіндіктерін көрсететін зерттеу жобасы. Қосымша Gemini API көмегімен 
                  пайдаланушының промптін жақсартып, Pollinations.ai арқылы жоғары сапалы суреттер генерациялайды.
                </Text>
              </BlurView>
            </View>
          );
        case 1: // Советы
          return (
            <View style={styles.tabContent}>
              <Text style={[styles.sectionDescription, { color: theme.textSecondary, marginBottom: 16 }]}>
                Жақсы сурет алу үшін дұрыс промпт жазу өнері «промпт инженериясы» деп аталады.
              </Text>
              {PROMPT_TIPS.map((tip, index) => (
                <BlurView
                  key={index}
                  intensity={20}
                  tint={isDark ? 'dark' : 'light'}
                  style={[styles.tipCard, { backgroundColor: theme.surface + '30' }]}
                >
                  <View style={styles.tipHeader}>
                    <LinearGradient
                      colors={[theme.accent, theme.primary]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.tipIconGradient}
                    >
                      <Text style={styles.tipIconText}>{index + 1}</Text>
                    </LinearGradient>
                    <IconSymbol name={tip.icon} size={18} color={theme.accent} />
                    <Text style={[styles.tipTitle, { color: theme.text }]}>{tip.title}</Text>
                  </View>
                  <Text style={[styles.tipDescription, { color: theme.textSecondary }]}>
                    {tip.description}
                  </Text>
                </BlurView>
              ))}
            </View>
          );
        case 2: // История
          return (
            <View style={styles.tabContent}>
              <View style={styles.timeline}>
                {HISTORY_MILESTONES.map((item, index) => (
                  <View key={index} style={styles.timelineItem}>
                    <View style={styles.timelineLeft}>
                      <Text style={[styles.timelineYear, { color: theme.accent }]}>{item.year}</Text>
                      <View style={[styles.timelineLine, { backgroundColor: theme.border }]} />
                    </View>
                    <View style={styles.timelineRight}>
                      <BlurView
                        intensity={20}
                        tint={isDark ? 'dark' : 'light'}
                        style={[styles.timelineCard, { backgroundColor: theme.surface + '40' }]}
                      >
                        <View style={styles.timelineHeader}>
                          <IconSymbol name={item.icon} size={18} color={theme.accent} />
                          <Text style={[styles.timelineTitle, { color: theme.text }]}>{item.title}</Text>
                        </View>
                        <Text style={[styles.timelineDescription, { color: theme.textSecondary }]}>
                          {item.description}
                        </Text>
                      </BlurView>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          );
        case 3: // Глоссарий
          return (
            <View style={styles.tabContent}>
              {GLOSSARY.map((item, index) => (
                <BlurView
                  key={index}
                  intensity={20}
                  tint={isDark ? 'dark' : 'light'}
                  style={[styles.glossaryCard, { backgroundColor: theme.surface + '30' }]}
                >
                  <Text style={[styles.glossaryTerm, { color: theme.accent }]}>{item.term}</Text>
                  <Text style={[styles.glossaryDefinition, { color: theme.textSecondary }]}>
                    {item.definition}
                  </Text>
                </BlurView>
              ))}
            </View>
          );
        default:
          return null;
      }
    })();

    return (
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }}
      >
        {content}
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['left', 'right', 'top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      <View style={styles.header}>
        <LinearGradient
          colors={[theme.accent, theme.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerIconGradient}
        >
          <IconSymbol name="book.fill" size={28} color="#FFFFFF" />
        </LinearGradient>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Энциклопедия</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          AI сурет генерациясы туралы толық ақпарат
        </Text>
      </View>

      <View style={styles.tabBarContainer}>
        <BlurView
          intensity={40}
          tint={isDark ? 'dark' : 'light'}
          style={[styles.tabBar, { backgroundColor: theme.surface + '60' }]}
        >
          {tabs.map((tab, index) => (
            <TouchableOpacity
              key={index}
              style={styles.tabItem}
              onPress={() => switchTab(index)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: activeTab === index ? theme.accent : theme.textSecondary },
                ]}
                numberOfLines={1}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
          <Animated.View
            style={[
              styles.tabIndicator,
              {
                backgroundColor: theme.accent,
                transform: [
                  {
                    translateX: indicatorPosition.interpolate({
                      inputRange: [0, 1, 2, 3],
                      outputRange: [0, SCREEN_WIDTH / 4, (SCREEN_WIDTH / 4) * 2, (SCREEN_WIDTH / 4) * 3],
                    }),
                  },
                ],
              },
            ]}
          />
        </BlurView>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 30 }]}
        showsVerticalScrollIndicator={false}
      >
        {renderTabContent()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 16 },
  headerIconGradient: {
    width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    marginBottom: 12, shadowColor: '#9C6ADE', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 8,
  },
  headerTitle: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 14, marginTop: 4, textAlign: 'center' },
  tabBarContainer: { paddingHorizontal: 20, marginBottom: 16 },
  tabBar: { flexDirection: 'row', borderRadius: 30, padding: 4, overflow: 'hidden', position: 'relative' },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: 'center', zIndex: 1 },
  tabText: { fontSize: 13, fontWeight: '600' },
  tabIndicator: {
    position: 'absolute', bottom: 4, left: 4,
    width: (SCREEN_WIDTH - 48) / 4, height: 3, borderRadius: 3,
  },
  scrollContent: { paddingHorizontal: 20 },
  tabContent: { paddingBottom: 20 },
  card: { borderRadius: 20, padding: 18, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  paragraph: { fontSize: 15, lineHeight: 23 },
  stepItem: { flexDirection: 'row', marginBottom: 18 },
  stepNumber: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 14, marginTop: 2 },
  stepNumberText: { fontSize: 16, fontWeight: '700' },
  stepTextContainer: { flex: 1 },
  stepTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  stepDescription: { fontSize: 14, lineHeight: 20 },
  sectionDescription: { fontSize: 15, lineHeight: 22 },
  tipCard: { borderRadius: 20, padding: 16, marginBottom: 12, overflow: 'hidden' },
  tipHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10 },
  tipIconGradient: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tipIconText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  tipTitle: { fontSize: 16, fontWeight: '700', flex: 1 },
  tipDescription: { fontSize: 14, lineHeight: 20, paddingLeft: 48 },
  timeline: { marginTop: 8 },
  timelineItem: { flexDirection: 'row', marginBottom: 20 },
  timelineLeft: { width: 60, alignItems: 'flex-end', paddingRight: 16 },
  timelineYear: { fontSize: 16, fontWeight: '700' },
  timelineLine: { width: 2, flex: 1, marginTop: 8 },
  timelineRight: { flex: 1 },
  timelineCard: { borderRadius: 16, padding: 14, overflow: 'hidden' },
  timelineHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  timelineTitle: { fontSize: 15, fontWeight: '700' },
  timelineDescription: { fontSize: 13, lineHeight: 18 },
  glossaryCard: { borderRadius: 16, padding: 16, marginBottom: 12, overflow: 'hidden' },
  glossaryTerm: { fontSize: 16, fontWeight: '700', marginBottom: 6 },
  glossaryDefinition: { fontSize: 14, lineHeight: 20 },
});