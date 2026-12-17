from rest_framework import permissions


def HasPerm(perm):
    """Factory for a DRF permission class gated on a single Django
    permission codename, e.g. HasPerm('users.review_seller_applications').
    DRF instantiates permission_classes itself, so this returns a class,
    not an instance."""

    class _HasPerm(permissions.BasePermission):
        def has_permission(self, request, view):
            return bool(
                request.user
                and request.user.is_authenticated
                and request.user.has_perm(perm)
            )

    _HasPerm.__name__ = f'HasPerm[{perm}]'
    return _HasPerm
