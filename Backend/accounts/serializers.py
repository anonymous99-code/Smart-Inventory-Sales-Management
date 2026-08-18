from django.contrib.auth.models import User, Group
from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password


class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "role",
            "is_active",
        ]
        read_only_fields = [
            "id",
            "role",
        ]

    def get_role(self, obj):
        if obj.is_superuser:
            return "system"

        if hasattr(obj, '_prefetched_objects_cache') and 'groups' in obj._prefetched_objects_cache:
            user_group_names = [group.name for group in obj.groups.all()]
            if "Owner" in user_group_names:
                return "owner"
            if "Staff" in user_group_names:
                return "staff"
        else:
            if obj.groups.filter(name="Owner").exists():
                return "owner"
            if obj.groups.filter(name="Staff").exists():
                return "staff"

        return "staff"


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )
    role = serializers.ChoiceField(
        choices=[
            ("owner", "Owner"),
            ("staff", "Staff"),
        ]
    )

    class Meta:
        model = User
        fields = [
            "username",
            "email",
            "password",
            "role",
        ]

    def create(self, validated_data):
        role = validated_data.pop("role")
        password = validated_data.pop("password")

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        group_name = "Owner" if role == "owner" else "Staff"
        
        group, _ = Group.objects.get_or_create(name=group_name)
        
        user.groups.add(group)
        return user


class UserUpdateSerializer(serializers.ModelSerializer):
    role = serializers.ChoiceField(
        choices=[
            ("owner", "Owner"),
            ("staff", "Staff"),
        ],
        write_only=True,
    )

    class Meta:
        model = User
        fields = [
            "email",
            "role",
            "is_active",
        ]

    def update(self, instance, validated_data):
        role = validated_data.pop("role", None)

        instance.email = validated_data.get(
            "email",
            instance.email
        )

        if "is_active" in validated_data:
            instance.is_active = validated_data[
                "is_active"
            ]

        instance.save()

        if role:
            group_name = (
                "Owner"
                if role == "owner"
                else "Staff"
            )

            group = Group.objects.get(
                name=group_name
            )

            instance.groups.clear()
            instance.groups.add(group)

        return instance


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True, write_only=True)
    new_password = serializers.CharField(required=True, write_only=True, validators=[validate_password])

    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Your current password parameter is incorrect.")
        return value

    def validate(self, data):
        if data['old_password'] == data['new_password']:
            raise serializers.ValidationError({"new_password": "The new password cannot match your old password."})
        return data
