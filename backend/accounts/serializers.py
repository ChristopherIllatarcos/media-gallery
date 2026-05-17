from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    security_question = serializers.CharField()
    security_answer = serializers.CharField()
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'security_question', 'security_answer']
    
    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            security_question=validated_data['security_question'],
            security_answer=validated_data['security_answer']
        )
        return user

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField()
    
    def validate(self, data):
        user = authenticate(**data)
        if user and user.is_active:
            return user
        raise serializers.ValidationError("Credenciales incorrectas")

class ForgotPasswordSerializer(serializers.Serializer):
    username = serializers.CharField()
    security_answer = serializers.CharField()
    new_password = serializers.CharField()
    
    def validate(self, data):
        try:
            user = User.objects.get(username=data['username'])
            if user.security_answer != data['security_answer']:
                raise serializers.ValidationError("Respuesta de seguridad incorrecta")
            return user
        except User.DoesNotExist:
            raise serializers.ValidationError("Usuario no encontrado")