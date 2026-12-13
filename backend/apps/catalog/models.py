from django.db import models
from django.utils.translation import gettext_lazy as _


class CategoryIconKey(models.TextChoices):
    """Mirrors the frontend's CategoryIconKey union (src/types/index.ts) —
    a naming reference only, picked from Lucide icon names the UI knows."""

    CPU = 'cpu', 'cpu'
    SMARTPHONE = 'smartphone', 'smartphone'
    LAPTOP = 'laptop', 'laptop'
    HOME_APPLIANCE = 'home-appliance', 'home-appliance'
    SHIRT = 'shirt', 'shirt'
    FOOTPRINTS = 'footprints', 'footprints'
    SPARKLES = 'sparkles', 'sparkles'
    LAMP = 'lamp', 'lamp'
    DUMBBELL = 'dumbbell', 'dumbbell'
    WATCH = 'watch', 'watch'


class Category(models.Model):
    slug = models.SlugField(max_length=120, unique=True)
    name_uz = models.CharField(max_length=120)
    name_ru = models.CharField(max_length=120)
    name_en = models.CharField(max_length=120)
    description_uz = models.TextField(blank=True)
    description_ru = models.TextField(blank=True)
    description_en = models.TextField(blank=True)
    icon_key = models.CharField(max_length=30, choices=CategoryIconKey.choices)
    accent_tone = models.CharField(
        max_length=30, help_text=_('UI accent token/hex, e.g. "#6366F1".')
    )
    sort_order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['sort_order', 'name_en']
        verbose_name_plural = 'categories'

    def __str__(self):
        return self.name_en


class Brand(models.Model):
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True)
    logo = models.ImageField(upload_to='brands/', blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class ProductVisualType(models.TextChoices):
    """Mirrors the frontend's ProductVisualType union — selects which
    generated illustration/icon to show when a product has no real photo."""

    SMARTPHONE = 'smartphone', 'smartphone'
    LAPTOP = 'laptop', 'laptop'
    HEADPHONES = 'headphones', 'headphones'
    SMARTWATCH = 'smartwatch', 'smartwatch'
    SPEAKER = 'speaker', 'speaker'
    ESPRESSO = 'espresso', 'espresso'
    VACUUM = 'vacuum', 'vacuum'
    SNEAKER = 'sneaker', 'sneaker'
    JACKET = 'jacket', 'jacket'
    SERUM = 'serum', 'serum'
    LAMP = 'lamp', 'lamp'
    CHAIR = 'chair', 'chair'
    BOTTLE = 'bottle', 'bottle'
    KEYBOARD = 'keyboard', 'keyboard'
    BACKPACK = 'backpack', 'backpack'
    CAMERA = 'camera', 'camera'
    TABLET = 'tablet', 'tablet'
    MONITOR = 'monitor', 'monitor'
    FRAGRANCE = 'fragrance', 'fragrance'
    DUMBBELL = 'dumbbell', 'dumbbell'


class Product(models.Model):
    """Canonical catalog entry: what the item IS. Price, stock and the
    moderation workflow are per-seller and live in apps.listings
    (SellerListing), not here — the same Product can be listed by more
    than one seller."""

    sku = models.CharField(
        max_length=64, unique=True, help_text=_('Canonical catalog SKU.')
    )
    slug = models.SlugField(max_length=220, unique=True)
    category = models.ForeignKey(
        Category, on_delete=models.PROTECT, related_name='products'
    )
    brand = models.ForeignKey(
        Brand, on_delete=models.SET_NULL, null=True, blank=True, related_name='products'
    )
    name_uz = models.CharField(max_length=200)
    name_ru = models.CharField(max_length=200)
    name_en = models.CharField(max_length=200)
    short_description_uz = models.CharField(max_length=300, blank=True)
    short_description_ru = models.CharField(max_length=300, blank=True)
    short_description_en = models.CharField(max_length=300, blank=True)
    description_uz = models.TextField(blank=True)
    description_ru = models.TextField(blank=True)
    description_en = models.TextField(blank=True)
    visual_type = models.CharField(max_length=20, choices=ProductVisualType.choices)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.sku} — {self.name_en}'


class ProductSpecification(models.Model):
    """Free-form label/value spec row shown on the product detail page
    (mirrors the frontend's ProductSpec: {label, value})."""

    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name='specifications'
    )
    label_uz = models.CharField(max_length=120)
    label_ru = models.CharField(max_length=120)
    label_en = models.CharField(max_length=120)
    value_uz = models.CharField(max_length=300)
    value_ru = models.CharField(max_length=300)
    value_en = models.CharField(max_length=300)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ['sort_order', 'id']

    def __str__(self):
        return f'{self.label_en}: {self.value_en}'


class ProductVariant(models.Model):
    """A purchasable variant of a Product (e.g. a color). Price delta is
    relative to the seller listing's base price (set in apps.listings);
    in-stock state lives in apps.inventory, keyed off this variant."""

    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name='variants'
    )
    name_uz = models.CharField(max_length=120)
    name_ru = models.CharField(max_length=120)
    name_en = models.CharField(max_length=120)
    sku_suffix = models.CharField(max_length=32, blank=True)
    color_hex = models.CharField(max_length=7, blank=True)
    price_delta_usd = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    sort_order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['sort_order', 'id']
        constraints = [
            models.UniqueConstraint(
                fields=['product', 'sku_suffix'], name='unique_variant_sku_suffix_per_product'
            ),
        ]

    def __str__(self):
        return f'{self.product.sku} / {self.name_en}'


class ProductImage(models.Model):
    """A photo for a Product, optionally scoped to one ProductVariant
    (e.g. a color-specific shot). At most one primary image per product,
    enforced at the database level."""

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    variant = models.ForeignKey(
        ProductVariant, on_delete=models.SET_NULL, null=True, blank=True, related_name='images'
    )
    image = models.ImageField(upload_to='products/')
    alt_text = models.CharField(max_length=200, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)
    is_primary = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['sort_order', 'id']
        constraints = [
            models.UniqueConstraint(
                fields=['product'],
                condition=models.Q(is_primary=True),
                name='unique_primary_image_per_product',
            ),
        ]

    def __str__(self):
        return f'{self.product.sku} image #{self.pk or "?"}'
