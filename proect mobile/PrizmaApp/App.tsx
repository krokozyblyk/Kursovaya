import React, {useEffect, useMemo, useState, useRef} from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Dimensions,
  RefreshControl,
  NativeModules,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const {width} = Dimensions.get('window');

const resolveMetroHost = () => {
  const scriptURL = NativeModules?.SourceCode?.scriptURL as string | undefined;
  if (!scriptURL) return null;
  const match = scriptURL.match(/^https?:\/\/([^/:]+):\d+/i);
  return match?.[1] || null;
};

const METRO_HOST = resolveMetroHost();

const API_CANDIDATES = [
  ...(METRO_HOST ? [`http://${METRO_HOST}:5000`] : []),
  'http://10.0.2.2:5000',
  'http://127.0.0.1:5000',
  'http://localhost:5000',
];

const STORAGE_KEYS = {
  token: 'prizma_token',
  store: 'prizma_store',
  lang: 'prizma_lang',
  theme: 'prizma_theme',
  apiBase: 'prizma_api_base',
};

const safeStorage = {
  getItem: async (key: string) => {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string) => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {}
  },
  removeItem: async (key: string) => {
    try {
      await AsyncStorage.removeItem(key);
    } catch {}
  },
  multiRemove: async (keys: string[]) => {
    try {
      await AsyncStorage.multiRemove(keys);
    } catch {}
  },
};

const DICT = {
  ru: {
    home: 'Главная',
    catalog: 'Каталог',
    animals: 'Животные',
    services: 'Услуги',
    cart: 'Корзина',
    profile: 'Профиль',
    settings: 'Настройки',
    login: 'Войти',
    register: 'Регистрация',
    logout: 'Выйти',
    addToCart: 'В корзину',
    remove: 'Удалить',
    quantity: 'Кол-во',
    total: 'Итого',
    checkout: 'Оплатить',
    chooseStore: 'Выберите магазин',
    changeStore: 'Сменить магазин',
    notSelected: 'не выбран',
    products: 'Товары',
    promos: 'Акции',
    store: 'Магазин',
    search: 'Поиск',
    minPrice: 'Мин цена',
    maxPrice: 'Макс цена',
    applyFilters: 'Применить фильтры',
    clearFilters: 'Сбросить',
    favorites: 'Избранное',
  },
  en: {
    home: 'Home',
    catalog: 'Catalog',
    animals: 'Animals',
    services: 'Services',
    cart: 'Cart',
    profile: 'Profile',
    settings: 'Settings',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    addToCart: 'Add to cart',
    remove: 'Remove',
    quantity: 'Qty',
    total: 'Total',
    checkout: 'Pay',
    chooseStore: 'Choose store',
    changeStore: 'Change store',
    notSelected: 'not selected',
    products: 'Products',
    promos: 'Promotions',
    store: 'Store',
    search: 'Search',
    minPrice: 'Min price',
    maxPrice: 'Max price',
    applyFilters: 'Apply filters',
    clearFilters: 'Reset',
    favorites: 'Favorites',
  },
} as const;

type Lang = keyof typeof DICT;
type Theme = 'light' | 'dark';

export default function App() {
  const [lang, setLang] = useState<Lang>('ru');
  const [theme, setTheme] = useState<Theme>('light');
  const [page, setPage] = useState('login');
  const [token, setToken] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [reg, setReg] = useState({first_name: '', last_name: '', email: '', password: ''});

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [apiBase, setApiBase] = useState(API_CANDIDATES[0]);

  const [user, setUser] = useState<any>(null);
  const [stores, setStores] = useState<any[]>([]);
  const [selectedStore, setSelectedStore] = useState<any>(null);
  const [showStoreModal, setShowStoreModal] = useState(false);

  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [promotions, setPromotions] = useState<any[]>([]);
  const [animals, setAnimals] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);

  const [cart, setCart] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [selectedAnimal, setSelectedAnimal] = useState<any>(null);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedPromo, setSelectedPromo] = useState<any>(null);
  const [showFavorites, setShowFavorites] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'main' | 'settings'>('main');

  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [bonusOnly, setBonusOnly] = useState(false);

  const [reviews, setReviews] = useState<any[]>([]);
  const [animalReviews, setAnimalReviews] = useState<any[]>([]);
  const [serviceReviews, setServiceReviews] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingService, setBookingService] = useState<any>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  const t = (k: keyof typeof DICT.ru) => DICT[lang][k];

  const colors = {
    bg: theme === 'dark' ? '#0f172a' : '#f8fafc',
    card: theme === 'dark' ? '#1e293b' : '#ffffff',
    text: theme === 'dark' ? '#f8fafc' : '#0f172a',
    muted: theme === 'dark' ? '#94a3b8' : '#64748b',
    border: theme === 'dark' ? '#334155' : '#e2e8f0',
    primary: '#4f46e5',
    accent: '#6366f1',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
  };

  const fadeAnim = useMemo(() => new Animated.Value(0), []);
  const scaleAnim = useMemo(() => new Animated.Value(0.9), []);
  const slideAnim = useMemo(() => new Animated.Value(50), []);
  const navScale = useMemo(() => new Animated.Value(1), []);

  const animateIn = () => {
    fadeAnim.setValue(0);
    scaleAnim.setValue(0.9);
    slideAnim.setValue(50);
    Animated.parallel([
      Animated.timing(fadeAnim, {toValue: 1, duration: 300, useNativeDriver: true}),
      Animated.spring(scaleAnim, {toValue: 1, useNativeDriver: true}),
      Animated.timing(slideAnim, {toValue: 0, duration: 300, useNativeDriver: true}),
    ]).start();
  };

  useEffect(() => {
    animateIn();
  }, [page]);

  const api = async (path: string, options: RequestInit = {}, auth = true) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };
    if (auth && token) {
      headers.Authorization = `Bearer ${token}`;
    }
    let lastError = 'Нет соединения с сервером';
    for (const base of [apiBase, ...API_CANDIDATES.filter(v => v !== apiBase)]) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      try {
        const res = await fetch(`${base}/api${path}`, {
          ...options,
          headers,
          signal: controller.signal,
        });
        clearTimeout(timeout);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `HTTP ${res.status}`);
        }
        if (base !== apiBase) {
          setApiBase(base);
        }
        return data;
      } catch (e: any) {
        clearTimeout(timeout);
        lastError = 'Нет соединения с сервером';
      }
    }
    throw new Error(lastError || 'Нет соединения с сервером');
  };

  const img = (url?: string) => {
    if (!url) return undefined;
    if (/^https?:\/\//i.test(url)) return url;
    return `${apiBase}${url}`;
  };

  const fetchPublicData = async () => {
    const [s, c, p, a, sv, rev, arev, srev] = await Promise.allSettled([
      api('/stores', {}, false),
      api('/categories', {}, false),
      api('/promotions/active', {}, false),
      api('/animals', {}, false),
      api('/services', {}, false),
      api('/reviews', {}, false),
      api('/reviews/animals', {}, false),
      api('/reviews/services', {}, false),
    ]);

    if (c.status === 'fulfilled') setCategories(c.value.categories || []);
    if (p.status === 'fulfilled') setPromotions(p.value.promotions || []);
    if (a.status === 'fulfilled') setAnimals(a.value.animals || []);
    if (sv.status === 'fulfilled') setServices(sv.value.services || []);
    if (rev.status === 'fulfilled') setReviews(rev.value.reviews || []);
    if (arev.status === 'fulfilled') setAnimalReviews(arev.value.reviews || []);
    if (srev.status === 'fulfilled') setServiceReviews(srev.value.reviews || []);

    // stores endpoint can fail on backend; fallback to store info from animals.
    if (s.status === 'fulfilled') {
      setStores(s.value.stores || []);
    } else if (a.status === 'fulfilled') {
      const fallbackStores = Array.from(
        new Map(
          (a.value.animals || [])
            .filter((x: any) => x.Store?.name)
            .map((x: any, idx: number) => [
              `${x.Store.name}|${x.Store.address}`,
              {
                store_id: x.store_id || idx + 1,
                name: x.Store.name,
                address: x.Store.address || '',
              },
            ]),
        ).values(),
      );
      setStores(fallbackStores);
    }

    if (
      s.status === 'rejected' &&
      c.status === 'rejected' &&
      p.status === 'rejected' &&
      a.status === 'rejected' &&
      sv.status === 'rejected'
    ) {
      setMessage('API недоступен');
    }
  };

  const fetchProducts = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (minPrice) params.append('min_price', minPrice);
      if (maxPrice) params.append('max_price', maxPrice);
      if (categoryId) params.append('category_id', String(categoryId));
      if (bonusOnly) params.append('bonus_only', 'true');
      const data = await api(`/products?${params.toString()}`, {}, false);
      setProducts(data.products || []);
    } catch (e: any) {
      setMessage(e.message);
    }
  };

  const fetchUserData = async () => {
    if (!token) return;
    const timeout = setTimeout(() => {
      console.log('fetchUserData timeout');
    }, 5000);
    try {
      const results = await Promise.allSettled([
        api('/auth/profile'),
        api('/cart'),
        api('/favorites'),
        api('/orders'),
        api('/service-bookings'),
        api('/notifications'),
      ]);
      clearTimeout(timeout);
      const profile = results[0];
      const cartData = results[1];
      const favData = results[2];
      const orderData = results[3];
      const bookingData = results[4];
      const notificationData = results[5];
      if (profile.status === 'fulfilled' && profile.value?.user) {
        setUser(profile.value.user);
      }
      if (cartData.status === 'fulfilled') setCart(cartData.value?.cart || []);
      if (favData.status === 'fulfilled') setFavorites(favData.value?.favorites || []);
      if (orderData.status === 'fulfilled') setOrders(orderData.value?.orders || []);
      if (bookingData.status === 'fulfilled') setBookings(bookingData.value?.bookings || []);
      if (notificationData.status === 'fulfilled') setNotifications(notificationData.value?.notifications || []);
    } catch (e: any) {
      clearTimeout(timeout);
      console.log('fetchUserData error:', e.message);
    }
  };

  const unreadNotifications = useMemo(
    () => notifications.filter((n: any) => !n.is_read).length,
    [notifications],
  );

  const openNotifications = async () => {
    setShowNotifications(true);
    const unread = notifications.filter((n: any) => !n.is_read);
    if (unread.length === 0) return;
    try {
      await Promise.all(
        unread.map((n: any) => api(`/notifications/${n.notification_id}/read`, {method: 'PUT'})),
      );
      fetchUserData();
    } catch (_) {
      // no-op: opening the list should work even if mark-read fails
    }
  };

  const createBooking = async (type: 'animal' | 'service', itemId: number, date: string, time: string, notes?: string) => {
    if (!token) {
      setMessage('Войдите в аккаунт');
      return;
    }
    setBookingLoading(true);
    try {
      if (type === 'service') {
        await api('/service-bookings/book', {
          method: 'POST',
          body: JSON.stringify({
            service_id: itemId,
            store_id: selectedStore?.store_id || 1,
            booking_date: date,
            time_slot: time,
            phone: user?.phone || '',
            notes: notes || ''
          }),
        });
        setMessage('Услуга забронирована!');
      } else {
        await api(`/animals/${itemId}/reserve`, {
          method: 'POST',
          body: JSON.stringify({
            reservation_date: date,
            time_slot: time
          }),
        });
        setMessage('Животное забронировано!');
      }
      setShowBookingModal(false);
      setBookingDate('');
      setBookingTime('');
      fetchUserData();
    } catch (e: any) {
      setMessage(`Ошибка бронирования: ${e.message}`);
    } finally {
      setBookingLoading(false);
    }
  };

  const cancelBooking = async (bookingId: number) => {
    try {
      await api(`/service-bookings/${bookingId}`, {method: 'DELETE'});
      setMessage('Бронирование отменено');
      fetchUserData();
    } catch (e: any) {
      setMessage(`Ошибка: ${e.message}`);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const savedToken = await safeStorage.getItem(STORAGE_KEYS.token);
        const savedStore = await safeStorage.getItem(STORAGE_KEYS.store);
        const savedLang = await safeStorage.getItem(STORAGE_KEYS.lang);
        const savedTheme = await safeStorage.getItem(STORAGE_KEYS.theme);
        const savedApiBase = await safeStorage.getItem(STORAGE_KEYS.apiBase);

        if (savedLang === 'ru' || savedLang === 'en') setLang(savedLang);
        if (savedTheme === 'light' || savedTheme === 'dark') setTheme(savedTheme);
        if (savedApiBase && API_CANDIDATES.includes(savedApiBase)) setApiBase(savedApiBase);
        if (savedStore) {
          try {
            setSelectedStore(JSON.parse(savedStore));
          } catch (_) {}
        }
        if (savedToken) {
          setToken(savedToken);
          setPage('home');
        }
      } finally {
        setSessionReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    fetchPublicData();
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, minPrice, maxPrice, categoryId, bonusOnly]);

  useEffect(() => {
    if (page === 'home' || page === 'catalog' || page === 'animals' || page === 'services') {
      fetchPublicData();
      fetchProducts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    fetchUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (!sessionReady) return;
    if (token) {
      safeStorage.setItem(STORAGE_KEYS.token, token);
      return;
    }
    safeStorage.removeItem(STORAGE_KEYS.token);
  }, [token, sessionReady]);

  useEffect(() => {
    if (!sessionReady) return;
    if (selectedStore) {
      safeStorage.setItem(STORAGE_KEYS.store, JSON.stringify(selectedStore));
      return;
    }
    safeStorage.removeItem(STORAGE_KEYS.store);
  }, [selectedStore, sessionReady]);

  useEffect(() => {
    if (!sessionReady) return;
    safeStorage.setItem(STORAGE_KEYS.lang, lang);
  }, [lang, sessionReady]);

  useEffect(() => {
    if (!sessionReady) return;
    safeStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme, sessionReady]);

  useEffect(() => {
    if (!sessionReady) return;
    safeStorage.setItem(STORAGE_KEYS.apiBase, apiBase);
  }, [apiBase, sessionReady]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchPublicData(), fetchProducts()]);
    if (token) await fetchUserData();
    setRefreshing(false);
  };

  const login = async () => {
    if (!email.trim() || !password.trim()) {
      setMessage('Введите email и пароль');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({email: email.trim(), password}),
      }, false);
      setToken(data.token);
      setUser(data.user);
      setPage('home');
      if (!selectedStore) setShowStoreModal(true);
    } catch (e: any) {
      let errMsg = e.message || 'Ошибка входа';
      if (errMsg.includes('401') || errMsg.includes('Unauthorized')) {
        errMsg = 'Неверный email или пароль';
      } else if (errMsg.includes('network') || errMsg.includes('fetch')) {
        errMsg = 'Нет соединения с сервером';
      }
      setMessage(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const register = async () => {
    if (!reg.first_name.trim() || !reg.last_name.trim() || !reg.email.trim() || !reg.password) {
      setMessage('Заполните все поля');
      return;
    }
    if (!reg.email.includes('@')) {
      setMessage('Введите корректный email');
      return;
    }
    if (reg.password.length < 6) {
      setMessage('Пароль должен быть не менее 6 символов');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      const data = await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify(reg),
      }, false);
      setToken(data.token);
      setUser(data.user);
      setPage('home');
      if (!selectedStore) setShowStoreModal(true);
    } catch (e: any) {
      let errMsg = e.message || 'Ошибка регистрации';
      if (errMsg.includes('email')) {
        errMsg = 'Email уже занят';
      } else if (errMsg.includes('network') || errMsg.includes('fetch')) {
        errMsg = 'Нет соединения с сервером';
      }
      setMessage(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await safeStorage.multiRemove([
      STORAGE_KEYS.token,
      STORAGE_KEYS.store,
    ]);
    setToken(null);
    setUser(null);
    setCart([]);
    setFavorites([]);
    setOrders([]);
    setPage('login');
    setEmail('');
    setPassword('');
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, i) => sum + Number(i.quantity || 1), 0),
    [cart],
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, i) => {
      const p = i.Product || {};
      const price = Number(p.discount_price || p.sale_price || 0);
      return sum + price * Number(i.quantity || 1);
    }, 0),
    [cart],
  );

  const addToCart = async (productId: number) => {
    if (!token) {
      setMessage('Войдите в аккаунт');
      setPage('login');
      return;
    }
    await api('/cart/add', {
      method: 'POST',
      body: JSON.stringify({product_id: productId, quantity: 1}),
    });
    fetchUserData();
  };

  const changeQty = async (item: any, qty: number) => {
    if (qty <= 0) {
      await api(`/cart/${item.cart_id}`, {method: 'DELETE'});
    } else {
      await api(`/cart/${item.cart_id}`, {
        method: 'PUT',
        body: JSON.stringify({quantity: qty, use_bonus: !!item.use_bonus}),
      });
    }
    fetchUserData();
  };

  const toggleFavorite = async (productId: number) => {
    if (!token) {
      setPage('login');
      return;
    }
    const existing = favorites.find(f => f.product_id === productId);
    if (existing) {
      try {
        await api(`/favorites/${existing.favorite_id}`, {method: 'DELETE'});
        setFavorites(favorites.filter(f => f.favorite_id !== existing.favorite_id));
      } catch (e) {
        console.log('remove favorite error:', e);
      }
    } else {
      try {
        const result = await api('/favorites/add', {
          method: 'POST',
          body: JSON.stringify({product_id: productId}),
        });
        if (result.favorite) {
          setFavorites([...favorites, result.favorite]);
        }
      } catch (e) {
        console.log('add favorite error:', e);
      }
    }
  };

  const checkout = async () => {
    if (!token) {
      setMessage('Требуется вход');
      return;
    }
    if (!selectedStore) {
      setMessage('Сначала выберите магазин');
      setShowStoreModal(true);
      return;
    }
    if (cart.length === 0) {
      setMessage('Корзина пуста');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const items = cart.map(i => ({
      product_id: i.product_id,
      quantity: i.quantity,
      use_bonus: !!i.use_bonus,
    }));
    try {
      await api('/orders/create', {
        method: 'POST',
        body: JSON.stringify({
          store_id: selectedStore.store_id,
          delivery_date: today,
          delivery_time: '12:00-14:00',
          payment_method: 'card',
          bonus_used: 0,
          items,
        }),
      });
      fetchUserData();
      setPage('profile');
      setMessage('Заказ оформлен');
    } catch (e: any) {
      setMessage(`Ошибка оплаты: ${e.message}`);
    }
  };

  const productCard = (p: any) => {
    const favorite = !!favorites.find(f => f.product_id === p.product_id);
    const photo = p.ProductPhotos?.[0]?.photo_url;
    const price = p.discount_price || p.sale_price || 0;
    const oldPrice = p.sale_price && p.discount_price ? p.sale_price : null;
    const discount = oldPrice ? Math.round((1 - p.discount_price / p.sale_price) * 100) : 0;
    const hasDiscount = p.discount_price && p.discount_price < p.sale_price;
    return (
      <Animated.View key={p.product_id} style={[s.card, {backgroundColor: colors.card, borderColor: colors.border}]}>
        <TouchableOpacity onPress={() => setSelectedProduct(p)}>
          {photo ? (
            <Image source={{uri: img(photo)}} style={s.photo} resizeMode="cover" />
          ) : (
            <View style={[s.photo, s.photoFallback]}><Text style={{fontSize: 36}}>🛍️</Text></View>
          )}
          {hasDiscount && discount > 0 && (
            <View style={s.discountBadge}><Text style={s.discountBadgeText}>-{discount}%</Text></View>
          )}
          </TouchableOpacity>
        <Text style={[s.name, {color: colors.text}]} numberOfLines={2}>{p.name}</Text>
        <View style={s.priceRow}>
          <Text style={[s.price, {color: colors.primary}]}>{price} ₽</Text>
          {oldPrice && (
            <Text style={s.oldPrice}>{oldPrice} ₽</Text>
          )}
        </View>
        <View style={s.row}>
          <TouchableOpacity style={[s.btnSmall, {backgroundColor: colors.primary}]} onPress={() => addToCart(p.product_id)}>
            <Text style={s.btnTextSmall}>В корзину</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.iconBtn, {borderColor: colors.border}]} onPress={() => toggleFavorite(p.product_id)}>
            <Text style={{fontSize: 16}}>{favorite ? '❤️' : '🤍'}</Text>
          </TouchableOpacity>
      </View>
      </Animated.View>
    );
  };

  const favoriteProducts = useMemo(
    () => favorites.map(f => f.Product).filter(Boolean),
    [favorites],
  );

  const pageView = () => {
    if (!sessionReady && token) {
      return (
        <View style={s.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{color: colors.muted, marginTop: 10, textAlign: 'center'}}>
            Подключаемся к серверу и загружаем профиль...
          </Text>
          <TouchableOpacity
            style={[s.btn, {backgroundColor: colors.primary, marginTop: 16}]}
            onPress={() => {
              setSessionReady(true);
            }}>
            <Text style={s.btnText}>Продолжить без профиля</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (page === 'login') {
      return (
        <View style={s.center}>
          <Animated.View style={{opacity: fadeAnim, transform: [{scale: scaleAnim}]}}>
            <Text style={[s.title, {color: colors.text}]}>Prizma</Text>
            <Text style={{color: colors.muted, marginBottom: 20, textAlign: 'center'}}>Добро пожаловать!</Text>
          </Animated.View>
          <Animated.View style={[s.box, {backgroundColor: colors.card, borderColor: colors.border, opacity: fadeAnim, transform: [{translateY: slideAnim}]}]}>
            <TextInput style={[s.input, {color: colors.text, borderColor: colors.border}]} placeholder="Email" placeholderTextColor={colors.muted} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            <TextInput style={[s.input, {color: colors.text, borderColor: colors.border}]} placeholder="Пароль" placeholderTextColor={colors.muted} value={password} onChangeText={setPassword} secureTextEntry />
            <TouchableOpacity style={[s.btn, {backgroundColor: colors.primary}]} onPress={login} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>{t('login')}</Text>}
            </TouchableOpacity>
            {message ? <Text style={{color: colors.danger, marginTop: 8, textAlign: 'center'}}>{message}</Text> : null}
          </Animated.View>
          <Animated.View style={{opacity: fadeAnim}}>
            <TouchableOpacity onPress={() => setPage('register')}><Text style={{color: colors.primary, fontWeight: '600'}}>{t('register')}</Text></TouchableOpacity>
          </Animated.View>
      </View>
      );
    }

    if (page === 'register') {
      return (
        <View style={s.center}>
          <Animated.View style={{opacity: fadeAnim, transform: [{scale: scaleAnim}]}}>
            <Text style={[s.title, {color: colors.text}]}>{t('register')}</Text>
            <Text style={{color: colors.muted, marginBottom: 20, textAlign: 'center'}}>Создайте аккаунт</Text>
          </Animated.View>
          <Animated.View style={[s.box, {backgroundColor: colors.card, borderColor: colors.border, opacity: fadeAnim, transform: [{translateY: slideAnim}]}]}>
            <TextInput style={[s.input, {color: colors.text, borderColor: colors.border}]} placeholder="Имя" placeholderTextColor={colors.muted} value={reg.first_name} onChangeText={v => setReg({...reg, first_name: v})} />
            <TextInput style={[s.input, {color: colors.text, borderColor: colors.border}]} placeholder="Фамилия" placeholderTextColor={colors.muted} value={reg.last_name} onChangeText={v => setReg({...reg, last_name: v})} />
            <TextInput style={[s.input, {color: colors.text, borderColor: colors.border}]} placeholder="Email" placeholderTextColor={colors.muted} value={reg.email} onChangeText={v => setReg({...reg, email: v})} autoCapitalize="none" keyboardType="email-address" />
            <TextInput style={[s.input, {color: colors.text, borderColor: colors.border}]} placeholder="Пароль" placeholderTextColor={colors.muted} value={reg.password} onChangeText={v => setReg({...reg, password: v})} secureTextEntry />
            <TouchableOpacity style={[s.btn, {backgroundColor: colors.primary}]} onPress={register} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>{t('register')}</Text>}
            </TouchableOpacity>
            {message ? <Text style={{color: colors.danger, marginTop: 8, textAlign: 'center'}}>{message}</Text> : null}
          </Animated.View>
          <Animated.View style={{opacity: fadeAnim}}>
            <TouchableOpacity onPress={() => setPage('login')}><Text style={{color: colors.primary, fontWeight: '600'}}>{t('login')}</Text></TouchableOpacity>
          </Animated.View>
        </View>
      );
    }

    if (page === 'home') {
      return (
        <ScrollView contentContainerStyle={s.p16} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}>
          <Text style={[s.h1, {color: colors.text}]}>Prizma</Text>
          <Text style={{color: colors.muted}}>{t('store')}: {selectedStore?.name || t('notSelected')}</Text>
          <Text style={[s.h2, {color: colors.text}]}>{t('promos')}</Text>
          {promotions.length === 0 ? (
            <Text style={{color: colors.muted}}>Нет акций</Text>
          ) : (
            promotions.map(p => (
              <TouchableOpacity key={p.promotion_id} style={[s.promo, {backgroundColor: colors.card, borderColor: colors.border}]} onPress={() => setSelectedPromo(p)}>
                <View>
                  <Text style={{color: colors.text, fontWeight: '700'}}>{p.name}</Text>
                  <Text style={{color: colors.muted, fontSize: 12}}>{p.description || 'Подробнее...'}</Text>
        </View>
                <View style={[s.promoBadge, {backgroundColor: colors.danger}]}>
                  <Text style={s.promoBadgeText}>-{p.discount_percent}%</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
          <Text style={[s.h2, {color: colors.text}]}>{t('products')}</Text>
          {products.length === 0 ? (
            <Text style={{color: colors.muted}}>Нет товаров</Text>
          ) : (
            <View style={s.grid}>{products.slice(0, 6).map((p: any) => productCard(p))}</View>
          )}
        </ScrollView>
      );
    }

    if (page === 'catalog') {
      return (
        <ScrollView contentContainerStyle={s.p16} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}>
          <View style={s.rowBetween}>
            <Text style={[s.h1, {color: colors.text}]}>{t('catalog')}</Text>
            <TouchableOpacity
              style={[s.iconBtn, {borderColor: colors.border, marginTop: 2}]}
              onPress={() => setShowFavorites(true)}>
              <Text style={{color: colors.danger}}>❤️ {t('favorites')}</Text>
            </TouchableOpacity>
          </View>
          <TextInput style={[s.input, {color: colors.text, borderColor: colors.border}]} placeholder={t('search')} placeholderTextColor={colors.muted} value={search} onChangeText={setSearch} />
          <View style={s.row}>
            <TextInput style={[s.inputSmall, {color: colors.text, borderColor: colors.border}]} placeholder={t('minPrice')} placeholderTextColor={colors.muted} value={minPrice} onChangeText={setMinPrice} keyboardType="numeric" />
            <TextInput style={[s.inputSmall, {color: colors.text, borderColor: colors.border}]} placeholder={t('maxPrice')} placeholderTextColor={colors.muted} value={maxPrice} onChangeText={setMaxPrice} keyboardType="numeric" />
          </View>
          <TouchableOpacity
            style={[s.chip, {borderColor: colors.border, backgroundColor: bonusOnly ? colors.primary : colors.card}]}
            onPress={() => setBonusOnly(v => !v)}>
            <Text style={{color: bonusOnly ? '#fff' : colors.text}}>🎁 Товары за бонусы</Text>
          </TouchableOpacity>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity style={[s.chip, {borderColor: colors.border, backgroundColor: !categoryId ? colors.primary : colors.card}]} onPress={() => setCategoryId(null)}>
              <Text style={{color: !categoryId ? '#fff' : colors.text}}>Все</Text>
            </TouchableOpacity>
            {categories.slice(0, 15).map((c: any) => (
              <TouchableOpacity key={c.category_id} style={[s.chip, {borderColor: colors.border, backgroundColor: categoryId === c.category_id ? colors.primary : colors.card}]} onPress={() => setCategoryId(c.category_id)}>
                <Text style={{color: categoryId === c.category_id ? '#fff' : colors.text}}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          {products.length === 0 ? (
            <Text style={{color: colors.muted, textAlign: 'center', marginTop: 40}}>Нет товаров</Text>
          ) : (
            <View style={s.grid}>{products.map((p: any) => productCard(p))}</View>
          )}
        </ScrollView>
      );
    }

    if (page === 'animals') {
      const getStatusColor = (status: string) => {
        if (status === 'sold') return colors.danger;
        if (status === 'reserved') return colors.warning;
        return colors.success;
      };
      const getStatusText = (status: string) => {
        if (status === 'sold') return 'Продан';
        if (status === 'reserved') return 'Забронирован';
        return 'Продаётся';
      };
      return (
        <ScrollView contentContainerStyle={s.p16} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}>
          <Text style={[s.h1, {color: colors.text}]}>{t('animals')}</Text>
          {animals.length === 0 ? (
            <Text style={{color: colors.muted, textAlign: 'center', marginTop: 40}}>Нет животных</Text>
          ) : (
            animals.map(a => (
              <TouchableOpacity key={a.animal_id} style={[s.listCard, {backgroundColor: colors.card, borderColor: colors.border}]} onPress={() => setSelectedAnimal(a)}>
                {a.AnimalPhotos?.[0]?.photo_url ? (
                  <Image source={{uri: img(a.AnimalPhotos[0].photo_url)}} style={s.listPhoto} />
                ) : (
                  <View style={[s.listPhoto, s.photoFallback]}><Text style={{fontSize: 40}}>🐾</Text></View>
                )}
                {a.status && (
                  <View style={[s.statusBadge, {backgroundColor: getStatusColor(a.status)}]}>
                    <Text style={s.statusBadgeText}>{getStatusText(a.status)}</Text>
          </View>
                )}
                <Text style={{color: colors.text, fontWeight: '700', fontSize: 16}}>{a.name}</Text>
                <Text style={{color: colors.muted}}>{a.breed} • {a.age_months != null ? `${a.age_months} мес` : a.age != null ? `${a.age} лет` : '?'}</Text>
                <Text style={{color: colors.primary, fontWeight: '700', fontSize: 18}}>{a.price} ₽</Text>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      );
    }

    if (page === 'services') {
      return (
        <ScrollView contentContainerStyle={s.p16} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}>
          <Text style={[s.h1, {color: colors.text}]}>{t('services')}</Text>
          {services.length === 0 ? (
            <Text style={{color: colors.muted, textAlign: 'center', marginTop: 40}}>Нет услуг</Text>
          ) : (
            services.map(sv => (
              <TouchableOpacity key={sv.service_id} style={[s.listCard, {backgroundColor: colors.card, borderColor: colors.border}]} onPress={() => setSelectedService(sv)}>
                {sv.photo_url ? (
                  <Image source={{uri: img(sv.photo_url)}} style={s.listPhoto} />
                ) : (
                  <View style={[s.listPhoto, s.photoFallback]}><Text style={{fontSize: 40}}>✂️</Text></View>
                )}
                <Text style={{color: colors.text, fontWeight: '700', fontSize: 16}}>{sv.name}</Text>
                <Text style={{color: colors.muted}}>{sv.description || '-'}</Text>
                <Text style={{color: colors.primary, fontWeight: '700', fontSize: 18}}>{sv.price} ₽</Text>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      );
    }

    if (page === 'cart') {
      return (
        <ScrollView contentContainerStyle={s.p16}>
          <Text style={[s.h1, {color: colors.text}]}>{t('cart')}</Text>
          {cart.map(item => {
            const p = item.Product || {};
            const price = Number(p.discount_price || p.sale_price || 0);
            return (
              <View key={item.cart_id} style={[s.listCard, {backgroundColor: colors.card, borderColor: colors.border}]}>
                {p.ProductPhotos?.[0]?.photo_url ? (
                  <Image source={{uri: img(p.ProductPhotos[0].photo_url)}} style={s.listPhoto} />
                ) : null}
                <Text style={{color: colors.text, fontWeight: '700'}}>{p.name}</Text>
                <Text style={{color: colors.muted}}>{price} ₽</Text>
                <View style={s.row}>
                  <TouchableOpacity style={[s.iconBtn, {borderColor: colors.border}]} onPress={() => changeQty(item, item.quantity - 1)}><Text>-</Text></TouchableOpacity>
                  <Text style={{color: colors.text}}>{item.quantity}</Text>
                  <TouchableOpacity style={[s.iconBtn, {borderColor: colors.border}]} onPress={() => changeQty(item, item.quantity + 1)}><Text>+</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => changeQty(item, 0)}><Text style={{color: colors.danger}}>{t('remove')}</Text></TouchableOpacity>
        </View>
              </View>
            );
          })}
          <View style={s.rowBetween}>
            <Text style={{color: colors.text}}>{t('total')}</Text>
            <Text style={{color: colors.primary, fontWeight: '700'}}>{cartTotal} ₽</Text>
          </View>
          <TouchableOpacity style={[s.btn, {backgroundColor: colors.primary}]} onPress={checkout}>
            <Text style={s.btnText}>{t('checkout')}</Text>
          </TouchableOpacity>
        </ScrollView>
      );
    }

    if (page === 'profile') {
      return (
        <ScrollView contentContainerStyle={s.p16} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}>
          <View style={s.rowBetween}>
            <Text style={[s.h1, {color: colors.text}]}>{t('profile')}</Text>
            <TouchableOpacity style={[s.iconBtn, {borderColor: colors.border, marginTop: 2}]} onPress={openNotifications}>
              <View style={{position: 'relative'}}>
                <Text style={{fontSize: 18}}>🔔</Text>
                {unreadNotifications > 0 ? (
                  <View style={s.notifyDot}>
                    <Text style={s.notifyDotText}>{unreadNotifications > 9 ? '9+' : unreadNotifications}</Text>
                  </View>
                ) : null}
              </View>
            </TouchableOpacity>
          </View>
          <View style={[s.tabs, {borderColor: colors.border}]}>
            <TouchableOpacity style={[s.tab, settingsTab === 'main' && {borderBottomColor: colors.primary, borderBottomWidth: 2}]} onPress={() => setSettingsTab('main')}>
              <Text style={[s.tabText, {color: settingsTab === 'main' ? colors.primary : colors.muted}]}>Профиль</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.tab, settingsTab === 'settings' && {borderBottomColor: colors.primary, borderBottomWidth: 2}]} onPress={() => setSettingsTab('settings')}>
              <Text style={[s.tabText, {color: settingsTab === 'settings' ? colors.primary : colors.muted}]}>{t('settings')}</Text>
            </TouchableOpacity>
          </View>
          {settingsTab === 'main' ? (
            <>
              <View style={[s.profileCard, {backgroundColor: colors.card, borderColor: colors.border}]}>
                <View style={s.avatar}><Text style={s.avatarText}>{user?.first_name?.[0] || '?'}{user?.last_name?.[0] || ''}</Text></View>
                <Text style={[s.profileName, {color: colors.text}]}>{user?.first_name} {user?.last_name}</Text>
                <Text style={{color: colors.muted}}>{user?.email}</Text>
                <View style={[s.bonusBadge, {backgroundColor: colors.primary}]}>
                  <Text style={s.bonusText}>Бонусов: {user?.bonus_balance || 0}</Text>
                </View>
                <TouchableOpacity style={[s.btn, {backgroundColor: colors.primary, marginTop: 12}]} onPress={() => setShowStoreModal(true)}>
                  <Text style={s.btnText}>{t('changeStore')}</Text>
                </TouchableOpacity>
                <Text style={{color: colors.muted, marginTop: 8}}>{t('store')}: {selectedStore?.name || t('notSelected')}</Text>
              </View>
              <Text style={[s.h2, {color: colors.text}]}>Заказы</Text>
              {orders.length === 0 ? <Text style={{color: colors.muted}}>Нет заказов</Text> : orders.map(o => (
                <View key={o.order_id} style={[s.listCard, {backgroundColor: colors.card, borderColor: colors.border}]}>
                  <Text style={{color: colors.text}}>Заказ #{o.order_id}</Text>
                  <Text style={{color: colors.muted}}>{o.status}</Text>
                  <Text style={{color: colors.primary, fontWeight: '700'}}>{o.total_amount} ₽</Text>
              </View>
            ))}
              <Text style={[s.h2, {color: colors.text}]}>{t('favorites')}</Text>
              {favorites.length === 0 ? <Text style={{color: colors.muted}}>Нет избранного</Text> : favorites.map(f => (
                <View key={f.favorite_id} style={[s.listCard, {backgroundColor: colors.card, borderColor: colors.border}]}>
                  <Text style={{color: colors.text}}>{f.Product?.name}</Text>
          </View>
              ))}
            </>
          ) : (
            <>
              <View style={[s.settingsCard, {backgroundColor: colors.card, borderColor: colors.border}]}>
                <Text style={[s.settingsLabel, {color: colors.text}]}>Язык / Language</Text>
                <View style={s.row}>
                  <TouchableOpacity style={[s.chip, {backgroundColor: lang === 'ru' ? colors.primary : colors.card, borderColor: colors.border}]} onPress={() => setLang('ru')}>
                    <Text style={{color: lang === 'ru' ? '#fff' : colors.text}}>Русский</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[s.chip, {backgroundColor: lang === 'en' ? colors.primary : colors.card, borderColor: colors.border}]} onPress={() => setLang('en')}>
                    <Text style={{color: lang === 'en' ? '#fff' : colors.text}}>English</Text>
                  </TouchableOpacity>
        </View>
              </View>
              <View style={[s.settingsCard, {backgroundColor: colors.card, borderColor: colors.border}]}>
                <Text style={[s.settingsLabel, {color: colors.text}]}>Тема / Theme</Text>
                <View style={s.row}>
                  <TouchableOpacity style={[s.chip, {backgroundColor: theme === 'light' ? colors.primary : colors.card, borderColor: colors.border}]} onPress={() => setTheme('light')}>
                    <Text style={{color: theme === 'light' ? '#fff' : colors.text}}>Светлая</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[s.chip, {backgroundColor: theme === 'dark' ? colors.primary : colors.card, borderColor: colors.border}]} onPress={() => setTheme('dark')}>
                    <Text style={{color: theme === 'dark' ? '#fff' : colors.text}}>Тёмная</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View style={[s.settingsCard, {backgroundColor: colors.card, borderColor: colors.border}]}>
                <Text style={[s.settingsLabel, {color: colors.text}]}>API Сервер</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginTop: 8}}>
                  {API_CANDIDATES.map((base, idx) => (
                    <TouchableOpacity key={idx} style={[s.chip, {backgroundColor: apiBase === base ? colors.success : colors.card, borderColor: colors.border}]} onPress={() => setApiBase(base)}>
                      <Text style={{color: apiBase === base ? '#fff' : colors.text, fontSize: 12}}>{base.replace('http://', '')}</Text>
                    </TouchableOpacity>
                  ))}
      </ScrollView>
              </View>
            </>
          )}
          <TouchableOpacity style={[s.btn, {backgroundColor: colors.danger, marginTop: 20}]} onPress={logout}>
            <Text style={s.btnText}>{t('logout')}</Text>
          </TouchableOpacity>
        </ScrollView>
      );
    }

    return (
      <ScrollView contentContainerStyle={s.p16}>
        <Text style={[s.h1, {color: colors.text}]}>{t('settings')}</Text>
        <View style={[s.listCard, {backgroundColor: colors.card, borderColor: colors.border}]}>
          <Text style={{color: colors.text, marginBottom: 8}}>Language</Text>
          <View style={s.row}>
            <TouchableOpacity style={[s.chip, {backgroundColor: lang === 'ru' ? colors.primary : colors.card, borderColor: colors.border}]} onPress={() => setLang('ru')}><Text style={{color: lang === 'ru' ? '#fff' : colors.text}}>RU</Text></TouchableOpacity>
            <TouchableOpacity style={[s.chip, {backgroundColor: lang === 'en' ? colors.primary : colors.card, borderColor: colors.border}]} onPress={() => setLang('en')}><Text style={{color: lang === 'en' ? '#fff' : colors.text}}>EN</Text></TouchableOpacity>
            </View>
          <Text style={{color: colors.text, marginVertical: 8}}>Theme</Text>
          <View style={s.row}>
            <TouchableOpacity style={[s.chip, {backgroundColor: theme === 'light' ? colors.primary : colors.card, borderColor: colors.border}]} onPress={() => setTheme('light')}><Text style={{color: theme === 'light' ? '#fff' : colors.text}}>Light</Text></TouchableOpacity>
            <TouchableOpacity style={[s.chip, {backgroundColor: theme === 'dark' ? colors.primary : colors.card, borderColor: colors.border}]} onPress={() => setTheme('dark')}><Text style={{color: theme === 'dark' ? '#fff' : colors.text}}>Dark</Text></TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={[s.container, {backgroundColor: colors.bg}]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      {!sessionReady ? (
        <View style={s.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{color: colors.muted, marginTop: 10}}>Восстанавливаем сессию...</Text>
        </View>
      ) : null}
      {sessionReady ? (
        <>
      {message ? <View style={s.msg}><Text style={s.msgText}>{message}</Text></View> : null}
      {pageView()}

      {user ? (
        <View style={[s.nav, {backgroundColor: colors.card, borderTopColor: colors.border}]}>
          <TouchableOpacity style={s.navItem} onPress={() => setPage('home')}><Text style={s.navIcon}>🏠</Text><Text style={[s.navLabel, {color: page === 'home' ? colors.primary : colors.muted}]}>{t('home')}</Text></TouchableOpacity>
          <TouchableOpacity style={s.navItem} onPress={() => setPage('catalog')}><Text style={s.navIcon}>📋</Text><Text style={[s.navLabel, {color: page === 'catalog' ? colors.primary : colors.muted}]}>{t('catalog')}</Text></TouchableOpacity>
          <TouchableOpacity style={s.navItem} onPress={() => setPage('animals')}><Text style={s.navIcon}>🐕</Text><Text style={[s.navLabel, {color: page === 'animals' ? colors.primary : colors.muted}]}>{t('animals')}</Text></TouchableOpacity>
          <TouchableOpacity style={s.navItem} onPress={() => setPage('services')}><Text style={s.navIcon}>💅</Text><Text style={[s.navLabel, {color: page === 'services' ? colors.primary : colors.muted}]}>{t('services')}</Text></TouchableOpacity>
          <TouchableOpacity style={s.navItem} onPress={() => setPage('cart')}>
            <View style={s.cartIcon}>
              <Text style={s.navIcon}>🛍️</Text>
              {cartCount > 0 ? <View style={s.badge}><Text style={s.badgeText}>{cartCount}</Text></View> : null}
            </View>
            <Text style={[s.navLabel, {color: page === 'cart' ? colors.primary : colors.muted}]}>{t('cart')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.navItem} onPress={() => setPage('profile')}><Text style={s.navIcon}>👤</Text><Text style={[s.navLabel, {color: page === 'profile' ? colors.primary : colors.muted}]}>{t('profile')}</Text></TouchableOpacity>
        </View>
      ) : null}

      <Modal visible={showStoreModal} transparent animationType="slide">
        <View style={s.modalBg}>
          <View style={[s.modal, {backgroundColor: colors.card}]}>
            <Text style={[s.h2, {color: colors.text}]}>{t('chooseStore')}</Text>
            <ScrollView style={{maxHeight: 300}}>
              {stores.map(st => (
                <TouchableOpacity key={st.store_id} style={[s.storeRow, {borderColor: colors.border}]} onPress={() => { setSelectedStore(st); setShowStoreModal(false); }}>
                  <Text style={{color: colors.text}}>{st.name}</Text>
                  <Text style={{color: colors.muted}}>{st.address}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={[s.btn, {backgroundColor: '#64748b', marginTop: 8}]} onPress={() => setShowStoreModal(false)}>
              <Text style={s.btnText}>Позже выбрать</Text>
            </TouchableOpacity>
        </View>
        </View>
      </Modal>

      <Modal visible={showBookingModal} transparent animationType="slide">
        <View style={s.modalBg}>
          <View style={[s.modal, {backgroundColor: colors.card}]}>
            <Text style={[s.h2, {color: colors.text}]}>Бронирование</Text>
            <Text style={{color: colors.muted, marginBottom: 16}}>{bookingService?.name}</Text>
            <Text style={[s.inputLabel, {color: colors.text}]}>Выберите дату</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 12}}>
              {Array.from({length: 14}, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() + i);
                const dateStr = d.toISOString().split('T')[0];
                return (
                  <TouchableOpacity key={dateStr} style={[s.chip, {borderColor: colors.border, backgroundColor: bookingDate === dateStr ? colors.primary : colors.card, marginRight: 8, paddingHorizontal: 12, paddingVertical: 8}]} onPress={() => setBookingDate(dateStr)}>
                    <Text style={{color: bookingDate === dateStr ? '#fff' : colors.text, fontSize: 13}}>{d.getDate()} {['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'][d.getMonth()]}</Text>
                  </TouchableOpacity>
                );
              })}
      </ScrollView>
            <Text style={[s.inputLabel, {color: colors.text}]}>Выберите время</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 16}}>
              {['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00'].map(t => (
                <TouchableOpacity key={t} style={[s.chip, {borderColor: colors.border, backgroundColor: bookingTime === t ? colors.primary : colors.card, marginRight: 8, paddingHorizontal: 12, paddingVertical: 8}]} onPress={() => setBookingTime(t)}>
                  <Text style={{color: bookingTime === t ? '#fff' : colors.text, fontSize: 13}}>{t}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={[s.btn, {backgroundColor: colors.primary}]} onPress={() => createBooking(bookingService?.type, bookingService?.animal_id || bookingService?.service_id, bookingDate, bookingTime)} disabled={bookingLoading || !bookingDate || !bookingTime}>
              {bookingLoading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Подтвердить бронь</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={[s.btn, {backgroundColor: colors.muted, marginTop: 8}]} onPress={() => { setShowBookingModal(false); setBookingDate(''); setBookingTime(''); setBookingService(null); }}>
              <Text style={s.btnText}>Отмена</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showFavorites} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={[s.modal, {backgroundColor: colors.card}]}>
            <Text style={[s.h2, {color: colors.text}]}>{t('favorites')}</Text>
            <ScrollView style={{maxHeight: 360}}>
              {favoriteProducts.length === 0 ? (
                <Text style={{color: colors.muted}}>Пока пусто</Text>
              ) : (
                favoriteProducts.map((p: any) => (
                  <TouchableOpacity
                    key={p.product_id}
                    style={[s.storeRow, {borderColor: colors.border}]}
                    onPress={() => {
                      setSelectedProduct(p);
                      setShowFavorites(false);
                    }}>
                    <Text style={{color: colors.text}}>{p.name}</Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
            <TouchableOpacity style={[s.btn, {backgroundColor: '#64748b', marginTop: 8}]} onPress={() => setShowFavorites(false)}>
              <Text style={s.btnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showNotifications} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={[s.modal, {backgroundColor: colors.card}]}>
            <Text style={[s.h2, {color: colors.text}]}>Уведомления</Text>
            <ScrollView style={{maxHeight: 360}}>
              {notifications.length === 0 ? (
                <Text style={{color: colors.muted}}>Нет уведомлений</Text>
              ) : (
                notifications.map((n: any) => (
                  <View key={n.notification_id} style={[s.storeRow, {borderColor: colors.border}]}>
                    <Text style={{color: colors.text, fontWeight: n.is_read ? '500' : '700'}}>
                      {n.title || 'Уведомление'}
                    </Text>
                    <Text style={{color: colors.muted}}>{n.body || ''}</Text>
                  </View>
                ))
              )}
            </ScrollView>
            <TouchableOpacity style={[s.btn, {backgroundColor: '#64748b', marginTop: 8}]} onPress={() => setShowNotifications(false)}>
              <Text style={s.btnText}>Закрыть</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={!!selectedProduct} transparent animationType="fade">
        <View style={s.modalBg}>
          <View style={[s.modal, {backgroundColor: colors.card}]}>
            {selectedProduct?.ProductPhotos?.[0]?.photo_url ? (
              <Image source={{uri: img(selectedProduct.ProductPhotos[0].photo_url)}} style={s.modalPhoto} />
            ) : null}
            <Text style={[s.h2, {color: colors.text}]}>{selectedProduct?.name}</Text>
            <Text style={{color: colors.muted, marginBottom: 8}}>{selectedProduct?.description || '-'}</Text>
            <Text style={{color: colors.primary, fontSize: 20, fontWeight: '700', marginBottom: 8}}>{selectedProduct?.discount_price || selectedProduct?.sale_price || 0} ₽</Text>
            <TouchableOpacity style={[s.btn, {backgroundColor: colors.primary}]} onPress={() => { addToCart(selectedProduct.product_id); setSelectedProduct(null); }}>
              <Text style={s.btnText}>{t('addToCart')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.btn, {backgroundColor: colors.muted, marginTop: 8}]} onPress={() => setSelectedProduct(null)}>
              <Text style={s.btnText}>Закрыть</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={!!selectedAnimal} transparent animationType="fade">
        <ScrollView contentContainerStyle={s.modalBg}>
          <View style={[s.modal, {backgroundColor: colors.card}]}>
            {selectedAnimal?.AnimalPhotos?.[0]?.photo_url ? (
              <Image source={{uri: img(selectedAnimal.AnimalPhotos[0].photo_url)}} style={s.modalPhoto} />
            ) : (
              <View style={[s.modalPhoto, s.photoFallback]}><Text style={{fontSize: 60}}>🐾</Text></View>
            )}
            
            {selectedAnimal?.status && (
              <View style={[s.statusBadge, {backgroundColor: selectedAnimal.status === 'sold' ? colors.danger : selectedAnimal.status === 'reserved' ? colors.warning : colors.success}]}>
                <Text style={s.statusBadgeText}>
                  {selectedAnimal.status === 'sold' ? 'Продан' : selectedAnimal.status === 'reserved' ? 'Забронирован' : 'Продаётся'}
                </Text>
              </View>
            )}
            
            <Text style={[s.h1, {color: colors.text}]}>{selectedAnimal?.name}</Text>
            
            <View style={[s.detailRow, {borderColor: colors.border}]}>
              <Text style={s.detailLabel}>Порода:</Text>
              <Text style={s.detailValue}>{selectedAnimal?.breed || '-'}</Text>
            </View>
            <View style={[s.detailRow, {borderColor: colors.border}]}>
              <Text style={s.detailLabel}>Возраст:</Text>
              <Text style={s.detailValue}>{selectedAnimal?.age_months} мес</Text>
            </View>
            <View style={[s.detailRow, {borderColor: colors.border}]}>
              <Text style={s.detailLabel}>Пол:</Text>
              <Text style={s.detailValue}>{selectedAnimal?.gender || '-'}</Text>
            </View>
            <View style={[s.detailRow, {borderColor: colors.border}]}>
              <Text style={s.detailLabel}>Магазин:</Text>
              <Text style={s.detailValue}>{selectedAnimal?.Store?.name || '-'}</Text>
            </View>
            {selectedAnimal?.Store?.address && (
              <View style={[s.detailRow, {borderColor: colors.border}]}>
                <Text style={s.detailLabel}>Адрес:</Text>
                <Text style={s.detailValue}>{selectedAnimal.Store.address}</Text>
              </View>
            )}
            {selectedAnimal?.passport_number && (
              <View style={[s.infoSection, {backgroundColor: colors.bg, borderColor: colors.border, marginTop: 8}]}>
                <Text style={[s.infoLabel, {color: colors.primary}]}>📘 Паспорт</Text>
                <View style={[s.detailRow, {borderColor: colors.border}]}>
                  <Text style={s.detailLabel}>Номер:</Text>
                  <Text style={s.detailValue}>{selectedAnimal.passport_number}</Text>
                </View>
                {selectedAnimal?.passport_issue_date && (
                  <View style={[s.detailRow, {borderColor: colors.border}]}>
                    <Text style={s.detailLabel}>Дата выдачи:</Text>
                    <Text style={s.detailValue}>{selectedAnimal.passport_issue_date}</Text>
                  </View>
                )}
              </View>
            )}
            {selectedAnimal?.vaccinations && selectedAnimal.vaccinations.length > 0 && (
              <View style={[s.infoSection, {backgroundColor: colors.bg, borderColor: colors.border, marginTop: 8}]}>
                <Text style={[s.infoLabel, {color: colors.primary}]}>💉 Прививки</Text>
                {selectedAnimal.vaccinations.map((v: any, idx: number) => (
                  <View key={idx} style={[s.detailRow, {borderColor: colors.border}]}>
                    <Text style={s.detailLabel}>{v.name}:</Text>
                    <Text style={s.detailValue}>{v.date}{v.next_date ? ` (следующая: ${v.next_date})` : ''}</Text>
                  </View>
                ))}
              </View>
            )}
            {selectedAnimal?.treatments && selectedAnimal.treatments.length > 0 && (
              <View style={[s.infoSection, {backgroundColor: colors.bg, borderColor: colors.border, marginTop: 8}]}>
                <Text style={[s.infoLabel, {color: colors.primary}]}>💊 Обработки</Text>
                {selectedAnimal.treatments.map((t: any, idx: number) => (
                  <View key={idx} style={[s.detailRow, {borderColor: colors.border}]}>
                    <Text style={s.detailLabel}>{t.name}:</Text>
                    <Text style={s.detailValue}>{t.date}</Text>
                  </View>
                ))}
              </View>
            )}
            {selectedAnimal?.description && (
              <View style={[s.infoSection, {backgroundColor: colors.bg, borderColor: colors.border}]}>
                <Text style={[s.infoLabel, {color: colors.muted}]}>Описание</Text>
                <Text style={{color: colors.text}}>{selectedAnimal.description}</Text>
              </View>
            )}
            
            <Text style={[s.priceLarge, {color: colors.primary}]}>{selectedAnimal?.price} ₽</Text>
            
            {selectedAnimal?.status !== 'sold' && selectedAnimal?.status !== 'reserved' && (
              <TouchableOpacity style={[s.btn, {backgroundColor: colors.primary}]} onPress={() => { setBookingService({type: 'animal', ...selectedAnimal}); setShowBookingModal(true); }}>
                <Text style={s.btnText}>Забронировать</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity style={[s.btn, {backgroundColor: colors.muted, marginTop: 8}]} onPress={() => setSelectedAnimal(null)}>
              <Text style={s.btnText}>Закрыть</Text>
            </TouchableOpacity>
            
            {animalReviews.filter(r => r.item_id === selectedAnimal?.animal_id).length > 0 && (
              <View style={{marginTop: 16}}>
                <Text style={[s.h2, {color: colors.text}]}>Отзывы</Text>
                {animalReviews.filter(r => r.item_id === selectedAnimal?.animal_id).map((r: any, idx: number) => (
                  <View key={idx} style={[s.reviewCard, {backgroundColor: colors.bg, borderColor: colors.border}]}>
                    <View style={s.reviewHeader}>
                      <Text style={{color: colors.text, fontWeight: '600'}}>{r.user_name || 'Аноним'}</Text>
                      <View style={s.ratingRow}>
                        {Array(5).fill(0).map((_, i) => (
                          <Text key={i} style={{color: i < r.rating ? colors.warning : colors.border}}>★</Text>
                        ))}
                      </View>
                    </View>
                    <Text style={{color: colors.muted}}>{r.comment}</Text>
                    <Text style={{color: colors.muted, fontSize: 12}}>{r.created_at}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
          </ScrollView>
      </Modal>

      <Modal visible={!!selectedService} transparent animationType="fade">
        <ScrollView contentContainerStyle={s.modalBg}>
          <View style={[s.modal, {backgroundColor: colors.card}]}>
            {selectedService?.photo_url ? (
              <Image source={{uri: img(selectedService.photo_url)}} style={s.modalPhoto} />
            ) : (
              <View style={[s.modalPhoto, s.photoFallback]}><Text style={{fontSize: 60}}>✂️</Text></View>
            )}
            <Text style={[s.h1, {color: colors.text}]}>{selectedService?.name}</Text>
            
            <View style={[s.detailRow, {borderColor: colors.border}]}>
              <Text style={s.detailLabel}>Категория:</Text>
              <Text style={s.detailValue}>{selectedService?.category_name || '-'}</Text>
      </View>
            {selectedService?.Store && (
              <>
                <View style={[s.detailRow, {borderColor: colors.border}]}>
                  <Text style={s.detailLabel}>Магазин:</Text>
                  <Text style={s.detailValue}>{selectedService.Store.name}</Text>
                </View>
                {selectedService.Store.address && (
                  <View style={[s.detailRow, {borderColor: colors.border}]}>
                    <Text style={s.detailLabel}>Адрес:</Text>
                    <Text style={s.detailValue}>{selectedService.Store.address}</Text>
                  </View>
                )}
              </>
            )}
            {selectedService?.duration && (
              <View style={[s.detailRow, {borderColor: colors.border}]}>
                <Text style={s.detailLabel}>Длительность:</Text>
                <Text style={s.detailValue}>{selectedService.duration} мин</Text>
              </View>
            )}
            {selectedService?.description && (
              <View style={[s.infoSection, {backgroundColor: colors.bg, borderColor: colors.border}]}>
                <Text style={[s.infoLabel, {color: colors.muted}]}>Описание</Text>
                <Text style={{color: colors.text}}>{selectedService.description}</Text>
              </View>
            )}
            
            <Text style={[s.priceLarge, {color: colors.primary}]}>{selectedService?.price} ₽</Text>
            
            <TouchableOpacity style={[s.btn, {backgroundColor: colors.primary}]} onPress={() => { setBookingService({type: 'service', ...selectedService}); setShowBookingModal(true); }}>
              <Text style={s.btnText}>Записаться на услугу</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.btn, {backgroundColor: colors.muted, marginTop: 8}]} onPress={() => setSelectedService(null)}>
              <Text style={s.btnText}>Закрыть</Text>
            </TouchableOpacity>
            
            {serviceReviews.filter(r => r.item_id === selectedService?.service_id).length > 0 && (
              <View style={{marginTop: 16}}>
                <Text style={[s.h2, {color: colors.text}]}>Отзывы</Text>
                {serviceReviews.filter(r => r.item_id === selectedService?.service_id).map((r: any, idx: number) => (
                  <View key={idx} style={[s.reviewCard, {backgroundColor: colors.bg, borderColor: colors.border}]}>
                    <View style={s.reviewHeader}>
                      <Text style={{color: colors.text, fontWeight: '600'}}>{r.user_name || 'Аноним'}</Text>
                      <View style={s.ratingRow}>
                        {Array(5).fill(0).map((_, i) => (
                          <Text key={i} style={{color: i < r.rating ? colors.warning : colors.border}}>★</Text>
                        ))}
        </View>
                    </View>
                    <Text style={{color: colors.muted}}>{r.comment}</Text>
                    <Text style={{color: colors.muted, fontSize: 12}}>{r.created_at}</Text>
                  </View>
          ))}
        </View>
            )}
          </View>
      </ScrollView>
      </Modal>

      <Modal visible={!!selectedPromo} transparent animationType="fade">
        <View style={s.modalBg}>
          <ScrollView style={[s.modal, {backgroundColor: colors.card}]}>
            <View style={[s.promoHeaderBig, {backgroundColor: colors.danger}]}>
              <Text style={s.promoHeaderBigText}>🔥 АКТИВНАЯ АКЦИЯ</Text>
      </View>
            <Text style={[s.h1, {color: colors.text}]}>{selectedPromo?.name}</Text>
            
            {selectedPromo?.description && (
              <View style={[s.infoSection, {backgroundColor: colors.bg, borderColor: colors.border}]}>
                <Text style={[s.infoLabel, {color: colors.muted}]}>Описание</Text>
                <Text style={{color: colors.text}}>{selectedPromo.description}</Text>
              </View>
            )}
            
            {selectedPromo?.conditions && (
              <View style={[s.infoSection, {backgroundColor: colors.bg, borderColor: colors.border}]}>
                <Text style={[s.infoLabel, {color: colors.muted}]}>Условия акции</Text>
                <Text style={{color: colors.text}}>{selectedPromo.conditions}</Text>
              </View>
            )}
            
            <View style={s.promoDatesRow}>
              <View style={[s.dateBox, {backgroundColor: colors.success}]}>
                <Text style={s.dateBoxLabel}>Начало</Text>
                <Text style={s.dateBoxValue}>{selectedPromo?.start_date || '—'}</Text>
              </View>
              <View style={[s.dateBox, {backgroundColor: selectedPromo?.end_date && new Date(selectedPromo.end_date) <= new Date(Date.now() + 7*24*60*60*1000) ? colors.warning : colors.danger}]}>
                <Text style={s.dateBoxLabel}>Конец</Text>
                <Text style={s.dateBoxValue}>{selectedPromo?.end_date || '—'}</Text>
              </View>
            </View>
            
            <View style={[s.promoDiscountBig, {backgroundColor: colors.primary}]}>
              <Text style={s.promoDiscountBigText}>СКИДКА {selectedPromo?.discount_percent}%</Text>
            </View>
            
            {selectedPromo?.category_name && (
              <Text style={{color: colors.muted, textAlign: 'center', marginTop: 8}}>На категорию: {selectedPromo.category_name}</Text>
            )}
            
            <TouchableOpacity style={[s.btn, {backgroundColor: colors.primary, marginTop: 16}]} onPress={() => { setPage('catalog'); setSelectedPromo(null); }}>
              <Text style={s.btnText}>Перейти к товарам</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.btn, {backgroundColor: colors.muted, marginTop: 8}]} onPress={() => setSelectedPromo(null)}>
              <Text style={s.btnText}>Закрыть</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
        </>
      ) : null}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: {flex: 1},
  msg: {padding: 8, backgroundColor: '#fee2e2'},
  msgText: {textAlign: 'center', color: '#991b1b'},
  p16: {padding: 16, paddingBottom: 130},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16},
  title: {fontSize: 28, fontWeight: '800', marginBottom: 12},
  h1: {fontSize: 24, fontWeight: '700', marginBottom: 10},
  h2: {fontSize: 18, fontWeight: '700', marginVertical: 8},
  box: {width: '100%', borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12},
  input: {borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 8},
  inputSmall: {flex: 1, borderWidth: 1, borderRadius: 10, padding: 10},
  row: {flexDirection: 'row', alignItems: 'center', gap: 8},
  rowBetween: {flexDirection: 'row', justifyContent: 'space-between', marginVertical: 10},
  btn: {paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10, alignItems: 'center'},
  btnSmall: {paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, flex: 1},
  btnText: {color: '#fff', fontWeight: '700'},
  btnTextSmall: {color: '#fff', fontWeight: '600', fontSize: 12},
  grid: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  card: {width: '48%', borderWidth: 1, borderRadius: 12, padding: 8, marginBottom: 8},
  photo: {width: '100%', height: 100, borderRadius: 8, marginBottom: 8},
  listPhoto: {width: '100%', height: 140, borderRadius: 10, marginBottom: 8},
  photoFallback: {justifyContent: 'center', alignItems: 'center', backgroundColor: '#e2e8f0'},
  name: {fontSize: 13, fontWeight: '600', minHeight: 36},
  price: {fontSize: 15, fontWeight: '700', marginVertical: 4},
  iconBtn: {borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8},
  listCard: {borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 8},
  promo: {borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 8},
  chip: {borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, marginRight: 8},
  nav: {position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: 1, paddingTop: 10, paddingBottom: 16, paddingHorizontal: 4, flexDirection: 'row', justifyContent: 'space-between'},
  navItem: {alignItems: 'center', width: '14%', minHeight: 54, justifyContent: 'center'},
  cartIcon: {position: 'relative'},
  badge: {position: 'absolute', right: -10, top: -8, backgroundColor: '#ef4444', minWidth: 18, height: 18, borderRadius: 9, justifyContent: 'center', alignItems: 'center'},
  badgeText: {color: '#fff', fontSize: 10, fontWeight: '700'},
  notifyDot: {position: 'absolute', top: -7, right: -9, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: '#ef4444', justifyContent: 'center', alignItems: 'center'},
  notifyDotText: {color: '#fff', fontSize: 10, fontWeight: '700'},
  modalBg: {flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 16},
  modal: {borderRadius: 16, padding: 16},
  modalPhoto: {width: '100%', height: 200, borderRadius: 12, marginBottom: 12},
  storeRow: {paddingVertical: 10, borderBottomWidth: 1},
  navIcon: {fontSize: 22},
  navLabel: {fontSize: 10, fontWeight: '600', marginTop: 2},
  tabs: {flexDirection: 'row', borderBottomWidth: 1, marginBottom: 16},
  tab: {flex: 1, paddingVertical: 10, alignItems: 'center'},
  tabText: {fontSize: 14, fontWeight: '600'},
  profileCard: {borderWidth: 1, borderRadius: 16, padding: 16, alignItems: 'center', marginBottom: 16},
  avatar: {width: 80, height: 80, borderRadius: 40, backgroundColor: '#4f46e5', justifyContent: 'center', alignItems: 'center', marginBottom: 12},
  avatarText: {color: '#fff', fontSize: 28, fontWeight: '700'},
  profileName: {fontSize: 20, fontWeight: '700', marginBottom: 4},
  bonusBadge: {paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, marginTop: 8},
  bonusText: {color: '#fff', fontWeight: '600'},
  settingsCard: {borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12},
  settingsLabel: {fontSize: 14, fontWeight: '600', marginBottom: 8},
  promoBadge: {paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8},
  promoBadgeText: {color: '#fff', fontWeight: '700'},
  priceLarge: {fontSize: 24, fontWeight: '700', marginVertical: 8},
  promoHeader: {paddingVertical: 10, borderTopLeftRadius: 16, borderTopRightRadius: 16, marginHorizontal: -16, marginBottom: 12},
  promoHeaderText: {color: '#fff', fontWeight: '800', textAlign: 'center', fontSize: 16},
  promoDiscount: {paddingVertical: 10, borderRadius: 10},
  promoDiscountText: {color: '#fff', fontWeight: '700', textAlign: 'center', fontSize: 18},
  discountBadge: {position: 'absolute', top: 8, right: 8, backgroundColor: '#ef4444', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6},
  discountBadgeText: {color: '#fff', fontWeight: '700', fontSize: 12},
  oldPrice: {textDecorationLine: 'line-through', color: '#94a3b8', fontSize: 14, marginLeft: 8},
  priceRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 4},
  statusBadge: {position: 'absolute', top: 8, left: 8, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8},
  statusBadgeText: {color: '#fff', fontWeight: '700', fontSize: 12},
  detailRow: {flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1},
  detailLabel: {color: '#64748b', fontSize: 14},
  detailValue: {color: '#0f172a', fontSize: 14, fontWeight: '600', textAlign: 'right', maxWidth: '60%'},
  infoSection: {borderWidth: 1, borderRadius: 12, padding: 12, marginTop: 12},
  infoLabel: {fontSize: 12, fontWeight: '600', marginBottom: 8},
  promoHeaderBig: {paddingVertical: 14, borderTopLeftRadius: 16, borderTopRightRadius: 16, marginHorizontal: -16, marginBottom: 16},
  promoHeaderBigText: {color: '#fff', fontWeight: '800', textAlign: 'center', fontSize: 18},
  promoDiscountBig: {paddingVertical: 16, borderRadius: 12, marginTop: 12},
  promoDiscountBigText: {color: '#fff', fontWeight: '800', textAlign: 'center', fontSize: 22},
  promoDatesRow: {flexDirection: 'row', justifyContent: 'space-between', marginTop: 12},
  dateBox: {flex: 1, padding: 12, borderRadius: 8, marginHorizontal: 4, alignItems: 'center'},
  dateBoxLabel: {color: '#fff', fontSize: 12, fontWeight: '600'},
  dateBoxValue: {color: '#fff', fontSize: 14, fontWeight: '700', marginTop: 4},
  inputLabel: {fontSize: 14, fontWeight: '600', marginBottom: 4, marginTop: 8},
  reviewCard: {borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 8},
  reviewHeader: {flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8},
  ratingRow: {flexDirection: 'row'},
});
