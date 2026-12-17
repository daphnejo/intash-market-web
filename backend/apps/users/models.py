from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
from django.contrib.auth.models import PermissionsMixin
from django.core.validators import RegexValidator
from django.db import models
from django.utils import timezone
from django.utils.translation import gettext_lazy as _

phone_validator = RegexValidator(
    regex=r'^\+?[1-9]\d{7,14}$',
    message=_('Enter a valid phone number, e.g. +998901234567.'),
)


class UserManager(BaseUserManager):
    """
    Custom manager: users authenticate with phone (USERNAME_FIELD),
    email is a required, unique secondary identifier.
    """

    use_in_migrations = True

    def _create_user(self, phone, email, password, **extra_fields):
        if not phone:
            raise ValueError(_('Users must have a phone number.'))
        if not email:
            raise ValueError(_('Users must have an email address.'))
        email = self.normalize_email(email)
        user = self.model(phone=phone, email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, phone, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', False)
        extra_fields.setdefault('is_superuser', False)
        return self._create_user(phone, email, password, **extra_fields)

    def create_superuser(self, phone, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError(_('Superuser must have is_staff=True.'))
        if extra_fields.get('is_superuser') is not True:
            raise ValueError(_('Superuser must have is_superuser=True.'))

        return self._create_user(phone, email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """
    Custom auth user. Logs in with `phone`; `email` is required and unique
    as well, so either can be used to look a user up from support tooling.
    RBAC roles are assigned via Django Groups (seeded by a management
    command in a later step), not hardcoded role fields here.
    """

    phone = models.CharField(
        _('phone number'),
        max_length=20,
        unique=True,
        validators=[phone_validator],
    )
    email = models.EmailField(_('email address'), unique=True)
    full_name = models.CharField(_('full name'), max_length=150, blank=True)

    is_active = models.BooleanField(_('active'), default=True)
    is_staff = models.BooleanField(_('staff status'), default=False)

    date_joined = models.DateTimeField(_('date joined'), default=timezone.now)
    phone_verified_at = models.DateTimeField(null=True, blank=True)
    email_verified_at = models.DateTimeField(null=True, blank=True)

    objects = UserManager()

    USERNAME_FIELD = 'phone'
    REQUIRED_FIELDS = ['email']

    class Meta:
        verbose_name = _('user')
        verbose_name_plural = _('users')
        ordering = ['-date_joined']
        permissions = [
            # Business-capability permissions that don't map to a
            # specific model yet (their apps land in later steps).
            # RBAC groups reference these by "users.<codename>" in
            # apps/users/management/commands/seed_roles.py.
            ('access_seller_dashboard', 'Can access the seller dashboard'),
            ('review_seller_applications', 'Can approve or reject seller applications'),
            ('moderate_listings', 'Can moderate seller listings'),
            ('manage_commissions', 'Can manage commission rules'),
            ('view_audit_log', 'Can view the audit log'),
        ]

    def __str__(self):
        return self.full_name or self.phone

    def get_full_name(self):
        return self.full_name or self.phone

    def get_short_name(self):
        return self.full_name.split(' ')[0] if self.full_name else self.phone
