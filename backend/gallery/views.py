from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
from .models import Category, MediaItem
from .serializers import CategorySerializer, MediaItemSerializer
import os
from django.core.paginator import Paginator, EmptyPage, PageNotAnInteger


@api_view(['GET'])
def get_categories(request):
    categories = Category.objects.all()
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data)

@api_view(['POST'])
def create_category(request):
    print("=" * 50)
    print("🔧 Creando categoría...")
    print(f"Usuario autenticado: {request.user}")
    print(f"Datos recibidos: {request.data}")
    print("=" * 50)
    
    if not request.user.is_authenticated:
        return Response({'error': 'No autenticado'}, status=status.HTTP_401_UNAUTHORIZED)
    
    # Crear manualmente la categoría
    category = Category.objects.create(
        name=request.data.get('name'),
        type=request.data.get('type', 'image'),
        created_by=request.user
    )
    
    serializer = CategorySerializer(category)
    print(f"✅ Categoría creada: {category.name}")
    return Response(serializer.data, status=status.HTTP_201_CREATED)

@api_view(['DELETE'])
def delete_category(request, pk):
    if not request.user.is_authenticated:
        return Response({'error': 'No autenticado'}, status=status.HTTP_401_UNAUTHORIZED)
    
    try:
        category = Category.objects.get(pk=pk)
        category.delete()
        return Response({'message': 'Categoría eliminada'})
    except Category.DoesNotExist:
        return Response({'error': 'No encontrada'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def get_media_items(request):
    media_type = request.GET.get('type', None)
    category_id = request.GET.get('category', None)
    color = request.GET.get('color', None)
    search = request.GET.get('search', None)  # Nuevo parámetro de búsqueda
    page = request.GET.get('page', 1)
    page_size = request.GET.get('page_size', 12)
    
    items = MediaItem.objects.all().order_by('-uploaded_at')
    
    # Filtros
    if media_type:
        items = items.filter(type=media_type)
    if category_id and category_id != 'null':
        items = items.filter(category_id=category_id)
    if color:
        items = items.filter(color_tag=color)
    if search:  # Búsqueda por título (insensible a mayúsculas)
        items = items.filter(title__icontains=search)
    
    # Paginación
    paginator = Paginator(items, page_size)
    total_items = paginator.count
    total_pages = paginator.num_pages
    
    try:
        current_page = paginator.page(page)
    except PageNotAnInteger:
        current_page = paginator.page(1)
    except EmptyPage:
        current_page = paginator.page(paginator.num_pages)
    
    serializer = MediaItemSerializer(current_page, many=True)
    
    return Response({
        'items': serializer.data,
        'pagination': {
            'current_page': int(page),
            'total_pages': total_pages,
            'total_items': total_items,
            'page_size': page_size,
            'has_next': current_page.has_next(),
            'has_previous': current_page.has_previous(),
        }
    })
    
    
@api_view(['POST'])
def upload_media(request):
    if not request.user.is_authenticated:
        return Response({'error': 'No autenticado'}, status=status.HTTP_401_UNAUTHORIZED)
    
    file = request.FILES.get('file')
    title = request.data.get('title')
    media_type = request.data.get('type')
    category_id = request.data.get('category')
    color_tag = request.data.get('color_tag')
    
    if not file or not title:
        return Response({'error': 'Faltan datos'}, status=status.HTTP_400_BAD_REQUEST)
    
    if not media_type:
        ext = os.path.splitext(file.name)[1].lower()
        media_type = 'image' if ext in ['.jpg', '.jpeg', '.png', '.gif', '.webp'] else 'video'
    
    media_item = MediaItem.objects.create(
        title=title,
        file=file,
        type=media_type,
        category_id=category_id if category_id and category_id != 'null' else None,
        color_tag=color_tag if color_tag and color_tag != 'null' else None,
        uploaded_by=request.user
    )
    
    serializer = MediaItemSerializer(media_item)
    return Response(serializer.data, status=status.HTTP_201_CREATED)

@api_view(['DELETE'])
def delete_media(request, pk):
    if not request.user.is_authenticated:
        return Response({'error': 'No autenticado'}, status=status.HTTP_401_UNAUTHORIZED)
    
    try:
        item = MediaItem.objects.get(pk=pk)
        if item.file and os.path.isfile(item.file.path):
            os.remove(item.file.path)
        item.delete()
        return Response({'message': 'Eliminado correctamente'})
    except MediaItem.DoesNotExist:
        return Response({'error': 'No encontrado'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['POST'])
def like_media(request, pk):
    try:
        item = MediaItem.objects.get(pk=pk)
        item.likes += 1
        item.save()
        return Response({'likes': item.likes})
    except MediaItem.DoesNotExist:
        return Response({'error': 'No encontrado'}, status=status.HTTP_404_NOT_FOUND)