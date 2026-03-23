from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from common.choices import UserRole

from .models import User
from .serializers import RegisterSerializer, UserSerializer, UserSummarySerializer


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {
                "message": "Account created successfully, please login.",
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


class UserListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        role = request.query_params.get("role")
        users = User.objects.filter(is_active=True)

        if role in UserRole.values:
            users = users.filter(role=role)

        if request.user.role == UserRole.MAKER and role != UserRole.CHECKER:
            users = users.filter(id=request.user.id)

        users = users.order_by("full_name", "username")
        return Response(UserSummarySerializer(users, many=True).data)


class CheckerOptionsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        users = User.objects.filter(is_active=True, role=UserRole.CHECKER).order_by(
            "full_name", "username"
        )
        return Response(UserSummarySerializer(users, many=True).data)
