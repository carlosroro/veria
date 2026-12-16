# Véria

Tienda online de supermercado desarrollada como Proyecto Integrado del ciclo de Desarrollo de Aplicaciones Web (IES Gran Capitán, Córdoba, curso 2026/2027).

El cliente puede consultar el catálogo, llenar la cesta, pagar (pago simulado), recibir la confirmación del pedido por correo y seguir sus pedidos. Si olvida su contraseña, puede recuperarla con un enlace que le llega por correo. El administrador gestiona los productos y las categorías desde su propio panel.

## Tecnologías

| Parte | Tecnología |
|---|---|
| Frontend | React 19, React Router, Vite 8 |
| Backend | PHP con Laravel 13 (API REST) |
| Autenticación | Laravel Sanctum (sesión con cookie) |
| Base de datos | MariaDB 11 en Docker, con Adminer |
| Correo en desarrollo | Mailpit, en Docker |
| Pruebas | PHPUnit |

## Estructura del repositorio

```
veria/
├── backend/             API en Laravel
├── frontend/            Tienda y panel de administración en React
└── docker-compose.yml   Base de datos (MariaDB), Adminer y Mailpit
```

## Instalación

Estos pasos instalan Véria desde cero en un equipo para desarrollarla o probarla.

### Requisitos previos

- Git, Docker Desktop (en marcha), PHP 8.3 o superior, Composer 2 y Node.js 20.19 o superior.
- Tener libres los puertos 3306 (base de datos), 8080 (Adminer), 8025 y 1025 (Mailpit), 8000 (API) y 5173 (tienda).

### Pasos

1. **Descargar el proyecto.**

   ```bash
   git clone https://github.com/carlosroro/veria.git
   cd veria
   ```

2. **Arrancar la base de datos y el correo de pruebas.** Desde la carpeta del proyecto:

   ```bash
   docker compose up -d
   ```

   Se crean los contenedores `veria-db` (MariaDB), `veria-adminer` y `veria-mailpit` (correo de pruebas), y la base de datos `veria` con su usuario.

3. **Instalar el backend.**

   ```bash
   cd backend
   composer install
   ```

4. **Crear la configuración.** Copiar la plantilla:

   ```bash
   cp .env.example .env
   ```

   En la terminal de Windows (CMD): `copy .env.example .env`.

   Abrir el archivo `.env` y sustituir las líneas que empiezan por `DB_` por las siguientes:

   ```env
   DB_CONNECTION=mariadb
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=veria
   DB_USERNAME=veria
   DB_PASSWORD=veria
   ```

5. **Generar la clave de la aplicación.**

   ```bash
   php artisan key:generate
   ```

6. **Crear las tablas y cargar los datos de prueba.**

   ```bash
   php artisan migrate:fresh --seed
   ```

   Este mismo comando sirve para volver a dejar la base de datos como al principio en cualquier momento.

7. **Enlazar la carpeta de las imágenes.** Sin este paso, las fotos de los productos no se ven.

   ```bash
   php artisan storage:link
   ```

8. **Arrancar la API.** Queda funcionando en http://127.0.0.1:8000. Hay que dejar esta terminal abierta.

   ```bash
   php artisan serve
   ```

9. **Instalar y arrancar el frontend.** En otra terminal, desde la carpeta del proyecto:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

10. **Abrir la tienda** en el navegador: http://localhost:5173

## Usuarios de prueba

| Perfil | Correo electrónico | Contraseña |
|---|---|---|
| Administrador | admin@veria.test | password |
| Cliente | lucia@veria.test | password |
| Cliente | pablo@veria.test | password |

### Pago simulado

| Tarjeta | Resultado |
|---|---|
| 4242 4242 4242 4242 | Se acepta |
| 4200 0000 0000 0000 | Se rechaza |

Con cualquier fecha de caducidad futura y cualquier código de seguridad de 3 cifras.

## Comprobaciones

### Base de datos

Los datos se pueden consultar con Adminer en http://localhost:8080:

| Campo | Valor |
|---|---|
| Sistema | MySQL |
| Servidor | db |
| Usuario | veria |
| Contraseña | veria |
| Base de datos | veria |

### Correos

Los correos que envía la tienda (confirmación del pedido y recuperación de la contraseña) no salen a internet: los recoge Mailpit y se pueden ver en http://localhost:8025. La configuración ya viene en el `.env.example`.

### Pruebas automáticas

Desde la carpeta `backend`:

```bash
php artisan test
```

Deben pasar todas.

## Problemas frecuentes

| Problema | Solución |
|---|---|
| Docker no arranca el contenedor de la base de datos porque el puerto 3306 está ocupado | Hay otro MySQL o MariaDB instalado en el equipo. Se puede detener, o bien usar otro puerto: crear un archivo `docker-compose.override.yml` que publique la base de datos en el 3307 y poner `DB_PORT=3307` en el `.env`. |
| Las fotos de los productos no se ven | Falta el paso 7: ejecutar `php artisan storage:link`. |
| No se puede iniciar sesión o aparece el error 419 | Abrir la tienda en http://localhost:5173 y no en el puerto 8000 de la API, para que la cookie de sesión se comparta. |
| La tienda muestra «No se han podido cargar los productos» | La API no está en marcha (paso 8) o la base de datos está parada (paso 2). |
| No aparecen los correos en http://localhost:8025 | El contenedor `veria-mailpit` no está en marcha (paso 2), o el `.env` no tiene las líneas `MAIL_` de la plantilla `.env.example`. Después de cambiar el `.env`, ejecutar `php artisan config:clear`. |
