from .base import *  # noqa: F401,F403

DEBUG = True
ALLOWED_HOSTS = ['*']

# Easier local auth browsing in DRF while building
REST_FRAMEWORK['DEFAULT_RENDERER_CLASSES'] = (
    'rest_framework.renderers.JSONRenderer',
    'rest_framework.renderers.BrowsableAPIRenderer',
)

SPECTACULAR_SETTINGS['SERVE_INCLUDE_SCHEMA'] = True

MAILERS = {
    'default': {'BACKEND': 'django.core.mail.backends.console.EmailBackend'},
}
