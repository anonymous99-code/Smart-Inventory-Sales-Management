from django.contrib.auth import authenticate, update_session_auth_hash
from django.contrib.auth.models import User
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .permissions import IsOwner, IsOwnerOrStaff
from .serializers import (
    ChangePasswordSerializer,  
    UserCreateSerializer,
    UserSerializer,
    UserUpdateSerializer,
)


class LoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        user = authenticate(username=username, password=password)

        if user is None:
            return Response(
                {"error": "Invalid username or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        refresh = RefreshToken.for_user(user)

        response = Response(
            {
                "message": "Login successful.",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                },
            },
            status=status.HTTP_200_OK,
        )

        response.set_cookie(
            key="access_token",
            value=str(refresh.access_token),
            httponly=True,
            samesite="Lax",
            secure=False,  
            max_age=60 * 60,
        )

        response.set_cookie(
            key="refresh_token",
            value=str(refresh),
            httponly=True,
            samesite="Lax",
            secure=False,  
            max_age=60 * 60 * 24,
        )

        return response


class LogoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        response = Response({"message": "Logged out."}, status=status.HTTP_200_OK)
        response.delete_cookie("access_token")
        response.delete_cookie("refresh_token")
        return response


class MeAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        if user.is_superuser:
            role = "system"
        elif user.groups.filter(name="Owner").exists():
            role = "owner"
        else:
            role = "staff"

        return Response(
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "role": role,
            }
        )


class UserListCreateAPIView(generics.ListCreateAPIView):
    """
    Handles GET (list users) and POST (create user) requests natively.
    Only users with Owner privileges are permitted to interact with this endpoint.
    """
    permission_classes = [IsAuthenticated, IsOwner]

    def get_queryset(self):
        return User.objects.all().prefetch_related("groups").order_by("username")

    def get_serializer_class(self):
        if self.request.method == "POST":
            return UserCreateSerializer
        return UserSerializer


class UserDetailAPIView(generics.RetrieveUpdateAPIView):
    """
    Handles fetching or updating an individual staff profile.
    Prevents modifications to superusers or self-targeting configurations.
    """
    permission_classes = [IsAuthenticated, IsOwner]
    
    queryset = User.objects.all().prefetch_related("groups")
    serializer_class = UserUpdateSerializer

    def update(self, request, *args, **kwargs):
        target_user = self.get_object()

        
        if target_user.is_superuser:
            return Response(
                {"error": "System users cannot be modified from the Owner panel."},
                status=status.HTTP_403_FORBIDDEN,
            )

    
        if target_user == request.user:
            return Response(
                {"error": "You cannot modify your own account from User Management."},
                status=status.HTTP_403_FORBIDDEN,
            )

        return super().update(request, *args, **kwargs)


class ChangePasswordAPIView(APIView):
    """
    Processes credential updates safely using a stateless REST Serializer.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        user = request.user
        user.set_password(serializer.validated_data['new_password'])
        user.save()


        return Response(
            {"message": "Password changed successfully."},
            status=status.HTTP_200_OK
        )
