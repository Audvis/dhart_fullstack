# Configuracion de Autenticacion con WordPress/WooCommerce

> **Nota historica:** Este documento describe el sistema de autenticacion original basado en Basic Auth con WordPress Application Passwords. El sistema actual usa JWT con el backend Flask y cookies HttpOnly. Ver [[Auth]] para la implementacion actual.

---

## Caracteristicas (implementacion original)

- Registro de usuarios
- Inicio de sesion
- Cierre de sesion
- Gestion de perfil de usuario
- Persistencia de sesion (LocalStorage)
- Integracion con WooCommerce para creacion de clientes
- Menu desplegable de usuario
- Rutas protegidas

## Arquitectura Original

1. **WordPress REST API** para autenticacion y gestion de usuarios
2. **WooCommerce REST API** para registro de clientes
3. **Zustand** para gestion de estado
4. **Application Passwords** de WordPress para autenticacion

## Configuracion de WordPress

### 1. Habilitar Application Passwords

WordPress 5.6+ incluye soporte nativo para Application Passwords:

1. Navega a tu perfil de usuario en WordPress Admin
2. Ve a la seccion "Application Passwords" al final de la pagina
3. Crea una contrasena de aplicacion con un nombre descriptivo
4. Guarda la contrasena generada (solo se muestra una vez)

**Nota:** Los usuarios deben usar su contrasena de aplicacion en lugar de su contrasena normal para iniciar sesion en la app.

### 2. Configurar CORS

Si tu WordPress esta en un dominio diferente, necesitas habilitar CORS. Agrega esto a tu `functions.php` o usa un plugin:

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

1. Ve a **Ajustes → Generales** en WordPress Admin
2. Marca "Cualquiera puede registrarse"
3. Guarda los cambios

### 4. Endpoints de WooCommerce requeridos

- `GET /wp-json/wp/v2/users/me` - Obtener informacion del usuario actual
- `POST /wp-json/wc/v3/customers` - Crear nuevo cliente

## Flujo de Autenticacion Original

### Registro

1. Usuario completa el formulario de registro
2. Se llama a `POST /wp-json/wc/v3/customers` para crear el cliente en WooCommerce
3. Si tiene exito, se inicia sesion automaticamente
4. El token y datos del usuario se guardan en el store de Zustand
5. La sesion persiste en LocalStorage

### Login

1. Usuario ingresa username/email y contrasena
2. Se hace una peticion a `GET /wp-json/wp/v2/users/me` con autenticacion Basic
3. Si es exitoso, se guardan los datos del usuario y el token
4. El usuario es redirigido a la tienda

### Logout

1. Se limpia el store de autenticacion
2. Se elimina la informacion del LocalStorage
3. Usuario es redirigido a la pagina principal

## Variables de Entorno

```env
NEXT_PUBLIC_WORDPRESS_URL=https://tu-sitio-wordpress.com
NEXT_PUBLIC_WOOCOMMERCE_URL=https://tu-sitio-wordpress.com
WOOCOMMERCE_CONSUMER_KEY=tu_consumer_key
WOOCOMMERCE_CONSUMER_SECRET=tu_consumer_secret
```

## Troubleshooting

### Error: "Failed to authenticate"

- Verifica que las credenciales sean correctas
- Asegurate de usar Application Passwords si estan habilitadas
- Verifica que el usuario exista en WordPress

### Error: "CORS policy"

- Configura CORS en WordPress como se indica arriba
- Verifica que tu dominio este en la lista de dominios permitidos

### Error: "Registration failed"

- Verifica que el registro este habilitado en WordPress
- Asegurate de que WooCommerce este instalado y activo
- Verifica las claves de API de WooCommerce en `.env`
