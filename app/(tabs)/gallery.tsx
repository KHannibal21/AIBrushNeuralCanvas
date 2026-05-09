// app/(tabs)/gallery.tsx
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
    Image,
    Modal,
    Platform,
    RefreshControl,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const ITEM_MARGIN = 8;
const CONTAINER_PADDING = 16;
const ITEM_WIDTH = (width - (CONTAINER_PADDING * 2) - ITEM_MARGIN) / COLUMN_COUNT;
const CATEGORY_BUTTON_HEIGHT = 44;
const CATEGORIES_SCROLL_HEIGHT = 35;

// ВЕСЬ ВАШ СПИСОК ИЗОБРАЖЕНИЙ
const EXAMPLE_IMAGES = [
  {
    id: '1',
    url: 'https://thumbs.dreamstime.com/b/%D0%BA%D0%BE%D1%88%D0%BA%D0%B0-%D0%BB%D0%B5%D1%82%D0%B0%D0%B5%D1%82-%D0%BD%D0%B0-%D0%BE%D0%B1%D0%BB%D0%B0%D0%BA%D0%B0%D1%85-%D0%B8-%D0%BA%D1%83%D1%80%D0%B8%D1%82-%D0%B2-%D0%B3%D0%BE%D0%BB%D1%83%D0%B1%D0%BE%D0%BC-%D0%BD%D0%B5%D0%B1%D0%B5-%D1%81%D0%BE%D0%B7%D0%B4%D0%B0%D0%BD%D0%BD%D0%BE%D0%BC-%D1%81-%D0%BF%D0%BE%D0%BC%D0%BE%D1%89%D1%8C%D1%8E-274690434.jpg',
    prompt: 'Көк аспанда ұшатын мысық',
    category: 'fantasy',
    description: 'AI арқылы жасалған қызықты фантастикалық сурет',
    likes: 245,
    downloads: 189,
    createdAt: '2024-01-15',
    style: 'cartoon',
    color: '#FF6B6B',
    author: 'AI Painter',
  },
  {
    id: '2',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800',
    prompt: 'Күн батқандағы таулы пейзаж',
    category: 'realistic',
    description: 'Табиғаттың әдемі көрінісі, AI арқылы жасалған',
    likes: 189,
    downloads: 156,
    createdAt: '2024-01-14',
    style: 'realistic',
    color: '#4A6FA5',
    author: 'AI Painter',
  },
  {
    id: '3',
    url: 'https://img.freepik.com/premium-photo/two-planets-night-sky-with-backdrop-stars-clouds-generative-ai_410516-80653.jpg',
    prompt: 'Ғарыштағы планеталар мен жұлдыздар',
    category: 'fantasy',
    description: 'Галактиканың сиқырлы әлемі',
    likes: 312,
    downloads: 234,
    createdAt: '2024-01-13',
    style: 'fantasy',
    color: '#9D4EDD',
    author: 'AI Painter',
  },
  {
    id: '4',
    url: 'https://img.freepik.com/premium-photo/fish-corals-underwater-world-red-world-generative-ai_170984-4442.jpg',
    prompt: 'Су асты әлемі мен түрлі-түсті балықтар',
    category: 'realistic',
    description: 'Теңіздің тереңдігіндегі өмір',
    likes: 178,
    downloads: 145,
    createdAt: '2024-01-12',
    style: 'realistic',
    color: '#4A6FA5',
    author: 'AI Painter',
  },
  {
    id: '5',
    url: 'https://thumbs.dreamstime.com/b/%D1%8F%D0%BF%D0%BE%D0%BD%D1%81%D0%BA%D0%B8%D0%B9-%D1%81%D0%B0%D0%B4-%D1%81-%D1%86%D0%B2%D0%B5%D1%82%D0%B5%D0%BD%D0%B8%D0%B5%D0%BC-%D1%81%D0%B0%D0%BA%D1%83%D1%80%D1%8B-%D0%B8-%D1%82%D1%80%D0%B0%D0%B4%D0%B8%D1%86%D0%B8%D0%BE%D0%BD%D0%BD%D0%BE%D0%B9-%D0%BF%D0%B0%D0%B3%D0%BE%D0%B4%D1%8B-%D1%83-%D0%B1%D0%B5%D0%B7%D0%BC%D1%8F%D1%82%D0%B5%D0%B6%D0%BD%D0%BE%D0%B3%D0%BE-399389353.jpg',
    prompt: 'Жапон бақшасы мен шыршалар',
    category: 'watercolor',
    description: 'Дәстүрлі жапон стиліндегі сурет',
    likes: 156,
    downloads: 123,
    createdAt: '2024-01-11',
    style: 'watercolor',
    color: '#87CEEB',
    author: 'AI Painter',
  },
  {
    id: '6',
    url: 'https://siriusmag.ru/site/glide/?fit=crop-center&w=1050&h=500&source_hash=2af74c2d00ebc7eca194bac52387c3a6&path=%2Ffiles%2Fmodels%2Fnews%2F2820%2F2820_main_image.png&s=61285b745e5065dcda7b19c424e918fa',
    prompt: 'Жаңа технологиялық қала',
    category: 'cyberpunk',
    description: 'Болашақтағы сымбаты қала',
    likes: 267,
    downloads: 198,
    createdAt: '2024-01-10',
    style: 'cyberpunk',
    color: '#00C9B7',
    author: 'AI Painter',
  },
  {
    id: '7',
    url: 'https://static.futureshareai.com/glb_features/ai_anime_girl_generator_1.webp',
    prompt: 'Аниме стиліндегі қыз',
    category: 'anime',
    description: 'Аниме кейіпкерінің портреті',
    likes: 289,
    downloads: 211,
    createdAt: '2024-01-09',
    style: 'anime',
    color: '#FF85A1',
    author: 'AI Painter',
  },
  {
    id: '8',
    url: 'https://img.freepik.com/premium-photo/2d-game-landscape-bridge-lake-pine-forest-16-bit-pixel-style-generative-ai_803320-7204.jpg',
    prompt: 'Пиксельдік ойын пейзажы',
    category: 'pixel_art',
    description: 'Ретро ойындар стиліндегі көрініс',
    likes: 145,
    downloads: 112,
    createdAt: '2024-01-08',
    style: 'pixel_art',
    color: '#32CD32',
    author: 'AI Painter',
  },
  {
    id: '9',
    url: 'https://st4.depositphotos.com/14827960/20428/i/450/depositphotos_204280716-stock-photo-national-traditional-decoration-yurt-ceiling.jpg',
    prompt: 'Шаңырақ пен ұлттық орнаменттер',
    category: 'oil_painting',
    description: 'Қазақтың дәстүрлі өнер стилі',
    likes: 198,
    downloads: 167,
    createdAt: '2024-01-07',
    style: 'oil_painting',
    color: '#D4A017',
    author: 'AI Painter',
  },
  {
    id: '10',
    url: 'https://img.freepik.com/premium-photo/winter-beauty-snow-covered-trees-create-tranquil-forest-landscape-generated-by-ai_188544-161174.jpg',
    prompt: 'Қысқы орман мен ақ қар',
    category: 'realistic',
    description: 'Қыстың суық бірақ әдемі көрінісі',
    likes: 167,
    downloads: 134,
    createdAt: '2024-01-06',
    style: 'realistic',
    color: '#4A6FA5',
    author: 'AI Painter',
  },
  {
    id: '11',
    url: 'https://img.freepik.com/premium-photo/guardian-kingdom-legendary-dragon-its-castle-generative-ai_153608-43027.jpg',
    prompt: 'Сиқырлы айдаһар мен қамал',
    category: 'fantasy',
    description: 'Ертегі әлемінің сиқырлы көрінісі',
    likes: 234,
    downloads: 189,
    createdAt: '2024-01-05',
    style: 'fantasy',
    color: '#9D4EDD',
    author: 'AI Painter',
  },
  {
    id: '12',
    url: 'https://img.freepik.com/premium-photo/floating-city-clouds_713660-27520.jpg',
    prompt: 'Бұлттар үстіндегі қала',
    category: 'fantasy',
    description: 'Аспандағы қаланың фантастикалық көрінісі',
    likes: 278,
    downloads: 201,
    createdAt: '2024-01-04',
    style: 'fantasy',
    color: '#9D4EDD',
    author: 'AI Painter',
  },
  {
    id: '13',
    url: 'https://thumbs.dreamstime.com/b/%D0%B4%D0%B8%D1%80%D0%B8%D0%B6%D0%B0%D0%B1%D0%BB%D1%8C-steampunk-%D0%BF%D1%80%D0%BE%D0%BB%D0%B5%D1%82%D0%B0%D0%B5%D1%82-%D0%BD%D0%B0%D0%B4-%D1%84%D0%B0%D0%BD%D1%82%D0%B0%D1%81%D1%82%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8-%D0%BF%D0%BE%D0%B4%D1%80%D0%BE%D0%B1%D0%BD%D1%8B%D0%BC-%D0%B3%D0%BE%D1%80%D0%BE%D0%B4%D0%BE%D0%BC-372875916.jpg',
    prompt: 'Стимпанк дирижаблі қала үстінде',
    category: 'fantasy',
    description: 'Стимпанк әлеміндегі әуе кемесі',
    likes: 301,
    downloads: 226,
    createdAt: '2024-01-03',
    style: 'fantasy',
    color: '#9D4EDD',
    author: 'AI Painter',
  },
  {
    id: '14',
    url: 'https://img.freepik.com/premium-photo/cyberpunk-city-street-night-with-neon-lights-futuristic-aesthetic_974729-159989.jpg',
    prompt: 'Неон шамдары бар киберпанк көше',
    category: 'cyberpunk',
    description: 'Болашақ қаланың түнгі көрінісі',
    likes: 342,
    downloads: 279,
    createdAt: '2024-01-02',
    style: 'cyberpunk',
    color: '#00C9B7',
    author: 'AI Painter',
  },
  {
    id: '15',
    url: 'https://img.freepik.com/premium-photo/samurai-background-cherry-blossoms-japan-ai_564714-4815.jpg',
    prompt: 'Сакура арасындағы самурай',
    category: 'anime',
    description: 'Аниме стиліндегі самурай',
    likes: 388,
    downloads: 301,
    createdAt: '2024-01-01',
    style: 'anime',
    color: '#FF85A1',
    author: 'AI Painter',
  },
  {
    id: '16',
    url: 'https://cdn.pixabay.com/photo/2024/06/03/17/22/ai-generated-8806945_1280.png',
    prompt: 'Ежелгі патшаның портреті',
    category: 'oil_painting',
    description: 'Майлы бояумен салынған классикалық портрет',
    likes: 214,
    downloads: 176,
    createdAt: '2023-12-31',
    style: 'oil_painting',
    color: '#D4A017',
    author: 'AI Painter',
  },
  {
    id: '17',
    url: 'https://static0.gamerantimages.com/wordpress/wp-content/uploads/wm/2025/09/aether-and-iron-trailer-still-frame-retro-futuristic-city-gold-color-scheme.jpg?w=1600&h=900&fit=crop',
    prompt: 'Ретро RPG қалашығы',
    category: 'pixel_art',
    description: '16-bit RPG ойыны стилінде',
    likes: 192,
    downloads: 148,
    createdAt: '2023-12-30',
    style: 'pixel_art',
    color: '#32CD32',
    author: 'AI Painter',
  },
  {
    id: '18',
    url: 'https://img.freepik.com/premium-photo/serene-mountain-lake-reflecting-sky-hills-clear-day_14117-745217.jpg',
    prompt: 'Таңғы таулы көл',
    category: 'watercolor',
    description: 'Акварельмен салынған табиғат',
    likes: 176,
    downloads: 139,
    createdAt: '2023-12-29',
    style: 'watercolor',
    color: '#87CEEB',
    author: 'AI Painter',
  },
  {
    id: '19',
    url: 'https://img.freepik.com/premium-photo/anime-style-image-dragon-with-bird-its-head-generative-ai_900833-22275.jpg',
    prompt: 'Мультфильм стиліндегі айдаһар',
    category: 'fantasy',
    description: 'Балаларға арналған мульт стиль',
    likes: 265,
    downloads: 210,
    createdAt: '2023-12-28',
    style: 'cartoon',
    color: '#FF6B6B',
    author: 'AI Painter',
  },
  {
    id: '20',
    url: 'https://img.freepik.com/premium-photo/grandmaster-old-man-with-long-hair-long-beard_862994-9385.jpg',
    prompt: 'Қарт адамның портреті',
    category: 'realistic',
    description: 'Фотореалистік портрет',
    likes: 221,
    downloads: 183,
    createdAt: '2023-12-27',
    style: 'realistic',
    color: '#4A6FA5',
    author: 'AI Painter',
  },
  {
    id: '21',
    url: 'https://img.freepik.com/premium-photo/futuristic-space-station-with-flashing-lights-sleek-design-orbiting-earth_124507-148810.jpg',
    prompt: 'Жер орбитасындағы станция',
    category: 'fantasy',
    description: 'Ғарыштағы футуристік станция',
    likes: 299,
    downloads: 244,
    createdAt: '2023-12-26',
    style: 'fantasy',
    color: '#9D4EDD',
    author: 'AI Painter',
  },
  {
    id: '22',
    url: 'https://forum.yesai.su/uploads/monthly_2024_08/large.file_859339.jpg.efdba281ee79f01eed42ec5dede29c5e.jpg',
    prompt: 'Киберпанк стиліндегі қыз',
    category: 'cyberpunk',
    description: 'Неон жарықтағы портрет',
    likes: 361,
    downloads: 298,
    createdAt: '2023-12-25',
    style: 'cyberpunk',
    color: '#00C9B7',
    author: 'AI Painter',
  },
  {
    id: '23',
    url: 'https://img.freepik.com/premium-photo/anime-girl-sitting-ledge-overlooking-city-night-generative-ai_958078-50087.jpg',
    prompt: 'Түнгі қаладағы аниме кейіпкер',
    category: 'anime',
    description: 'Қалалық аниме атмосферасы',
    likes: 314,
    downloads: 267,
    createdAt: '2023-12-24',
    style: 'anime',
    color: '#FF85A1',
    author: 'AI Painter',
  },
  {
    id: '24',
    url: 'https://img.freepik.com/premium-photo/stormy-sea-stormy-weathergenerative-ai_841229-1487.jpg',
    prompt: 'Дауылды теңіз',
    category: 'oil_painting',
    description: 'Классикалық майлы бояу стилі',
    likes: 203,
    downloads: 169,
    createdAt: '2023-12-23',
    style: 'oil_painting',
    color: '#D4A017',
    author: 'AI Painter',
  },
  {
    id: '25',
    url: 'https://img.freepik.com/premium-photo/pixel-art-spaceship-flying-through-space-with-planet-background_36682-110424.jpg',
    prompt: 'Ғарыш кемесі (pixel art)',
    category: 'pixel_art',
    description: 'Ретро ғарыш ойыны стилі',
    likes: 181,
    downloads: 147,
    createdAt: '2023-12-22',
    style: 'pixel_art',
    color: '#32CD32',
    author: 'AI Painter',
  },
  {
    id: '26',
    url: 'https://img.freepik.com/premium-photo/rainy-old-town-street-generative-ai_1160-3315.jpg',
    prompt: 'Ескі қаланың көшесі',
    category: 'watercolor',
    description: 'Акварельмен салынған қала',
    likes: 167,
    downloads: 129,
    createdAt: '2023-12-21',
    style: 'watercolor',
    color: '#87CEEB',
    author: 'AI Painter',
  },
  {
    id: '27',
    url: 'https://img.freepik.com/premium-photo/friendly-robot-assists-elderly-woman-her-home-offering-companionship-support_856795-75630.jpg',
    prompt: 'Достық робот',
    category: 'cartoon',
    description: 'Мультфильм стиліндегі робот',
    likes: 243,
    downloads: 195,
    createdAt: '2023-12-20',
    style: 'cartoon',
    color: '#FF6B6B',
    author: 'AI Painter',
  },
  {
    id: '28',
    url: 'https://img.freepik.com/premium-photo/sunset-desert-with-sun-setting-behin_670382-26391.jpg',
    prompt: 'Шөлдегі күн батуы',
    category: 'realistic',
    description: 'Фотореалистік табиғат көрінісі',
    likes: 209,
    downloads: 171,
    createdAt: '2023-12-19',
    style: 'realistic',
    color: '#4A6FA5',
    author: 'AI Painter',
  },
  {
    id: '29',
    url: 'https://forum.yesai.su/uploads/monthly_2025_04/large.file_2690050.jpg.eeb9a62a94591d1edac8ac83a63a0dac.jpg',
    prompt: 'Ормандағы эльф',
    category: 'fantasy',
    description: 'Фэнтези әлемінің кейіпкері',
    likes: 333,
    downloads: 287,
    createdAt: '2023-12-18',
    style: 'fantasy',
    color: '#9D4EDD',
    author: 'AI Painter',
  },
  {
    id: '30',
    url: 'https://img.stablecog.com/insecure/1920w/aHR0cHM6Ly9iLnN0YWJsZWNvZy5jb20vOTBlODlhOGUtZjM4ZC00NmVkLTk5MWYtZWNhYzI1NmVlNDdjLmpwZWc.webp',
    prompt: 'Жаңбырлы түндегі аниме қыз',
    category: 'anime',
    description: 'Неон және жаңбыр атмосферасы',
    likes: 402,
    downloads: 338,
    createdAt: '2023-12-17',
    style: 'anime',
    color: '#FF85A1',
    author: 'AI Painter',
  },
];

interface GalleryImage {
  id: string;
  url: string;
  prompt: string;
  category: string;
  description: string;
  likes: number;
  downloads: number;
  createdAt: string;
  style: string;
  color: string;
  author: string;
}

export default function GalleryScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'date' | 'likes' | 'downloads'>('likes');
  const [savedImages, setSavedImages] = useState<string[]>([]);

  const categories = useMemo(() => {
    const baseCategories = [
      { id: 'all', name: 'Барлығы', count: EXAMPLE_IMAGES.length, color: theme.accent },
      { id: 'realistic', name: 'Реалистік', count: EXAMPLE_IMAGES.filter(i => i.style === 'realistic').length, color: '#4A6FA5' },
      { id: 'cartoon', name: 'Мультфильм', count: EXAMPLE_IMAGES.filter(i => i.style === 'cartoon').length, color: '#FF6B6B' },
      { id: 'fantasy', name: 'Фэнтези', count: EXAMPLE_IMAGES.filter(i => i.style === 'fantasy').length, color: '#9D4EDD' },
      { id: 'anime', name: 'Аниме', count: EXAMPLE_IMAGES.filter(i => i.style === 'anime').length, color: '#FF85A1' },
      { id: 'cyberpunk', name: 'Киберпанк', count: EXAMPLE_IMAGES.filter(i => i.style === 'cyberpunk').length, color: '#00C9B7' },
      { id: 'watercolor', name: 'Акварель', count: EXAMPLE_IMAGES.filter(i => i.style === 'watercolor').length, color: '#87CEEB' },
      { id: 'oil_painting', name: 'Майлы бояу', count: EXAMPLE_IMAGES.filter(i => i.style === 'oil_painting').length, color: '#D4A017' },
      { id: 'pixel_art', name: 'Пиксельдік', count: EXAMPLE_IMAGES.filter(i => i.style === 'pixel_art').length, color: '#32CD32' },
    ];
    return [
      ...baseCategories,
      { id: 'favorites', name: 'Таңдаулы', count: savedImages.length, color: theme.error },
    ];
  }, [theme, savedImages]);

  const sortOptions = [
    { id: 'date', name: 'Жаңа', icon: 'calendar-outline' },
    { id: 'likes', name: 'Танымал', icon: 'heart-outline' },
    { id: 'downloads', name: 'Жүктеулер', icon: 'download-outline' },
  ];

  const filteredImages = useMemo(() => {
    let filtered = [...EXAMPLE_IMAGES];
    
    if (selectedCategory === 'favorites') {
      filtered = filtered.filter(img => savedImages.includes(img.id));
    } else if (selectedCategory !== 'all') {
      filtered = filtered.filter(img => img.style === selectedCategory);
    }
    
    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'likes': return b.likes - a.likes;
        case 'downloads': return b.downloads - a.downloads;
        default: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [selectedCategory, sortBy, savedImages]);

  const onRefresh = () => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => {
      setRefreshing(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 800);
  };

  const handleImagePress = (image: GalleryImage) => {
    setSelectedImage(image);
    setModalVisible(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleShare = async (image: GalleryImage) => {
    try {
      await Share.share({
        message: `${image.prompt}\n\n${image.description}\n\n${image.url}`,
        title: image.prompt,
      });
    } catch (error) {
      Alert.alert('Қате', 'Суретті бөлісу мүмкін болмады');
    }
  };

  const handleSave = (imageId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSavedImages(prev => prev.includes(imageId) ? prev.filter(id => id !== imageId) : [...prev, imageId]);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Бүгін';
    if (diffDays === 1) return 'Кеше';
    if (diffDays < 7) return `${diffDays} күн бұрын`;
    return date.toLocaleDateString('kk-KZ', { day: 'numeric', month: 'short' });
  };

  const renderImageItem = (item: GalleryImage) => (
    <View
      key={item.id}
      style={[
        styles.imageItem,
        {
          width: viewMode === 'grid' ? ITEM_WIDTH : '100%',
          backgroundColor: theme.surface,
          marginBottom: viewMode === 'grid' ? ITEM_MARGIN : 12,
          flexDirection: viewMode === 'list' ? 'row' : 'column',
          borderColor: theme.border,
        }
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => handleImagePress(item)}
        style={[styles.imageContainer, viewMode === 'list' && styles.listImageContainer]}
      >
        <Image source={{ uri: item.url }} style={styles.image} resizeMode="cover" />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.6)']}
          style={styles.imageGradient}
        >
          <View style={[styles.styleBadge, { backgroundColor: item.color }]}>
            <Text style={styles.styleBadgeText}>
              {categories.find(c => c.id === item.style)?.name}
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>

      <View style={[styles.imageInfo, viewMode === 'list' && styles.listImageInfo]}>
        <Text style={[styles.imagePrompt, { color: theme.text }]} numberOfLines={2}>
          {item.prompt}
        </Text>
        <View style={styles.imageMeta}>
          <Text style={[styles.metaText, { color: theme.textSecondary }]}>
            {formatDate(item.createdAt)}
          </Text>
          <View style={styles.stats}>
            <IconSymbol name="heart.fill" size={14} color={theme.error} />
            <Text style={[styles.statText, { color: theme.textSecondary }]}>{item.likes}</Text>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['left', 'right', 'top']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Галерея</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {filteredImages.length} сурет • AI туындылары
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setViewMode(prev => prev === 'grid' ? 'list' : 'grid')}
          style={[styles.viewModeButton, { backgroundColor: theme.surface }]}
        >
          <IconSymbol name={viewMode === 'grid' ? 'list-outline' : 'grid-outline'} size={22} color={theme.accent} />
        </TouchableOpacity>
      </View>

      {/* Категории с фиксированной высотой контейнера */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesScroll}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map(cat => {
          const isSelected = selectedCategory === cat.id;
          const isFavoriteCategory = cat.id === 'favorites';
          const backgroundColor = isSelected 
            ? (isFavoriteCategory ? theme.error : cat.color) 
            : theme.surface;
          const textColor = isSelected ? '#fff' : (isFavoriteCategory ? theme.error : theme.text);
          
          return (
            <TouchableOpacity
              key={cat.id}
              onPress={() => { setSelectedCategory(cat.id); Haptics.selectionAsync(); }}
              style={[
                styles.categoryButton,
                {
                  backgroundColor,
                  borderColor: theme.border,
                  height: 44, // Фиксированная высота кнопок
                }
              ]}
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

      <View style={[styles.sortContainer, { borderBottomColor: theme.border }]}>
        <Text style={[styles.sortLabel, { color: theme.text }]}>Сұрыптау:</Text>
        <View style={styles.sortButtonsContainer}>
          {sortOptions.map(option => (
            <TouchableOpacity
              key={option.id}
              onPress={() => setSortBy(option.id as any)}
              style={[
                styles.sortButton,
                {
                  backgroundColor: sortBy === option.id ? theme.accent : theme.surface,
                  borderColor: theme.border,
                }
              ]}
            >
              <Text style={[styles.sortText, { color: sortBy === option.id ? '#fff' : theme.text }]}>
                {option.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {filteredImages.length > 0 ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.gridContainer, { paddingBottom: insets.bottom + 20 }]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.accent} />}
        >
          {viewMode === 'grid' ? (
            <View style={styles.grid}>
              {filteredImages.map((item, index) => (
                <View key={item.id} style={{ width: ITEM_WIDTH, marginRight: index % 2 === 0 ? ITEM_MARGIN : 0 }}>
                  {renderImageItem(item)}
                </View>
              ))}
            </View>
          ) : (
            filteredImages.map(item => renderImageItem(item))
          )}
        </ScrollView>
      ) : (
        <View style={styles.emptyContainer}>
          <IconSymbol name="photo" size={64} color={theme.textSecondary} />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Суреттер жоқ</Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            {selectedCategory === 'favorites' ? 'Таңдаулы суреттер жоқ' : 'Басқа категорияны таңдап көріңіз'}
          </Text>
        </View>
      )}

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={styles.modalSafeArea} edges={['top', 'bottom']}>
          <BlurView intensity={90} tint={isDark ? 'dark' : 'light'} style={[styles.modalContainer, { backgroundColor: theme.background + 'CC' }]}>
            {selectedImage && (
              <>
                <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <IconSymbol name="xmark.circle.fill" size={28} color={theme.text} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleSave(selectedImage.id)}>
                    <IconSymbol
                      name={savedImages.includes(selectedImage.id) ? 'heart.fill' : 'heart'}
                      size={28}
                      color={savedImages.includes(selectedImage.id) ? theme.error : theme.text}
                    />
                  </TouchableOpacity>
                </View>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalContent}>
                  <Image source={{ uri: selectedImage.url }} style={styles.modalImage} resizeMode="contain" />
                  <Text style={[styles.modalPrompt, { color: theme.text }]}>"{selectedImage.prompt}"</Text>
                  <Text style={[styles.modalDescription, { color: theme.textSecondary }]}>{selectedImage.description}</Text>
                  <View style={styles.modalMeta}>
                    <View style={styles.modalStat}>
                      <IconSymbol name="heart.fill" size={20} color={theme.error} />
                      <Text style={[styles.modalStatText, { color: theme.text }]}>{selectedImage.likes}</Text>
                    </View>
                    <View style={styles.modalStat}>
                      <IconSymbol name="arrow.down.to.line" size={20} color={theme.accent} />
                      <Text style={[styles.modalStatText, { color: theme.text }]}>{selectedImage.downloads}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={[styles.shareButton, { backgroundColor: theme.accent }]}
                    onPress={() => handleShare(selectedImage)}
                  >
                    <IconSymbol name="square.and.arrow.up" size={20} color="#fff" />
                    <Text style={styles.shareButtonText}>Бөлісу</Text>
                  </TouchableOpacity>
                </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: CONTAINER_PADDING,
    paddingTop: Platform.OS === 'ios' ? 10 : 10,
    paddingBottom: 15,
    borderBottomWidth: 1,
  },
  title: { fontSize: 32, fontWeight: 'bold' },
  subtitle: { fontSize: 16, marginTop: 4 },
  viewModeButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  categoriesScroll: { paddingHorizontal: CONTAINER_PADDING, paddingVertical: 15, maxHeight: 75 },
  categoriesContent: { gap: 10, paddingRight: CONTAINER_PADDING, alignItems: 'center' },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
    gap: 6,
    height: 44, // Фиксированная высота
  },
  categoryText: { fontSize: 14, fontWeight: '500' },
  categoryCount: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, minWidth: 24, alignItems: 'center' },
  categoryCountText: { fontSize: 12, fontWeight: '600' },
  sortContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: CONTAINER_PADDING, paddingBottom: 15, borderBottomWidth: 1 },
  sortLabel: { fontSize: 14, fontWeight: '600', marginRight: 12 },
  sortButtonsContainer: { flexDirection: 'row', gap: 8 },
  sortButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, borderWidth: 1 },
  sortText: { fontSize: 13, fontWeight: '500' },
  gridContainer: { paddingHorizontal: CONTAINER_PADDING, paddingTop: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  imageItem: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  imageContainer: { position: 'relative', aspectRatio: 1 },
  listImageContainer: { width: 120, height: 120, aspectRatio: undefined },
  image: { width: '100%', height: '100%' },
  imageGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 60, justifyContent: 'flex-end', padding: 8 },
  styleBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  styleBadgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  imageInfo: { padding: 12 },
  listImageInfo: { flex: 1, paddingLeft: 12, justifyContent: 'center' },
  imagePrompt: { fontSize: 14, fontWeight: '600', lineHeight: 18, marginBottom: 8 },
  imageMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metaText: { fontSize: 12 },
  stats: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: 12, fontWeight: '600' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingTop: 50 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', marginTop: 20, marginBottom: 8 },
  emptyText: { fontSize: 16, textAlign: 'center' },
  modalSafeArea: { flex: 1, backgroundColor: 'transparent' },
  modalContainer: { flex: 1, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1 },
  modalContent: { padding: 20, paddingBottom: 40 },
  modalImage: { width: '100%', height: 400, borderRadius: 16 },
  modalPrompt: { fontSize: 20, fontWeight: 'bold', marginTop: 20, marginBottom: 8 },
  modalDescription: { fontSize: 16, lineHeight: 22, marginBottom: 20 },
  modalMeta: { flexDirection: 'row', gap: 24, marginBottom: 24 },
  modalStat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  modalStatText: { fontSize: 18, fontWeight: '600' },
  shareButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 16, gap: 8 },
  shareButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});