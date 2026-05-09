// app/(tabs)/models.tsx
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    Dimensions,
    Linking,
    Modal,
    Platform,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CONTAINER_PADDING = 16;

// Полный список моделей
const AI_MODELS = [
  {
    id: 'flux-dev',
    name: 'FLUX.1 [dev]',
    provider: 'Black Forest Labs',
    description: '12B параметрлі, жоғары сапалы суреттер жасайтын алдыңғы қатарлы модель. Prompt түсіну қабілеті өте жоғары.',
    features: ['12B параметр', 'Жоғары дәлдік', 'Ашық салмақтар'],
    pricing: 'Тегін (коммерциялық емес)',
    url: 'https://huggingface.co/black-forest-labs/FLUX.1-dev',
    icon: '🔥',
    color: '#8B5CF6',
    rating: 4.9,
    level: 'Кәсіби',
    bestFor: ['Фотореализм', 'Күрделі композиция'],
    type: 'Diffusion',
    parameters: '12B',
  },
  {
    id: 'flux-schnell',
    name: 'FLUX.1 [schnell]',
    provider: 'Black Forest Labs',
    description: 'FLUX.1-дің жылдам нұсқасы. Сапасы сәл төмен, бірақ генерация уақыты қысқа.',
    features: ['Жылдам', 'Жеңіл', 'Ашық салмақтар'],
    pricing: 'Тегін',
    url: 'https://huggingface.co/black-forest-labs/FLUX.1-schnell',
    icon: '⚡',
    color: '#10B981',
    rating: 4.6,
    level: 'Орта',
    bestFor: ['Жылдам прототиптеу', 'Итерация'],
    type: 'Diffusion',
    parameters: '12B',
  },
  {
    id: 'sd-xl',
    name: 'Stable Diffusion XL',
    provider: 'Stability AI',
    description: 'Кеңінен қолданылатын ашық модель. 1024x1024 негізгі рұқсатымен жоғары сапалы суреттер.',
    features: ['Ашық код', 'Үлкен қауымдастық', 'Lora қолдауы'],
    pricing: 'Тегін',
    url: 'https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0',
    icon: '🎨',
    color: '#8B5CF6',
    rating: 4.7,
    level: 'Орта',
    bestFor: ['Жалпы мақсат', 'Fine-tuning'],
    type: 'Diffusion',
    parameters: '2.6B',
  },
  {
    id: 'sd-3.5',
    name: 'Stable Diffusion 3.5',
    provider: 'Stability AI',
    description: 'Соңғы буын, мәтінді жақсы түсінеді және әртүрлі стильдерде жұмыс істейді.',
    features: ['Жақсартылған prompt', 'Көп стиль', 'Ашық салмақтар'],
    pricing: 'Тегін (коммерциялық емес)',
    url: 'https://huggingface.co/stabilityai/stable-diffusion-3.5-large',
    icon: '🌟',
    color: '#EC4899',
    rating: 4.8,
    level: 'Кәсіби',
    bestFor: ['Көркем суреттер', 'Дизайн'],
    type: 'Diffusion',
    parameters: '8B',
  },
  {
    id: 'dalle3',
    name: 'DALL·E 3',
    provider: 'OpenAI',
    description: 'Мәтіндік сипаттаманы терең түсініп, жоғары сапалы, контекстке бай суреттер жасайды.',
    features: ['Терең түсіну', 'Жоғары сапа', 'Қауіпсіздік'],
    pricing: 'Ақылы (API)',
    url: 'https://openai.com/dall-e-3',
    icon: '🎯',
    color: '#10A37F',
    rating: 4.9,
    level: 'Кәсіби',
    bestFor: ['Күрделі сахналар', 'Нақты нұсқаулар'],
    type: 'Diffusion',
    parameters: '~12B',
  },
  {
    id: 'midjourney',
    name: 'Midjourney v6',
    provider: 'Midjourney',
    description: 'Көркемдік сапасы жоғары, әсіресе фантастикалық және атмосфералық суреттерде үздік.',
    features: ['Көркем стиль', 'Қауымдастық', 'Жылдам итерация'],
    pricing: 'Ақылы',
    url: 'https://www.midjourney.com',
    icon: '🖼️',
    color: '#1E1E1E',
    rating: 4.8,
    level: 'Кәсіби',
    bestFor: ['Көркем өнер', 'Концепт-арт'],
    type: 'Diffusion',
    parameters: '~10B',
  },
  {
    id: 'imagen-3',
    name: 'Imagen 3',
    provider: 'Google',
    description: 'Google-дың ең соңғы сурет генераторы. Фотореализм мен детальдарда жоғары көрсеткіш.',
    features: ['Фотореализм', 'Мәтінді дұрыс көрсету', 'Vertex AI'],
    pricing: 'Ақылы',
    url: 'https://deepmind.google/technologies/imagen-3/',
    icon: '📸',
    color: '#4285F4',
    rating: 4.7,
    level: 'Кәсіби',
    bestFor: ['Фотореалистік суреттер', 'Маркетинг'],
    type: 'Diffusion',
    parameters: '~8B',
  },
  {
    id: 'playground-v2.5',
    name: 'Playground v2.5',
    provider: 'Playground',
    description: '1024x1024 рұқсатта жылдам әрі сапалы генерация. Тегін тирі бар.',
    features: ['Тегін', 'Жылдам', 'Әртүрлі стиль'],
    pricing: 'Тегін / Ақылы',
    url: 'https://www.gptunnel.ru/ru/blog/try-playground-v-2-5',
    icon: '🏞️',
    color: '#22C55E',
    rating: 4.5,
    level: 'Орта',
    bestFor: ['Әлеуметтік медиа', 'Жылдам генерация'],
    type: 'Diffusion',
    parameters: '2.6B',
  },
  {
    id: 'kandinsky-3',
    name: 'Kandinsky 3.1',
    provider: 'Sber AI',
    description: 'Орыс және ағылшын тілдерін жақсы түсінетін, көркем стильге бейім модель.',
    features: ['Көптілді', 'Көркем', 'Ашық салмақ'],
    pricing: 'Тегін',
    url: 'https://huggingface.co/ai-forever/Kandinsky-3.1',
    icon: '🇷🇺',
    color: '#EF4444',
    rating: 4.4,
    level: 'Орта',
    bestFor: ['Иллюстрация', 'Шығармашылық'],
    type: 'Diffusion',
    parameters: '11B',
  },
  {
    id: 'pixart-sigma',
    name: 'PixArt-Σ',
    provider: 'PixArt',
    description: 'Жылдам әрі тиімді диффузиялық модель, 1024px суреттерді 0.5 секундта генерациялайды.',
    features: ['Өте жылдам', 'Тиімді', 'Ашық салмақ'],
    pricing: 'Тегін',
    url: 'https://huggingface.co/PixArt-alpha/PixArt-Sigma',
    icon: '⏱️',
    color: '#F59E0B',
    rating: 4.5,
    level: 'Орта',
    bestFor: ['Real-time генерация', 'Төмен ресурс'],
    type: 'Diffusion',
    parameters: '0.6B',
  },
];

export default function ModelsScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedModel, setSelectedModel] = useState<typeof AI_MODELS[0] | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [savedModels, setSavedModels] = useState<string[]>([]);

  const categories = useMemo(() => {
    const baseCategories = [
      { id: 'all', name: 'Барлығы', count: AI_MODELS.length, color: theme.accent },
      { id: 'free', name: 'Тегін', count: AI_MODELS.filter(m => m.pricing.includes('Тегін')).length, color: theme.success },
      { id: 'professional', name: 'Кәсіби', count: AI_MODELS.filter(m => m.level === 'Кәсіби').length, color: theme.accent },
      { id: 'medium', name: 'Орта', count: AI_MODELS.filter(m => m.level === 'Орта').length, color: theme.textSecondary },
    ];
    return [
      ...baseCategories,
      { id: 'favorites', name: 'Таңдаулы', count: savedModels.length, color: theme.error },
    ];
  }, [theme, savedModels]);

  const filteredModels = useMemo(() => {
    let filtered = AI_MODELS;

    if (activeCategory === 'favorites') {
      filtered = filtered.filter(m => savedModels.includes(m.id));
    } else if (activeCategory !== 'all') {
      filtered = filtered.filter(m => {
        if (activeCategory === 'free') return m.pricing.includes('Тегін');
        if (activeCategory === 'professional') return m.level === 'Кәсіби';
        if (activeCategory === 'medium') return m.level === 'Орта';
        return true;
      });
    }

    if (searchQuery) {
      filtered = filtered.filter(m =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  }, [activeCategory, searchQuery, savedModels]);

  const handleModelPress = (model: typeof AI_MODELS[0]) => {
    setSelectedModel(model);
    setModalVisible(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleOpenLink = (url: string) => {
    Linking.openURL(url).catch(() => Alert.alert('Қате', 'Сілтемені ашу мүмкін болмады'));
  };

  const handleSaveModel = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSavedModels(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleShare = async (model: typeof AI_MODELS[0]) => {
    try {
      await Share.share({
        message: `${model.name} (${model.provider})\n${model.description}\nПараметрлер: ${model.parameters}\nБағасы: ${model.pricing}\n${model.url}`,
      });
    } catch (error) {
      Alert.alert('Қате', 'Бөлісу мүмкін болмады');
    }
  };

  const renderModelCard = (model: typeof AI_MODELS[0]) => (
    <TouchableOpacity
      key={model.id}
      style={[styles.modelCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
      onPress={() => handleModelPress(model)}
      activeOpacity={0.9}
    >
      <View style={styles.cardHeader}>
        <View style={styles.modelTitleRow}>
          <LinearGradient
            colors={[model.color + '20', model.color + '05']}
            style={styles.iconGradient}
          >
            <Text style={styles.modelIcon}>{model.icon}</Text>
          </LinearGradient>
          <View style={styles.titleContainer}>
            <Text style={[styles.modelName, { color: theme.text }]} numberOfLines={1}>{model.name}</Text>
            <Text style={[styles.modelProvider, { color: theme.textSecondary }]}>{model.provider}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => handleSaveModel(model.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <IconSymbol
            name={savedModels.includes(model.id) ? 'heart.fill' : 'heart'}
            size={20}
            color={savedModels.includes(model.id) ? theme.error : theme.textSecondary}
          />
        </TouchableOpacity>
      </View>
      <Text style={[styles.modelDescription, { color: theme.text }]} numberOfLines={2}>
        {model.description}
      </Text>
      <View style={styles.tagsContainer}>
        <View style={[styles.tag, { backgroundColor: model.color + '15' }]}>
          <Text style={[styles.tagText, { color: model.color }]}>{model.type}</Text>
        </View>
        <View style={[styles.tag, { backgroundColor: theme.textSecondary + '15' }]}>
          <Text style={[styles.tagText, { color: theme.textSecondary }]}>{model.parameters}</Text>
        </View>
      </View>
      <View style={styles.cardFooter}>
        <View style={[styles.levelBadge, { backgroundColor: model.color + '20' }]}>
          <Text style={[styles.levelText, { color: model.color }]}>{model.level}</Text>
        </View>
        <View style={styles.ratingContainer}>
          <IconSymbol name="star.fill" size={14} color="#F59E0B" />
          <Text style={[styles.ratingText, { color: theme.text }]}>{model.rating}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['left', 'right', 'top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
      >
        {/* Заголовок */}
        <View style={styles.header}>
          <LinearGradient
            colors={[theme.accent, theme.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerIcon}
          >
            <IconSymbol name="wand.and.stars" size={28} color="#FFFFFF" />
          </LinearGradient>
          <Text style={[styles.title, { color: theme.text }]}>AI Модельдер</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Сурет генерациялауға арналған үздік нейрожелілер
          </Text>
        </View>

        {/* Поиск */}
        <View style={[styles.searchContainer, { backgroundColor: theme.background }]}>
          <View style={[styles.searchInputContainer, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <IconSymbol name="magnifyingglass" size={18} color={theme.textSecondary} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Модель немесе провайдер..."
              placeholderTextColor={theme.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <IconSymbol name="xmark.circle.fill" size={18} color={theme.textSecondary} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Категории */}
        <View style={styles.categoriesSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesContent}>
            {categories.map(cat => {
              const isSelected = activeCategory === cat.id;
              const isFavoriteCategory = cat.id === 'favorites';
              const backgroundColor = isSelected
                ? (isFavoriteCategory ? theme.error : cat.color)
                : theme.surface;
              const textColor = isSelected ? '#fff' : (isFavoriteCategory ? theme.error : theme.text);

              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryButton,
                    {
                      backgroundColor,
                      borderColor: theme.border,
                      height: 44,
                    },
                  ]}
                  onPress={() => { setActiveCategory(cat.id); Haptics.selectionAsync(); }}
                >
                  {isFavoriteCategory && (
                    <IconSymbol name="heart.fill" size={14} color={isSelected ? '#fff' : theme.error} />
                  )}
                  <Text style={[styles.categoryText, { color: textColor }]}>
                    {cat.name}
                  </Text>
                  <View style={[
                    styles.categoryCount,
                    { backgroundColor: isSelected ? 'rgba(255,255,255,0.3)' : theme.background }
                  ]}>
                    <Text style={[styles.categoryCountText, { color: isSelected ? '#fff' : (isFavoriteCategory ? theme.error : cat.color) }]}>
                      {cat.count}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Сетка моделей */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Қолжетімді модельдер</Text>
            <Text style={[styles.sectionCount, { color: theme.textSecondary }]}>{filteredModels.length} модель</Text>
          </View>
          {filteredModels.length === 0 ? (
            <View style={styles.emptyState}>
              <IconSymbol name="magnifyingglass" size={48} color={theme.textSecondary} />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>Ештеңе табылмады</Text>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                {activeCategory === 'favorites' ? 'Таңдаулы модельдер жоқ' : 'Басқа сұрау енгізіңіз'}
              </Text>
            </View>
          ) : (
            <View style={styles.modelsGrid}>
              {filteredModels.map(model => renderModelCard(model))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Модальное окно */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={styles.modalSafeArea} edges={['top', 'bottom']}>
          <BlurView intensity={90} tint={isDark ? 'dark' : 'light'} style={[styles.modalContainer, { backgroundColor: theme.background + 'CC' }]}>
            {selectedModel && (
              <>
                <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <IconSymbol name="xmark.circle.fill" size={28} color={theme.text} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleSaveModel(selectedModel.id)}>
                    <IconSymbol
                      name={savedModels.includes(selectedModel.id) ? 'heart.fill' : 'heart'}
                      size={28}
                      color={savedModels.includes(selectedModel.id) ? theme.error : theme.text}
                    />
                  </TouchableOpacity>
                </View>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalContent}>
                  <View style={styles.modalIconWrapper}>
                    <LinearGradient colors={[selectedModel.color + '20', selectedModel.color + '05']} style={styles.modalIconGradient}>
                      <Text style={styles.modalIcon}>{selectedModel.icon}</Text>
                    </LinearGradient>
                    <Text style={[styles.modalName, { color: theme.text }]}>{selectedModel.name}</Text>
                    <Text style={[styles.modalProvider, { color: theme.textSecondary }]}>{selectedModel.provider}</Text>
                  </View>
                  <Text style={[styles.modalDescription, { color: theme.text }]}>{selectedModel.description}</Text>

                  <View style={styles.modalSection}>
                    <Text style={[styles.modalSectionTitle, { color: theme.text }]}>Ерекшеліктері</Text>
                    <View style={styles.featuresList}>
                      {selectedModel.features.map((f, i) => (
                        <View key={i} style={[styles.featureItem, { backgroundColor: selectedModel.color + '15' }]}>
                          <IconSymbol name="checkmark.circle.fill" size={16} color={selectedModel.color} />
                          <Text style={[styles.featureText, { color: selectedModel.color }]}>{f}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  <View style={styles.modalInfoGrid}>
                    <View style={[styles.infoCard, { backgroundColor: theme.surface }]}>
                      <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Түрі</Text>
                      <Text style={[styles.infoValue, { color: theme.text }]}>{selectedModel.type}</Text>
                    </View>
                    <View style={[styles.infoCard, { backgroundColor: theme.surface }]}>
                      <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Параметрлер</Text>
                      <Text style={[styles.infoValue, { color: theme.text }]}>{selectedModel.parameters}</Text>
                    </View>
                    <View style={[styles.infoCard, { backgroundColor: theme.surface }]}>
                      <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Бағасы</Text>
                      <Text style={[styles.infoValue, { color: theme.text }]}>{selectedModel.pricing}</Text>
                    </View>
                    <View style={[styles.infoCard, { backgroundColor: theme.surface }]}>
                      <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Деңгейі</Text>
                      <Text style={[styles.infoValue, { color: theme.text }]}>{selectedModel.level}</Text>
                    </View>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={[styles.modalSectionTitle, { color: theme.text }]}>Үздік қолданысы</Text>
                    <View style={styles.bestForContainer}>
                      {selectedModel.bestFor.map((item, i) => (
                        <View key={i} style={[styles.bestForTag, { backgroundColor: selectedModel.color + '15' }]}>
                          <Text style={[styles.bestForText, { color: selectedModel.color }]}>{item}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </ScrollView>
                <View style={[styles.modalFooter, { borderTopColor: theme.border }]}>
                  <TouchableOpacity style={[styles.modalButton, { backgroundColor: theme.surface }]} onPress={() => handleShare(selectedModel)}>
                    <IconSymbol name="square.and.arrow.up" size={20} color={theme.text} />
                    <Text style={[styles.modalButtonText, { color: theme.text }]}>Бөлісу</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.modalButton, { backgroundColor: selectedModel.color }]} onPress={() => handleOpenLink(selectedModel.url)}>
                    <IconSymbol name="paperplane.fill" size={20} color="#fff" />
                    <Text style={[styles.modalButtonText, { color: '#fff' }]}>Құжаттама</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </BlurView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: CONTAINER_PADDING, paddingBottom: 20 },
  header: { alignItems: 'center', paddingTop: Platform.OS === 'ios' ? 10 : 20, paddingBottom: 20 },
  headerIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 6 },
  subtitle: { fontSize: 15, textAlign: 'center', paddingHorizontal: 20 },
  searchContainer: { paddingVertical: 8 },
  searchInputContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, paddingHorizontal: 14, height: 48, borderWidth: 1 },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 16 },
  categoriesSection: { paddingVertical: 12 },
  categoriesContent: { gap: 8, paddingRight: CONTAINER_PADDING, alignItems: 'center' },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 30,
    borderWidth: 1,
    gap: 6,
    height: 44,
  },
  categoryText: { fontSize: 14, fontWeight: '500' },
  categoryCount: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12, minWidth: 24, alignItems: 'center' },
  categoryCountText: { fontSize: 12, fontWeight: '600' },
  section: { marginTop: 8 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontWeight: '700' },
  sectionCount: { fontSize: 14 },
  modelsGrid: { gap: 12 },
  modelCard: { borderRadius: 20, borderWidth: 1, padding: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  modelTitleRow: { flexDirection: 'row', flex: 1, alignItems: 'center' },
  iconGradient: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  modelIcon: { fontSize: 22 },
  titleContainer: { flex: 1 },
  modelName: { fontSize: 17, fontWeight: '700', marginBottom: 2 },
  modelProvider: { fontSize: 13 },
  modelDescription: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  tagsContainer: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  tagText: { fontSize: 12, fontWeight: '500' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  levelBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  levelText: { fontSize: 12, fontWeight: '600' },
  ratingContainer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 14, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  emptyText: { fontSize: 14 },
  modalSafeArea: { flex: 1, backgroundColor: 'transparent' },
  modalContainer: { flex: 1, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1 },
  modalContent: { padding: 20, paddingBottom: 40 },
  modalIconWrapper: { alignItems: 'center', marginBottom: 20 },
  modalIconGradient: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  modalIcon: { fontSize: 36 },
  modalName: { fontSize: 24, fontWeight: '700', marginBottom: 4, textAlign: 'center' },
  modalProvider: { fontSize: 16, textAlign: 'center' },
  modalDescription: { fontSize: 16, lineHeight: 24, marginBottom: 24, textAlign: 'center' },
  modalSection: { marginBottom: 24 },
  modalSectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 14 },
  featuresList: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  featureItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, gap: 8 },
  featureText: { fontSize: 14, fontWeight: '500' },
  modalInfoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  infoCard: { flexBasis: '47%', padding: 14, borderRadius: 16, alignItems: 'center' },
  infoLabel: { fontSize: 13, marginBottom: 6 },
  infoValue: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  bestForContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  bestForTag: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  bestForText: { fontSize: 14, fontWeight: '500' },
  modalFooter: { flexDirection: 'row', padding: 20, borderTopWidth: 1, gap: 12 },
  modalButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 16, gap: 8 },
  modalButtonText: { fontSize: 16, fontWeight: '600' },
});