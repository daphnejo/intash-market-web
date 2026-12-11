import {Language} from '../types';

export interface TranslationDictionary {
  brandName: string;
  nav: {
    home: string;
    categories: string;
    catalog: string;
    favorites: string;
    cart: string;
    profile: string;
    orders: string;
    allCategories: string;
  };
  header: {
    searchPlaceholder: string;
    searchShort: string;
    installApp: string;
    installIOS: string;
    lightMode: string;
    darkMode: string;
    signIn: string;
  };
  pwa: {
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    close: string;
    offlineNotice: string;
    installedToast: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    featuredCaption: string;
  };
  home: {
    categoriesTitle: string;
    categoriesSubtitle: string;
    viewAll: string;
    productsCount: string;
    curatedTitle: string;
    tabs: {
      popular: string;
      new: string;
      bestseller: string;
      recommended: string;
    };
    specialOffersTitle: string;
    specialOffersSubtitle: string;
    exploreOffers: string;
    recentlyViewedTitle: string;
    advantagesTitle: string;
    advantages: {
      deliveryTitle: string;
      deliveryDesc: string;
      qualityTitle: string;
      qualityDesc: string;
      paymentTitle: string;
      paymentDesc: string;
      supportTitle: string;
      supportDesc: string;
    };
    newsletterTitle: string;
    newsletterSubtitle: string;
    newsletterPlaceholder: string;
    newsletterCta: string;
    newsletterSuccess: string;
    newsletterInvalid: string;
  };
  footer: {
    tagline: string;
    marketplaceCol: string;
    customerCol: string;
    companyCol: string;
    about: string;
    deliveryInfo: string;
    returns: string;
    privacy: string;
    terms: string;
    contact: string;
    copyright: string;
    demoNote: string;
  };
  search: {
    title: string;
    placeholder: string;
    clear: string;
    recent: string;
    clearRecent: string;
    popular: string;
    suggestions: string;
    categoriesMatch: string;
    noResultsTitle: string;
    noResultsDesc: string;
    resetSearch: string;
    viewAllResults: string;
  };
  catalog: {
    title: string;
    allProducts: string;
    resultsCount: string;
    filters: string;
    clearAll: string;
    category: string;
    allCategoriesOpt: string;
    priceRange: string;
    minPrice: string;
    maxPrice: string;
    brand: string;
    rating: string;
    ratingAndUp: string;
    availability: string;
    inStockOnly: string;
    sortLabel: string;
    sortOptions: {
      recommended: string;
      newest: string;
      priceAsc: string;
      priceDesc: string;
      popular: string;
    };
    loadMore: string;
    showingOf: string;
    emptyTitle: string;
    emptyDesc: string;
    applyFilters: string;
  };
  product: {
    inStock: string;
    lowStock: string;
    outOfStock: string;
    reviews: string;
    variant: string;
    quantity: string;
    addToCart: string;
    buyNow: string;
    addToFavorites: string;
    removeFromFavorites: string;
    deliveryTitle: string;
    deliveryEstimate: string;
    deliveryPickup: string;
    descriptionTab: string;
    specsTab: string;
    relatedTitle: string;
    recentlyViewedTitle: string;
    notFoundTitle: string;
    notFoundDesc: string;
    backToCatalog: string;
    skuLabel: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    continueShopping: string;
    itemsLabel: string;
    remove: string;
    saveForLater: string;
    moveToCart: string;
    savedForLaterTitle: string;
    summaryTitle: string;
    subtotal: string;
    discount: string;
    estimatedTotal: string;
    proceedToCheckout: string;
    clearCart: string;
    outOfStockNotice: string;
  };
  checkout: {
    title: string;
    demoNotice: string;
    steps: {
      customer: string;
      address: string;
      delivery: string;
      payment: string;
      confirm: string;
    };
    fullName: string;
    phone: string;
    email: string;
    region: string;
    district: string;
    streetAddress: string;
    instructions: string;
    savedAddressesLabel: string;
    useSavedAddress: string;
    deliveryMethods: {
      standardTitle: string;
      standardDesc: string;
      expressTitle: string;
      expressDesc: string;
      pickupTitle: string;
      pickupDesc: string;
    };
    freeLabel: string;
    paymentLocalGroup: string;
    paymentIntlGroup: string;
    paymentCodLabel: string;
    paymentDemoHint: string;
    back: string;
    next: string;
    placeOrder: string;
    orderSummary: string;
    deliveryFee: string;
    total: string;
    confirmedTitle: string;
    confirmedSubtitle: string;
    orderNumberLabel: string;
    viewOrders: string;
    backHome: string;
    validationRequired: string;
    validationPhone: string;
    emptyCheckoutTitle: string;
    emptyCheckoutDesc: string;
  };
  account: {
    title: string;
    demoBanner: string;
    signIn: string;
    signUp: string;
    forgotPassword: string;
    signOut: string;
    emailLabel: string;
    passwordLabel: string;
    fullNameLabel: string;
    phoneLabel: string;
    noAccount: string;
    hasAccount: string;
    forgotLink: string;
    backToSignIn: string;
    resetSentTitle: string;
    resetSentDesc: string;
    sendResetBtn: string;
    tabs: {
      overview: string;
      profile: string;
      addresses: string;
      orders: string;
      favorites: string;
      recent: string;
    };
    saveChanges: string;
    addAddress: string;
    addressLabel: string;
    deleteAddress: string;
    noAddresses: string;
    favoritesEmpty: string;
    recentEmpty: string;
    demoQuickFill: string;
    authErrorRequired: string;
    authErrorEmail: string;
    authErrorCredentials: string;
    welcomeBack: string;
  };
  orders: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    orderId: string;
    orderDate: string;
    total: string;
    itemsCount: string;
    viewDetails: string;
    closeDetails: string;
    trackingTitle: string;
    shippingTo: string;
    paymentUsed: string;
    deliveryUsed: string;
    cancelOrder: string;
    statuses: {
      pending: string;
      confirmed: string;
      processing: string;
      shipped: string;
      delivered: string;
      cancelled: string;
    };
  };
  toasts: {
    addedToCart: string;
    removedFromCart: string;
    savedForLater: string;
    addedToFav: string;
    removedFromFav: string;
    profileUpdated: string;
    addressAdded: string;
    signedIn: string;
    signedUp: string;
    signedOut: string;
    orderCancelled: string;
    themeChanged: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  uz: {
    brandName: 'INT MARKET',
    nav: {
      home: 'Bosh sahifa',
      categories: 'Kategoriyalar',
      catalog: 'Katalog',
      favorites: 'Sevimlilar',
      cart: 'Savat',
      profile: 'Profil',
      orders: 'Buyurtmalar',
      allCategories: 'Barcha kategoriyalar',
    },
    header: {
      searchPlaceholder: 'Mahsulot, brend yoki kategoriya qidiring...',
      searchShort: 'Qidirish...',
      installApp: 'Ilovani o‘rnatish',
      installIOS: 'iOS ga o‘rnatish',
      lightMode: 'Yorug‘ rejim',
      darkMode: 'Qorong‘i rejim',
      signIn: 'Kirish',
    },
    pwa: {
      iosTitle: 'iPhone / iPad ga o‘rnatish',
      iosStep1: '1. Safari panelidagi Ulashish (Share) tugmasini bosing.',
      iosStep2: '2. Pastga suring va "Ekranimga qo‘shish" (Add to Home Screen) ni tanlang.',
      close: 'Yopish',
      offlineNotice: 'Oflayn rejim — keshlangan katalog ko‘rsatilmoqda. Buyurtma uchun internet zarur.',
      installedToast: 'INT MARKET ilovasi o‘rnatildi',
    },
    hero: {
      kicker: 'INT MARKET · 2026 KOLLEKSIYA',
      title: 'Kundalik texnologiya va did uchun aniq tanlov.',
      subtitle:
        'Smartfonlar, kompyuterlar, uy jihozlari va zamonaviy aksessuarlar — tezkor yetkazib berish va qulay to‘lov bilan.',
      primaryCta: 'Katalogni ko‘rish',
      secondaryCta: 'Maxsus takliflar',
      featuredCaption: 'Tanlangan flagman qurilma',
    },
    home: {
      categoriesTitle: 'Asosiy kategoriyalar',
      categoriesSubtitle: 'Har bir yo‘nalish bo‘yicha tekshirilgan mahsulotlar',
      viewAll: 'Barchasi',
      productsCount: 'mahsulot',
      curatedTitle: 'Tanlangan mahsulotlar',
      tabs: {
        popular: 'Ommabop',
        new: 'Yangi kelganlar',
        bestseller: 'Ko‘p sotilgan',
        recommended: 'Tavsiya etilgan',
      },
      specialOffersTitle: 'Maxsus takliflar',
      specialOffersSubtitle: 'Cheklangan muddatli narxlar va to‘plamlar',
      exploreOffers: 'Takliflarni ochish',
      recentlyViewedTitle: 'Yaqinda ko‘rilganlar',
      advantagesTitle: 'Nima uchun INT MARKET',
      advantages: {
        deliveryTitle: 'Tezkor yetkazib berish',
        deliveryDesc: 'Toshkent bo‘ylab shu kuni, barcha viloyatlarga 1–3 ish kunida.',
        qualityTitle: 'Rasmiy kafolat',
        qualityDesc: 'Barcha texnika va brend mahsulotlari asl sertifikat bilan.',
        paymentTitle: 'Qulay to‘lov tizimlari',
        paymentDesc: 'Uzcard, Humo, Payme, Click, Visa, Mastercard va naqd to‘lov.',
        supportTitle: 'Doimiy qo‘llab-quvvatlash',
        supportDesc: 'Buyurtmani kuzatish va qaytarishda tezkor yordam.',
      },
      newsletterTitle: 'Yangi kelgan mahsulotlardan xabardor bo‘ling',
      newsletterSubtitle: 'Faqat muhim yangiliklar va mavsumiy katalog yangilanishlari.',
      newsletterPlaceholder: 'Elektron pochta manzilingiz',
      newsletterCta: 'Obuna bo‘lish',
      newsletterSuccess: 'Rahmat! Obuna muvaffaqiyatli saqlandi.',
      newsletterInvalid: 'Iltimos, to‘g‘ri elektron pochta manzilini kiriting.',
    },
    footer: {
      tagline: 'O‘zbekiston va xalqaro xaridorlar uchun zamonaviy raqamli marketpleys.',
      marketplaceCol: 'Marketpleys',
      customerCol: 'Xaridorlarga',
      companyCol: 'Kompaniya',
      about: 'Biz haqimizda',
      deliveryInfo: 'Yetkazib berish shartlari',
      returns: 'Qaytarish tartibi',
      privacy: 'Maxfiylik siyosati',
      terms: 'Foydalanish qoidalari',
      contact: 'Aloqa markazi',
      copyright: '© 2026 INT MARKET. Barcha huquqlar himoyalangan.',
      demoNote: 'Prototip muhiti: demo ma’lumotlar brauzerda saqlanadi.',
    },
    search: {
      title: 'Qidiruv',
      placeholder: 'Mahsulot nomi yoki kategoriya kiriting...',
      clear: 'Tozalash',
      recent: 'So‘nggi qidiruvlar',
      clearRecent: 'Tarixni tozalash',
      popular: 'Ommabop so‘rovlar',
      suggestions: 'Topilgan mahsulotlar',
      categoriesMatch: 'Kategoriyalar',
      noResultsTitle: 'Hech narsa topilmadi',
      noResultsDesc: 'Boshqa kalit so‘z bilan urinib ko‘ring yoki barcha kategoriyalarni ko‘ring.',
      resetSearch: 'Qidiruvni tozalash',
      viewAllResults: 'Barcha natijalarni ko‘rish',
    },
    catalog: {
      title: 'Mahsulotlar katalogi',
      allProducts: 'Barcha mahsulotlar',
      resultsCount: 'ta mahsulot',
      filters: 'Filtrlar',
      clearAll: 'Filtrlarni tozalash',
      category: 'Kategoriya',
      allCategoriesOpt: 'Barcha kategoriyalar',
      priceRange: 'Narx oralig‘i',
      minPrice: 'Dan',
      maxPrice: 'Gacha',
      brand: 'Brend',
      rating: 'Reyting',
      ratingAndUp: 'va yuqori',
      availability: 'Mavjudligi',
      inStockOnly: 'Faqat sotuvda borlari',
      sortLabel: 'Saralash',
      sortOptions: {
        recommended: 'Tavsiya etilgan',
        newest: 'Eng yangilari',
        priceAsc: 'Arzonidan qimmatiga',
        priceDesc: 'Qimmatidan arzoniga',
        popular: 'Ommabop',
      },
      loadMore: 'Yana ko‘rsatish',
      showingOf: 'Ko‘rsatilmoqda:',
      emptyTitle: 'Mos mahsulot topilmadi',
      emptyDesc: 'Tanlangan filtrlarni o‘zgartiring yoki hammasini tozalang.',
      applyFilters: 'Natijalarni ko‘rish',
    },
    product: {
      inStock: 'Sotuvda mavjud',
      lowStock: 'Kam qoldi',
      outOfStock: 'Sotuvda yo‘q',
      reviews: 'ta sharh',
      variant: 'Variantni tanlang',
      quantity: 'Miqdor',
      addToCart: 'Savatga qo‘shish',
      buyNow: 'Hoziroq xarid qilish',
      addToFavorites: 'Sevimlilarga qo‘shish',
      removeFromFavorites: 'Sevimlilardan olish',
      deliveryTitle: 'Yetkazib berish ma’lumoti',
      deliveryEstimate: 'Kuryer orqali yetkazib berish:',
      deliveryPickup: 'Topshirish punktidan bepul olib ketish mumkin',
      descriptionTab: 'Tavsif',
      specsTab: 'Texnik xususiyatlar',
      relatedTitle: 'O‘xshash mahsulotlar',
      recentlyViewedTitle: 'Yaqinda ko‘rilganlar',
      notFoundTitle: 'Mahsulot topilmadi',
      notFoundDesc: 'Ushbu mahsulot katalogdan o‘chirilgan yoki havola noto‘g‘ri.',
      backToCatalog: 'Katalogga qaytish',
      skuLabel: 'Artikul',
    },
    cart: {
      title: 'Xarid savati',
      emptyTitle: 'Savatingiz bo‘sh',
      emptyDesc: 'Yoqtirgan mahsulotlaringizni katalogdan tanlab savatga qo‘shing.',
      continueShopping: 'Xaridni davom ettirish',
      itemsLabel: 'ta mahsulot',
      remove: 'O‘chirish',
      saveForLater: 'Keyinga saqlash',
      moveToCart: 'Savatga qaytarish',
      savedForLaterTitle: 'Keyinga saqlanganlar',
      summaryTitle: 'Buyurtma xulosasi',
      subtotal: 'Mahsulotlar qiymati',
      discount: 'Chegirma',
      estimatedTotal: 'Jami to‘lov',
      proceedToCheckout: 'Rasmiylashtirishga o‘tish',
      clearCart: 'Savatni tozalash',
      outOfStockNotice: 'Ba’zi mahsulotlar hozirda mavjud emas',
    },
    checkout: {
      title: 'Buyurtmani rasmiylashtirish',
      demoNotice: 'Demo rasmiylashtirish: real to‘lov integratsiyasi ulanmagan.',
      steps: {
        customer: 'Mijoz',
        address: 'Manzil',
        delivery: 'Yetkazib berish',
        payment: 'To‘lov',
        confirm: 'Tasdiqlash',
      },
      fullName: 'To‘liq ism-sharif',
      phone: 'Telefon raqami',
      email: 'Elektron pochta (ixtiyoriy)',
      region: 'Viloyat / Shahar',
      district: 'Tuman',
      streetAddress: 'Ko‘cha, uy va xonadon',
      instructions: 'Kuryer uchun izoh (ixtiyoriy)',
      savedAddressesLabel: 'Saqlangan manzillar',
      useSavedAddress: 'Tanlash',
      deliveryMethods: {
        standardTitle: 'Standart kuryer',
        standardDesc: '1–3 ish kuni ichida eshikkacha',
        expressTitle: 'Ekspress yetkazib berish',
        expressDesc: 'Shu kuni yoki ertasi kuni tezkor',
        pickupTitle: 'INT punktdan olib ketish',
        pickupDesc: 'Eng yaqin topshirish punktidan',
      },
      freeLabel: 'Bepul',
      paymentLocalGroup: 'Mahalliy to‘lov tizimlari (O‘zbekiston)',
      paymentIntlGroup: 'Xalqaro bank kartalari',
      paymentCodLabel: 'Qabul qilishda to‘lov (Naqd / Terminal)',
      paymentDemoHint: 'Sozlanadigan demo to‘lov varianti — karta ma’lumoti yechilmaydi.',
      back: 'Orqaga',
      next: 'Davom etish',
      placeOrder: 'Buyurtmani tasdiqlash',
      orderSummary: 'Buyurtma tarkibi',
      deliveryFee: 'Yetkazib berish',
      total: 'Jami',
      confirmedTitle: 'Buyurtmangiz qabul qilindi!',
      confirmedSubtitle: 'Demo buyurtma muvaffaqiyatli yaratildi va tarixga saqlandi.',
      orderNumberLabel: 'Buyurtma raqami',
      viewOrders: 'Buyurtmalarimni ko‘rish',
      backHome: 'Bosh sahifaga qaytish',
      validationRequired: 'Majburiy maydonni to‘ldiring',
      validationPhone: 'Telefon raqamini to‘g‘ri kiriting (masalan: +998 90 123 45 67)',
      emptyCheckoutTitle: 'Savat bo‘sh',
      emptyCheckoutDesc: 'Buyurtma berish uchun avval mahsulot qo‘shing.',
    },
    account: {
      title: 'Shaxsiy kabinet',
      demoBanner: 'Demo avtorizatsiya: ma’lumotlar faqat ushbu brauzerda saqlanadi.',
      signIn: 'Kirish',
      signUp: 'Ro‘yxatdan o‘tish',
      forgotPassword: 'Parolni tiklash',
      signOut: 'Chiqish',
      emailLabel: 'Elektron pochta',
      passwordLabel: 'Parol',
      fullNameLabel: 'To‘liq ism',
      phoneLabel: 'Telefon raqam',
      noAccount: 'Hisobingiz yo‘qmi?',
      hasAccount: 'Hisobingiz bormi?',
      forgotLink: 'Parolni unutdingizmi?',
      backToSignIn: 'Kirish sahifasiga qaytish',
      resetSentTitle: 'Tiklash yo‘riqnomasi yuborildi (Demo)',
      resetSentDesc: 'Agar ushbu email tizimda bo‘lsa, demo tiklash xabari shakllantirildi.',
      sendResetBtn: 'Tiklash havolasini yuborish',
      tabs: {
        overview: 'Umumiy',
        profile: 'Shaxsiy ma’lumot',
        addresses: 'Manzillar',
        orders: 'Buyurtmalar',
        favorites: 'Sevimlilar',
        recent: 'Ko‘rilganlar',
      },
      saveChanges: 'O‘zgarishlarni saqlash',
      addAddress: 'Yangi manzil qo‘shish',
      addressLabel: 'Manzil nomi (Uy, Ish)',
      deleteAddress: 'O‘chirish',
      noAddresses: 'Saqlangan manzillar yo‘q.',
      favoritesEmpty: 'Sevimli mahsulotlar hali tanlanmagan.',
      recentEmpty: 'Yaqinda ko‘rilgan mahsulotlar yo‘q.',
      demoQuickFill: 'Demo hisob bilan kirish',
      authErrorRequired: 'Barcha maydonlarni to‘ldiring.',
      authErrorEmail: 'Email formati noto‘g‘ri.',
      authErrorCredentials: 'Email yoki parol noto‘g‘ri.',
      welcomeBack: 'Xush kelibsiz',
    },
    orders: {
      title: 'Buyurtmalar tarixi',
      emptyTitle: 'Hali buyurtmalar yo‘q',
      emptyDesc: 'Birinchi buyurtmangizni rasmiylashtirganingizdan so‘ng bu yerda kuzatishingiz mumkin.',
      orderId: 'Buyurtma',
      orderDate: 'Sana',
      total: 'Jami summa',
      itemsCount: 'ta mahsulot',
      viewDetails: 'Batafsil',
      closeDetails: 'Yopish',
      trackingTitle: 'Buyurtma holati',
      shippingTo: 'Yetkazish manzili',
      paymentUsed: 'To‘lov usuli',
      deliveryUsed: 'Yetkazish turi',
      cancelOrder: 'Buyurtmani bekor qilish',
      statuses: {
        pending: 'Kutilmoqda',
        confirmed: 'Tasdiqlandi',
        processing: 'Tayyorlanmoqda',
        shipped: 'Yo‘lda',
        delivered: 'Yetkazildi',
        cancelled: 'Bekor qilindi',
      },
    },
    toasts: {
      addedToCart: 'Savatga qo‘shildi',
      removedFromCart: 'Savatdan o‘chirildi',
      savedForLater: 'Keyinga saqlandi',
      addedToFav: 'Sevimlilarga qo‘shildi',
      removedFromFav: 'Sevimlilardan olib tashlandi',
      profileUpdated: 'Profil ma’lumotlari yangilandi',
      addressAdded: 'Manzil saqlandi',
      signedIn: 'Tizimga muvaffaqiyatli kirdingiz',
      signedUp: 'Hisob yaratildi',
      signedOut: 'Tizimdan chiqdingiz',
      orderCancelled: 'Buyurtma bekor qilindi',
      themeChanged: 'Mavzu yangilandi',
    },
  },
  ru: {
    brandName: 'INT MARKET',
    nav: {
      home: 'Главная',
      categories: 'Категории',
      catalog: 'Каталог',
      favorites: 'Избранное',
      cart: 'Корзина',
      profile: 'Профиль',
      orders: 'Заказы',
      allCategories: 'Все категории',
    },
    header: {
      searchPlaceholder: 'Поиск товаров, брендов и категорий...',
      searchShort: 'Поиск...',
      installApp: 'Установить',
      installIOS: 'На iOS',
      lightMode: 'Светлая тема',
      darkMode: 'Тёмная тема',
      signIn: 'Войти',
    },
    pwa: {
      iosTitle: 'Установка на iPhone / iPad',
      iosStep1: '1. Нажмите кнопку «Поделиться» в нижней панели Safari.',
      iosStep2: '2. Прокрутите вниз и выберите «На экран «Домой»».',
      close: 'Закрыть',
      offlineNotice: 'Офлайн-режим — показан кэшированный каталог. Для заказа нужна сеть.',
      installedToast: 'Приложение INT MARKET установлено',
    },
    hero: {
      kicker: 'INT MARKET · КОЛЛЕКЦИЯ 2026',
      title: 'Технологии и стиль с продуманным отбором.',
      subtitle:
        'Смартфоны, компьютеры, техника для дома и аксессуары — быстрая доставка и удобные способы оплаты.',
      primaryCta: 'Открыть каталог',
      secondaryCta: 'Спецпредложения',
      featuredCaption: 'Выбранный флагман',
    },
    home: {
      categoriesTitle: 'Основные категории',
      categoriesSubtitle: 'Проверенные товары по ключевым направлениям',
      viewAll: 'Смотреть все',
      productsCount: 'товаров',
      curatedTitle: 'Подборка товаров',
      tabs: {
        popular: 'Популярные',
        new: 'Новинки',
        bestseller: 'Хиты продаж',
        recommended: 'Рекомендуем',
      },
      specialOffersTitle: 'Специальные предложения',
      specialOffersSubtitle: 'Выгодные комплекты и сезонные цены',
      exploreOffers: 'Смотреть предложения',
      recentlyViewedTitle: 'Недавно просмотренные',
      advantagesTitle: 'Преимущества INT MARKET',
      advantages: {
        deliveryTitle: 'Быстрая доставка',
        deliveryDesc: 'В день заказа по Ташкенту и 1–3 рабочих дня по регионам.',
        qualityTitle: 'Проверенное качество',
        qualityDesc: 'Оригинальная продукция с официальной гарантией.',
        paymentTitle: 'Гибкая оплата',
        paymentDesc: 'Uzcard, Humo, Payme, Click, Visa, Mastercard и оплата при получении.',
        supportTitle: 'Поддержка клиентов',
        supportDesc: 'Оперативная помощь по заказам, доставке и возвратам.',
      },
      newsletterTitle: 'Подписка на обновления каталога',
      newsletterSubtitle: 'Только важные поступления и актуальные подборки.',
      newsletterPlaceholder: 'Ваш email адрес',
      newsletterCta: 'Подписаться',
      newsletterSuccess: 'Спасибо! Подписка оформлена.',
      newsletterInvalid: 'Пожалуйста, введите корректный email.',
    },
    footer: {
      tagline: 'Современный цифровой маркетплейс для покупателей в Узбекистане и за рубежом.',
      marketplaceCol: 'Маркетплейс',
      customerCol: 'Покупателям',
      companyCol: 'Компания',
      about: 'О платформе',
      deliveryInfo: 'Условия доставки',
      returns: 'Возврат товара',
      privacy: 'Конфиденциальность',
      terms: 'Правила сервиса',
      contact: 'Контакты',
      copyright: '© 2026 INT MARKET. Все права защищены.',
      demoNote: 'Прототип: демо-данные хранятся локально в браузере.',
    },
    search: {
      title: 'Поиск',
      placeholder: 'Введите название товара или категории...',
      clear: 'Очистить',
      recent: 'Недавние запросы',
      clearRecent: 'Очистить историю',
      popular: 'Популярные запросы',
      suggestions: 'Найденные товары',
      categoriesMatch: 'Категории',
      noResultsTitle: 'Ничего не найдено',
      noResultsDesc: 'Попробуйте другой запрос или выберите категорию из каталога.',
      resetSearch: 'Сбросить поиск',
      viewAllResults: 'Все результаты',
    },
    catalog: {
      title: 'Каталог товаров',
      allProducts: 'Все товары',
      resultsCount: 'товаров',
      filters: 'Фильтры',
      clearAll: 'Сбросить фильтры',
      category: 'Категория',
      allCategoriesOpt: 'Все категории',
      priceRange: 'Диапазон цен',
      minPrice: 'От',
      maxPrice: 'До',
      brand: 'Бренд',
      rating: 'Рейтинг',
      ratingAndUp: 'и выше',
      availability: 'Наличие',
      inStockOnly: 'Только в наличии',
      sortLabel: 'Сортировка',
      sortOptions: {
        recommended: 'Рекомендуемые',
        newest: 'Сначала новинки',
        priceAsc: 'Сначала дешевле',
        priceDesc: 'Сначала дороже',
        popular: 'По популярности',
      },
      loadMore: 'Показать ещё',
      showingOf: 'Показано:',
      emptyTitle: 'Товары не найдены',
      emptyDesc: 'Измените параметры фильтрации или сбросьте фильтры.',
      applyFilters: 'Показать товары',
    },
    product: {
      inStock: 'В наличии',
      lowStock: 'Осталось мало',
      outOfStock: 'Нет в наличии',
      reviews: 'отзывов',
      variant: 'Выберите вариант',
      quantity: 'Количество',
      addToCart: 'В корзину',
      buyNow: 'Купить сейчас',
      addToFavorites: 'В избранное',
      removeFromFavorites: 'Убрать из избранного',
      deliveryTitle: 'Информация о доставке',
      deliveryEstimate: 'Курьерская доставка:',
      deliveryPickup: 'Доступен бесплатный самовывоз из пункта выдачи',
      descriptionTab: 'Описание',
      specsTab: 'Характеристики',
      relatedTitle: 'Похожие товары',
      recentlyViewedTitle: 'Вы недавно смотрели',
      notFoundTitle: 'Товар не найден',
      notFoundDesc: 'Возможно, товар удалён или ссылка указана неверно.',
      backToCatalog: 'Вернуться в каталог',
      skuLabel: 'Артикул',
    },
    cart: {
      title: 'Корзина',
      emptyTitle: 'Ваша корзина пуста',
      emptyDesc: 'Добавьте понравившиеся товары из каталога, чтобы оформить заказ.',
      continueShopping: 'Перейти в каталог',
      itemsLabel: 'товаров',
      remove: 'Удалить',
      saveForLater: 'Отложить',
      moveToCart: 'В корзину',
      savedForLaterTitle: 'Отложенные товары',
      summaryTitle: 'Итог заказа',
      subtotal: 'Товары',
      discount: 'Скидка',
      estimatedTotal: 'Итого к оплате',
      proceedToCheckout: 'Оформить заказ',
      clearCart: 'Очистить корзину',
      outOfStockNotice: 'Некоторые товары временно отсутствуют',
    },
    checkout: {
      title: 'Оформление заказа',
      demoNotice: 'Демо-оформление: реальная платёжная система не подключена.',
      steps: {
        customer: 'Получатель',
        address: 'Адрес',
        delivery: 'Доставка',
        payment: 'Оплата',
        confirm: 'Готово',
      },
      fullName: 'ФИО получателя',
      phone: 'Номер телефона',
      email: 'Email (необязательно)',
      region: 'Регион / Город',
      district: 'Район',
      streetAddress: 'Улица, дом, квартира',
      instructions: 'Комментарий курьеру (необязательно)',
      savedAddressesLabel: 'Сохранённые адреса',
      useSavedAddress: 'Выбрать',
      deliveryMethods: {
        standardTitle: 'Стандартная доставка',
        standardDesc: '1–3 рабочих дня до двери',
        expressTitle: 'Экспресс-доставка',
        expressDesc: 'В день заказа или на следующий день',
        pickupTitle: 'Самовывоз из пункта INT',
        pickupDesc: 'Из ближайшего пункта выдачи',
      },
      freeLabel: 'Бесплатно',
      paymentLocalGroup: 'Локальные системы (Узбекистан)',
      paymentIntlGroup: 'Международные карты',
      paymentCodLabel: 'При получении (Наличные / Терминал)',
      paymentDemoHint: 'Настраиваемый демо-вариант оплаты — списание не производится.',
      back: 'Назад',
      next: 'Далее',
      placeOrder: 'Подтвердить заказ',
      orderSummary: 'Состав заказа',
      deliveryFee: 'Доставка',
      total: 'Итого',
      confirmedTitle: 'Заказ оформлен!',
      confirmedSubtitle: 'Демо-заказ успешно создан и добавлен в историю.',
      orderNumberLabel: 'Номер заказа',
      viewOrders: 'Мои заказы',
      backHome: 'На главную',
      validationRequired: 'Заполните обязательное поле',
      validationPhone: 'Введите корректный телефон (например: +998 90 123 45 67)',
      emptyCheckoutTitle: 'Корзина пуста',
      emptyCheckoutDesc: 'Добавьте товары в корзину перед оформлением.',
    },
    account: {
      title: 'Личный кабинет',
      demoBanner: 'Демо-авторизация: данные сохраняются локально в браузере.',
      signIn: 'Вход',
      signUp: 'Регистрация',
      forgotPassword: 'Восстановление пароля',
      signOut: 'Выйти',
      emailLabel: 'Email',
      passwordLabel: 'Пароль',
      fullNameLabel: 'Имя и фамилия',
      phoneLabel: 'Телефон',
      noAccount: 'Нет аккаунта?',
      hasAccount: 'Уже есть аккаунт?',
      forgotLink: 'Забыли пароль?',
      backToSignIn: 'Вернуться ко входу',
      resetSentTitle: 'Инструкция отправлена (Демо)',
      resetSentDesc: 'Если email зарегистрирован локально, сформировано демо-уведомление.',
      sendResetBtn: 'Отправить ссылку',
      tabs: {
        overview: 'Обзор',
        profile: 'Профиль',
        addresses: 'Адреса',
        orders: 'Заказы',
        favorites: 'Избранное',
        recent: 'Недавние',
      },
      saveChanges: 'Сохранить',
      addAddress: 'Добавить адрес',
      addressLabel: 'Название (Дом, Офис)',
      deleteAddress: 'Удалить',
      noAddresses: 'Сохранённых адресов пока нет.',
      favoritesEmpty: 'Список избранного пуст.',
      recentEmpty: 'Нет недавно просмотренных товаров.',
      demoQuickFill: 'Войти в демо-аккаунт',
      authErrorRequired: 'Заполните все поля.',
      authErrorEmail: 'Некорректный формат email.',
      authErrorCredentials: 'Неверный email или пароль.',
      welcomeBack: 'С возвращением',
    },
    orders: {
      title: 'История заказов',
      emptyTitle: 'Заказов пока нет',
      emptyDesc: 'После оформления первого заказа вы сможете отслеживать его здесь.',
      orderId: 'Заказ',
      orderDate: 'Дата',
      total: 'Сумма',
      itemsCount: 'товаров',
      viewDetails: 'Подробнее',
      closeDetails: 'Скрыть',
      trackingTitle: 'Статус заказа',
      shippingTo: 'Адрес доставки',
      paymentUsed: 'Способ оплаты',
      deliveryUsed: 'Способ доставки',
      cancelOrder: 'Отменить заказ',
      statuses: {
        pending: 'Ожидает',
        confirmed: 'Подтверждён',
        processing: 'В обработке',
        shipped: 'В пути',
        delivered: 'Доставлен',
        cancelled: 'Отменён',
      },
    },
    toasts: {
      addedToCart: 'Добавлено в корзину',
      removedFromCart: 'Удалено из корзины',
      savedForLater: 'Товар отложен',
      addedToFav: 'Добавлено в избранное',
      removedFromFav: 'Удалено из избранного',
      profileUpdated: 'Профиль обновлён',
      addressAdded: 'Адрес сохранён',
      signedIn: 'Вы вошли в аккаунт',
      signedUp: 'Аккаунт создан',
      signedOut: 'Вы вышли из аккаунта',
      orderCancelled: 'Заказ отменён',
      themeChanged: 'Тема обновлена',
    },
  },
  en: {
    brandName: 'INT MARKET',
    nav: {
      home: 'Home',
      categories: 'Categories',
      catalog: 'Catalog',
      favorites: 'Favorites',
      cart: 'Cart',
      profile: 'Profile',
      orders: 'Orders',
      allCategories: 'All categories',
    },
    header: {
      searchPlaceholder: 'Search products, brands, or categories...',
      searchShort: 'Search...',
      installApp: 'Install App',
      installIOS: 'Install on iOS',
      lightMode: 'Light mode',
      darkMode: 'Dark mode',
      signIn: 'Sign in',
    },
    pwa: {
      iosTitle: 'Install on iPhone / iPad',
      iosStep1: '1. Tap the Share button in Safari.',
      iosStep2: '2. Scroll down and tap "Add to Home Screen".',
      close: 'Close',
      offlineNotice: 'Offline mode — browsing cached catalog. Connection required to place orders.',
      installedToast: 'INT MARKET installed',
    },
    hero: {
      kicker: 'INT MARKET · 2026 COLLECTION',
      title: 'Precision hardware and everyday essentials, curated.',
      subtitle:
        'Smartphones, computers, home appliances, and lifestyle gear — delivered quickly with flexible payment options.',
      primaryCta: 'Explore catalog',
      secondaryCta: 'Special offers',
      featuredCaption: 'Featured flagship release',
    },
    home: {
      categoriesTitle: 'Main categories',
      categoriesSubtitle: 'Curated departments built for fast discovery',
      viewAll: 'View all',
      productsCount: 'items',
      curatedTitle: 'Curated marketplace',
      tabs: {
        popular: 'Popular',
        new: 'New arrivals',
        bestseller: 'Best sellers',
        recommended: 'Recommended',
      },
      specialOffersTitle: 'Special offers',
      specialOffersSubtitle: 'Seasonal pricing and limited-batch reductions',
      exploreOffers: 'Browse offers',
      recentlyViewedTitle: 'Recently viewed',
      advantagesTitle: 'Why INT MARKET',
      advantages: {
        deliveryTitle: 'Fast regional delivery',
        deliveryDesc: 'Same-day dispatch in Tashkent and 1–3 business days nationwide.',
        qualityTitle: 'Verified authenticity',
        qualityDesc: 'Official manufacturer warranty and quality checks across categories.',
        paymentTitle: 'Flexible payments',
        paymentDesc: 'Uzcard, Humo, Payme, Click, Visa, Mastercard, and Cash on Delivery.',
        supportTitle: 'Dedicated support',
        supportDesc: 'Responsive order tracking and straightforward returns.',
      },
      newsletterTitle: 'Stay updated on new arrivals',
      newsletterSubtitle: 'Quiet product drops and curated seasonal highlights.',
      newsletterPlaceholder: 'Enter your email address',
      newsletterCta: 'Subscribe',
      newsletterSuccess: 'Subscribed! Thank you for joining.',
      newsletterInvalid: 'Please enter a valid email address.',
    },
    footer: {
      tagline: 'A modern digital marketplace engineered for clarity, speed, and mobile convenience.',
      marketplaceCol: 'Marketplace',
      customerCol: 'Customer care',
      companyCol: 'Company',
      about: 'About INT MARKET',
      deliveryInfo: 'Delivery policy',
      returns: 'Returns & warranty',
      privacy: 'Privacy policy',
      terms: 'Terms of service',
      contact: 'Contact support',
      copyright: '© 2026 INT MARKET. All rights reserved.',
      demoNote: 'Prototype environment: demo data is stored locally in your browser.',
    },
    search: {
      title: 'Search',
      placeholder: 'Type a product name or category...',
      clear: 'Clear',
      recent: 'Recent searches',
      clearRecent: 'Clear history',
      popular: 'Popular searches',
      suggestions: 'Matching products',
      categoriesMatch: 'Categories',
      noResultsTitle: 'No matching products',
      noResultsDesc: 'Try a different search term or browse all categories.',
      resetSearch: 'Reset search',
      viewAllResults: 'View all results',
    },
    catalog: {
      title: 'Product catalog',
      allProducts: 'All products',
      resultsCount: 'products',
      filters: 'Filters',
      clearAll: 'Clear all filters',
      category: 'Category',
      allCategoriesOpt: 'All categories',
      priceRange: 'Price range',
      minPrice: 'Min',
      maxPrice: 'Max',
      brand: 'Brand',
      rating: 'Minimum rating',
      ratingAndUp: '& up',
      availability: 'Availability',
      inStockOnly: 'In stock only',
      sortLabel: 'Sort by',
      sortOptions: {
        recommended: 'Recommended',
        newest: 'Newest',
        priceAsc: 'Price: low to high',
        priceDesc: 'Price: high to low',
        popular: 'Most popular',
      },
      loadMore: 'Load more',
      showingOf: 'Showing',
      emptyTitle: 'No products match these filters',
      emptyDesc: 'Adjust your filter selections or clear all filters to start fresh.',
      applyFilters: 'Show results',
    },
    product: {
      inStock: 'In stock',
      lowStock: 'Low stock',
      outOfStock: 'Out of stock',
      reviews: 'reviews',
      variant: 'Select variant',
      quantity: 'Quantity',
      addToCart: 'Add to cart',
      buyNow: 'Buy now',
      addToFavorites: 'Add to favorites',
      removeFromFavorites: 'Remove from favorites',
      deliveryTitle: 'Delivery information',
      deliveryEstimate: 'Courier dispatch:',
      deliveryPickup: 'Free pickup available at INT collection points',
      descriptionTab: 'Description',
      specsTab: 'Specifications',
      relatedTitle: 'Related products',
      recentlyViewedTitle: 'Recently viewed',
      notFoundTitle: 'Product not found',
      notFoundDesc: 'This product may have been removed or the URL is incorrect.',
      backToCatalog: 'Back to catalog',
      skuLabel: 'SKU',
    },
    cart: {
      title: 'Shopping cart',
      emptyTitle: 'Your cart is empty',
      emptyDesc: 'Explore the catalog and add items to begin your order.',
      continueShopping: 'Continue shopping',
      itemsLabel: 'items',
      remove: 'Remove',
      saveForLater: 'Save for later',
      moveToCart: 'Move to cart',
      savedForLaterTitle: 'Saved for later',
      summaryTitle: 'Order summary',
      subtotal: 'Subtotal',
      discount: 'Discount',
      estimatedTotal: 'Estimated total',
      proceedToCheckout: 'Proceed to checkout',
      clearCart: 'Clear cart',
      outOfStockNotice: 'Some items are currently unavailable',
    },
    checkout: {
      title: 'Checkout',
      demoNotice: 'Demo checkout flow: no real payment processor is connected.',
      steps: {
        customer: 'Customer',
        address: 'Address',
        delivery: 'Delivery',
        payment: 'Payment',
        confirm: 'Confirmation',
      },
      fullName: 'Full name',
      phone: 'Phone number',
      email: 'Email (optional)',
      region: 'Region / City',
      district: 'District',
      streetAddress: 'Street, building & apartment',
      instructions: 'Delivery instructions (optional)',
      savedAddressesLabel: 'Saved addresses',
      useSavedAddress: 'Select',
      deliveryMethods: {
        standardTitle: 'Standard courier',
        standardDesc: '1–3 business days to your door',
        expressTitle: 'Express courier',
        expressDesc: 'Same-day or next-day priority',
        pickupTitle: 'INT Pickup Point',
        pickupDesc: 'Collect from nearest hub',
      },
      freeLabel: 'Free',
      paymentLocalGroup: 'Local payment options (Uzbekistan)',
      paymentIntlGroup: 'International cards',
      paymentCodLabel: 'Cash / Terminal on delivery',
      paymentDemoHint: 'Configurable demo payment selection — no real charge is processed.',
      back: 'Back',
      next: 'Continue',
      placeOrder: 'Place demo order',
      orderSummary: 'Order summary',
      deliveryFee: 'Delivery',
      total: 'Total',
      confirmedTitle: 'Order confirmed!',
      confirmedSubtitle: 'Your demo order has been recorded in order history.',
      orderNumberLabel: 'Order number',
      viewOrders: 'View my orders',
      backHome: 'Back to home',
      validationRequired: 'This field is required',
      validationPhone: 'Enter a valid phone number (e.g. +998 90 123 45 67)',
      emptyCheckoutTitle: 'Your cart is empty',
      emptyCheckoutDesc: 'Add items to your cart before checking out.',
    },
    account: {
      title: 'Customer account',
      demoBanner: 'Demo authentication: account data is stored locally in your browser.',
      signIn: 'Sign in',
      signUp: 'Create account',
      forgotPassword: 'Forgot password',
      signOut: 'Sign out',
      emailLabel: 'Email address',
      passwordLabel: 'Password',
      fullNameLabel: 'Full name',
      phoneLabel: 'Phone number',
      noAccount: 'New to INT MARKET?',
      hasAccount: 'Already have an account?',
      forgotLink: 'Forgot password?',
      backToSignIn: 'Back to sign in',
      resetSentTitle: 'Reset instructions ready (Demo)',
      resetSentDesc: 'If this email exists in demo storage, a simulated reset notice was issued.',
      sendResetBtn: 'Send reset link',
      tabs: {
        overview: 'Overview',
        profile: 'Personal info',
        addresses: 'Saved addresses',
        orders: 'My orders',
        favorites: 'Favorites',
        recent: 'Recently viewed',
      },
      saveChanges: 'Save changes',
      addAddress: 'Add new address',
      addressLabel: 'Address label (Home, Office)',
      deleteAddress: 'Delete',
      noAddresses: 'No saved addresses yet.',
      favoritesEmpty: 'No favorite products yet.',
      recentEmpty: 'No recently viewed products.',
      demoQuickFill: 'Sign in with demo account',
      authErrorRequired: 'Please complete all required fields.',
      authErrorEmail: 'Please enter a valid email address.',
      authErrorCredentials: 'Invalid email or password.',
      welcomeBack: 'Welcome back',
    },
    orders: {
      title: 'Order history',
      emptyTitle: 'No orders yet',
      emptyDesc: 'Once you complete a demo checkout, your orders and tracking timeline will appear here.',
      orderId: 'Order',
      orderDate: 'Date',
      total: 'Total',
      itemsCount: 'items',
      viewDetails: 'View details',
      closeDetails: 'Close',
      trackingTitle: 'Order tracking',
      shippingTo: 'Shipping address',
      paymentUsed: 'Payment method',
      deliveryUsed: 'Delivery method',
      cancelOrder: 'Cancel order',
      statuses: {
        pending: 'Pending',
        confirmed: 'Confirmed',
        processing: 'Processing',
        shipped: 'Shipped',
        delivered: 'Delivered',
        cancelled: 'Cancelled',
      },
    },
    toasts: {
      addedToCart: 'Added to cart',
      removedFromCart: 'Removed from cart',
      savedForLater: 'Saved for later',
      addedToFav: 'Added to favorites',
      removedFromFav: 'Removed from favorites',
      profileUpdated: 'Profile updated',
      addressAdded: 'Address saved',
      signedIn: 'Signed in successfully',
      signedUp: 'Account created',
      signedOut: 'Signed out',
      orderCancelled: 'Order cancelled',
      themeChanged: 'Theme updated',
    },
  },
};
