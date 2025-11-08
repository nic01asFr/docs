"""API endpoints for managing user API tokens."""

from rest_framework import status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone


class APITokenViewSet(viewsets.ViewSet):
    """
    ViewSet for managing user API tokens.
    
    Allows users to:
    - List their API tokens
    - Create new API tokens
    - Delete API tokens
    """
    permission_classes = [IsAuthenticated]

    def list(self, request):
        """List all API tokens for the current user."""
        tokens = Token.objects.filter(user=request.user).select_related('user')
        
        tokens_data = [
            {
                'key': token.key,
                'created': token.created,
            }
            for token in tokens
        ]
        
        return Response(tokens_data)

    def create(self, request):
        """Create a new API token for the current user."""
        # Delete existing token if any (only one token per user in default DRF)
        Token.objects.filter(user=request.user).delete()
        
        # Create new token
        token = Token.objects.create(user=request.user)
        
        return Response(
            {
                'key': token.key,
                'created': token.created,
            },
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['delete'])
    def revoke(self, request):
        """Revoke (delete) the user's API token."""
        deleted_count, _ = Token.objects.filter(user=request.user).delete()
        
        if deleted_count > 0:
            return Response(
                {'message': 'API token revoked successfully'},
                status=status.HTTP_204_NO_CONTENT
            )
        
        return Response(
            {'message': 'No API token found'},
            status=status.HTTP_404_NOT_FOUND
        )
