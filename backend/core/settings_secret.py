# Archivo de configuración secreta - NO SUBIR A GIT
import secrets

# Generar una clave secreta nueva y segura
SECRET_KEY = secrets.token_urlsafe(50)

# Configuración de producción (cuando esté lista)
# DEBUG = False
# ALLOWED_HOSTS = ['tudominio.com', 'www.tudominio.com']

# Base de datos en producción (ejemplo PostgreSQL)
# DATABASES = {
#     'default': {
#         'ENGINE': 'django.db.backends.postgresql',
#         'NAME': 'nombre_db',
#         'USER': 'usuario',
#         'PASSWORD': 'contraseña',
#         'HOST': 'localhost',
#         'PORT': '5432',
#     }
# }