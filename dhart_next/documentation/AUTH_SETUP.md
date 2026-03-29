# Sistema de Autenticación con WordPress/WooCommerce

Este documento explica cómo funciona y cómo configurar el sistema de autenticación implementado.

## Características

- ✅ Registro de usuarios
- ✅ Inicio de sesión
- ✅ Cierre de sesión
- ✅ Gestión de perfil de usuario
- ✅ Persistencia de sesión (LocalStorage)
- ✅ Integración con WooCommerce para creación de clientes
- ✅ Menú desplegable de usuario
- ✅ Rutas protegidas

## Arquitectura

El sistema utiliza:

1. **WordPress REST API** para autenticación y gestión de usuarios
2. **WooCommerce REST API** para registro de clientes
3. **Zustand** para gestión de estado
4. **Application Passwords** de WordPress para autenticación

## Configuración de WordPress

### 1. Habilitar Application Passwords

WordPress 5.6+ incluye soporte nativo para Application Passwords. Para habilitarlo:

1. Navega a tu perfil de usuario en WordPress Admin
2. Ve a la sección "Application Passwords" al final de la página
3. Crea una contraseña de aplicación con un nombre descriptivo
4. Guarda la contraseña generada (solo se muestra una vez)

**Nota:** Los usuarios deberán usar su contraseña de aplicación en lugar de su contraseña normal para iniciar sesión en la app.

### 2. Configurar CORS (si es necesario)

Si tu WordPress está en un dominio diferente, necesitas habilitar CORS. Agrega esto a tu `functions.php` o usa un plugin:

```php
add_action('rest_api_init', function() {
    remove_filter('rest_pre_serve_request', 'rest_send_cors_headers');
    add_filter('rest_pre_serve_request', function($value) {
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Headers: Authorization, Content-Type');
        return $value;
    });
}, 15);
```

### 3. Permitir registro de usuarios

Asegúrate de que el registro de usuarios esté habilitado:

1. Ve a **Ajustes → Generales** en WordPress Admin
2. Marca "Cualquiera puede registrarse"
3. Guarda los cambios

### 4. Verificar endpoints de WooCommerce

Asegúrate de que los siguientes endpoints estén disponibles:

- `GET /wp-json/wp/v2/users/me` - Obtener información del usuario actual
- `POST /wp-json/wc/v3/customers` - Crear nuevo cliente

## Uso en la Aplicación

### Componentes Disponibles

#### LoginForm

```tsx
import { LoginForm } from '@/src/modules/auth';

<LoginForm />;
```

#### RegisterForm

```tsx
import { RegisterForm } from '@/src/modules/auth';

<RegisterForm />;
```

#### UserMenu

```tsx
import UserMenu from '@/src/modules/auth/components/UserMenu';

<UserMenu />;
```

#### UserProfile

```tsx
import UserProfile from '@/src/modules/auth/components/UserProfile';

<UserProfile />;
```

### Hooks

#### useAuth

```tsx
import { useAuth } from '@/src/modules/auth/hooks/useAuth';

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();

  // Tu código aquí
}
```

#### useRequireAuth

```tsx
import { useRequireAuth } from '@/src/modules/auth/hooks/useAuth';

function ProtectedPage() {
  const { isAuthenticated, isLoading } = useRequireAuth('/auth/login');

  if (isLoading) return <div>Cargando...</div>;

  return <div>Contenido protegido</div>;
}
```

#### useRedirectIfAuthenticated

```tsx
import { useRedirectIfAuthenticated } from '@/src/modules/auth/hooks/useAuth';

function LoginPage() {
  useRedirectIfAuthenticated('/shop');

  return <LoginForm />;
}
```

### Store (Zustand)

```tsx
import { useAuthStore } from '@/src/modules/auth/store/authStore';

function MyComponent() {
  const user = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);
  const logout = useAuthStore((state) => state.logout);

  // Tu código aquí
}
```

## Rutas Disponibles

- `/auth/login` - Página de inicio de sesión
- `/auth/register` - Página de registro
- `/profile` - Página de perfil de usuario (protegida)

## Flujo de Autenticación

### Registro

1. Usuario completa el formulario de registro
2. Se llama a `POST /wp-json/wc/v3/customers` para crear el cliente en WooCommerce
3. Si tiene éxito, se inicia sesión automáticamente
4. El token y datos del usuario se guardan en el store de Zustand
5. La sesión persiste en LocalStorage

### Login

1. Usuario ingresa username/email y contraseña
2. Se hace una petición a `GET /wp-json/wp/v2/users/me` con autenticación Basic
3. Si es exitoso, se guardan los datos del usuario y el token
4. El usuario es redirigido a la tienda

### Logout

1. Se limpia el store de autenticación
2. Se elimina la información del LocalStorage
3. Usuario es redirigido a la página principal

## Seguridad

- Las contraseñas se envían usando HTTPS (asegúrate de que tu WordPress use SSL)
- Se usa autenticación Basic con Application Passwords
- Los tokens se almacenan en LocalStorage (considera usar cookies HttpOnly para mayor seguridad en producción)
- Las rutas protegidas redirigen automáticamente a login si no hay sesión

## Mejoras Futuras

### JWT Authentication (Recomendado para Producción)

Para mayor seguridad, considera implementar JWT:

1. Instala el plugin [JWT Authentication for WP REST API](https://wordpress.org/plugins/jwt-authentication-for-wp-rest-api/)
2. Configura el plugin según su documentación
3. Actualiza el servicio de autenticación para usar JWT en lugar de Basic Auth

### Cookies HttpOnly

Para mejorar la seguridad, considera:

1. Crear endpoints de API en Next.js (`/api/auth/*`)
2. Manejar la autenticación del lado del servidor
3. Almacenar tokens en cookies HttpOnly
4. Usar middleware de Next.js para proteger rutas

## Troubleshooting

### Error: "Failed to authenticate"

- Verifica que las credenciales sean correctas
- Asegúrate de usar Application Passwords si están habilitadas
- Verifica que el usuario exista en WordPress

### Error: "CORS policy"

- Configura CORS en WordPress como se indica arriba
- Verifica que tu dominio esté en la lista de dominios permitidos

### Error: "Registration failed"

- Verifica que el registro esté habilitado en WordPress
- Asegúrate de que WooCommerce esté instalado y activo
- Verifica las claves de API de WooCommerce en `.env`

## Variables de Entorno

Asegúrate de tener estas variables en tu archivo `.env`:

```env
NEXT_PUBLIC_WORDPRESS_URL=https://tu-sitio-wordpress.com
NEXT_PUBLIC_WOOCOMMERCE_URL=https://tu-sitio-wordpress.com
WOOCOMMERCE_CONSUMER_KEY=tu_consumer_key
WOOCOMMERCE_CONSUMER_SECRET=tu_consumer_secret
```

## Soporte

Si encuentras problemas, verifica:

1. Logs de WordPress (`wp-content/debug.log` si WP_DEBUG está habilitado)
2. Consola del navegador para errores de JavaScript
3. Network tab en DevTools para ver las peticiones HTTP
4. Estado del store de Zustand con las DevTools de Zustand
