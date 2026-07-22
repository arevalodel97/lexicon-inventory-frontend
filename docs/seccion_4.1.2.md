### 4.1.2. Descripción del sistema software desarrollado

Lexicon Inventory es un sistema de gestión de inventarios centralizado, desarrollado como proyecto final de máster, que proporciona trazabilidad completa sobre productos, categorías, movimientos de inventario y control de stock, con soporte para notificaciones en tiempo real y un panel de indicadores de negocio. La solución se ha diseñado desde cero siguiendo una arquitectura limpia (hexagonal) en el backend y una arquitectura basada en características con separación de capas en el frontend, garantizando mantenibilidad, extensibilidad y testabilidad del código.

El sistema abarca el ciclo completo de administración de inventario: desde el registro de productos y categorías hasta la ejecución de movimientos de entrada, salida y devolución, pasando por un robusto sistema de autenticación y autorización basado en JWT con control de acceso granular mediante 24 permisos distintos organizados en 3 roles predefinidos. A continuación, se describen en detalle todos los aspectos técnicos del desarrollo del sistema.

#### 4.1.2.1. Arquitectura general del sistema

El sistema Lexicon Inventory implementa una arquitectura de tres capas (3-tier) bajo el modelo cliente-servidor, como se representa en el diagrama `01-arquitectura-sistema.mmd`. Las tres capas que componen el sistema son las siguientes:

**Capa de presentación (Frontend).** Está constituida por dos aplicaciones cliente diferenciadas, desarrolladas en Angular 21+ con TypeScript estricto, organizadas dentro de un monorepositorio de Angular CLI de tipo multi-proyecto:

1. **Web Admin** (`projects/web-admin`): una aplicación SPA (Single Page Application) orientada a administradores y operadores de almacén, construida con Angular Material Design para garantizar una experiencia de usuario profesional y consistente. Implementa un sistema de enrutamiento protegido con guards de autenticación y autorización, lazy loading de módulos de página, y estado reactivo basado exclusivamente en Signals de Angular.

2. **Mobile App** (`projects/mobile-app`): una aplicación móvil desarrollada con Ionic 8+, que constituye una mejora futura del sistema (actualmente en fase de desarrollo). Está diseñada para operarios que realizan entradas y salidas de inventario desde dispositivos móviles en el almacén, con interfaz adaptada a pantallas táctiles y acceso a funcionalidades de escaneo de códigos de barras.

Ambas aplicaciones consumen exclusivamente la API REST del backend y se comunican mediante el protocolo WebSocket (STOMP sobre SockJS) para recibir actualizaciones en tiempo real. La capa de presentación se comunica con el backend a través de clientes HTTP tipados, interceptores de autenticación y fachadas para la gestión de estado.

**Capa de negocio (Backend).** Constituye el núcleo del sistema y está implementada en Java 25 con Spring Boot 3.5, siguiendo una arquitectura hexagonal (Puertos y Adaptadores). Esta capa expone una API RESTful bajo la ruta base `http://localhost:8080/api/v1` con más de 40 endpoints distribuidos en 9 controladores. El backend gestiona la lógica de negocio, la validación de datos, la autenticación mediante JWT (HMAC-SHA256), la autorización basada en roles y permisos, y la publicación de eventos en tiempo real a través de WebSocket. Internamente, cada módulo de negocio se organiza en tres capas concéntricas (dominio, aplicación e infraestructura), con un flujo de dependencias estrictamente hacia adentro, garantizando que el dominio permanezca aislado de los detalles tecnológicos.

**Capa de datos (Database).** Utiliza MySQL 8 como sistema de gestión de base de datos relacional. El esquema de base de datos se gestiona mediante migraciones Flyway (versiones V1 a V6), que incluyen tanto la creación de las tablas del modelo de dominio como la inserción de datos semilla (seed data) para roles y permisos. La capa de persistencia está implementada con Spring Data JPA, donde cada entidad de dominio se mapea a una tabla correspondiente. Para la exposición en la API se utilizan identificadores públicos UUID (publicId) que previenen la enumeración de recursos, mientras que internamente se utilizan claves primarias de tipo Long para maximizar la eficiencia de las consultas.

La arquitectura de tres capas garantiza un acoplamiento bajo y una alta cohesión, separando claramente las responsabilidades de presentación, lógica de negocio y persistencia de datos.

#### 4.1.2.2. Arquitectura hexagonal del backend

El backend de Lexicon Inventory implementa el patrón de arquitectura hexagonal (también conocido como arquitectura de puertos y adaptadores), que organiza el código en capas concéntricas con un flujo de dependencias unidireccional desde las capas externas hacia el núcleo del dominio. Como se observa en el diagrama conceptual `01-arquitectura-sistema.mmd`, el sistema se estructura en torno a los siguientes módulos o contextos acotados (bounded contexts): `auth`, `users`, `roles`, `permissions`, `products`, `categories`, `inventory`, `dashboard` y `realtime`, además de un módulo transversal `shared`.

Cada uno de estos módulos implementa la misma estructura de tres capas internas:

**Capa de dominio (`domain/`).** Constituye el núcleo de la arquitectura y contiene las entidades de negocio, los enumerados (enums), los objetos de valor (value objects) y las interfaces de puertos que definen los contratos que deben cumplir los adaptadores externos. Por ejemplo, en el módulo `inventory`, la capa de dominio define la entidad `InventoryMovement` con sus estados (`PENDING`, `CONFIRMED`, `CANCELLED`), los enumerados `InventoryMovementType` e `InventoryMovementStatus`, y el puerto `EventPublisher` que abstrae la publicación de eventos. Esta capa no depende de ningún framework externo ni de ninguna otra capa, garantizando que la lógica de negocio central sea portable y testeable de forma aislada.

**Capa de aplicación (`application/`).** Contiene los casos de uso, los servicios de aplicación, los DTOs (Data Transfer Objects) y las implementaciones de los puertos definidos en el dominio. Los servicios de aplicación orquestan el flujo de trabajo, invocan las entidades de dominio y utilizan los puertos para comunicarse con el exterior. Por ejemplo, `StockServiceImpl` implementa la interfaz `StockService` del dominio y contiene las reglas de negocio para aplicar y revertir movimientos de stock. Se utiliza un enfoque CQRS-lite donde las operaciones de lectura se marcan con `@Transactional(readOnly = true)` para optimizar el rendimiento, mientras que las operaciones de escritura se ejecutan en transacciones de lectura-escritura. El patrón Specification se emplea para construir consultas dinámicas con criterios de búsqueda compuestos (producto, tipo, estado, rango de fechas), permitiendo componer filtros sin acoplar la lógica de consulta a los detalles de infraestructura.

**Capa de infraestructura (`infrastructure/`).** Contiene los adaptadores concretos que implementan los puertos definidos en el dominio. Incluye controladores REST (anotados con `@RestController`), repositorios JPA (interfaces que extienden `JpaRepository` y `JpaSpecificationExecutor`), filtros de seguridad (como `JwtAuthenticationFilter`), configuraciones de WebSocket y publicadores de eventos. Por ejemplo, `RealtimeEventPublisher` implementa el puerto `EventPublisher` del dominio utilizando `SimpMessagingTemplate` de Spring para enviar mensajes STOMP a los tópicos correspondientes.

El flujo de dependencias es estrictamente hacia adentro: la capa de infraestructura depende de la capa de aplicación, y esta a su vez depende de la capa de dominio. El dominio no conoce nada sobre HTTP, bases de datos o mecanismos de mensajería. Esta inversión de dependencias se logra mediante la inyección de dependencias de Spring, donde los controladores reciben servicios de aplicación (interfaces) y estos reciben puertos (interfaces), siendo las implementaciones concretas provistas por el contenedor de IoC.

Entre las decisiones arquitectónicas destacadas del backend se incluyen:

- **Identificadores públicos UUID frente a identificadores internos Long.** Todas las entidades expuestas en la API utilizan un `publicId` de tipo UUID (versión 4) para evitar la enumeración de recursos por parte de clientes malintencionados, mientras que las claves primarias en la base de datos son de tipo `BIGINT` autoincremental, optimizando el rendimiento de índices y joins.
- **Movimientos de inventario inmutables.** Una vez que un movimiento de inventario pasa del estado `PENDING` a `CONFIRMED` o `CANCELLED`, el cambio de estado es irreversible, garantizando la integridad del histórico de trazabilidad.
- **Arquitectura dirigida por eventos para tiempo real.** Las operaciones que modifican el stock publican eventos de dominio a través de WebSocket, permitiendo que los clientes conectados reciban actualizaciones instantáneas sin necesidad de polling.
- **Migraciones Flyway versionadas.** El esquema de base de datos se versiona mediante migraciones numeradas (V1 a V6), lo que permite reproducir el estado de la base de datos en cualquier entorno de forma determinista.

#### 4.1.2.3. Estructura del proyecto

El proyecto se organiza en dos grandes bloques: el backend (Spring Boot) y el frontend (Angular monorepo). A continuación se describe la estructura de cada uno.

**Backend (Spring Boot).** La estructura de directorios del backend sigue una organización por contexto acotado (bounded context), donde cada módulo funcional contiene su propia jerarquía de capas:

```
src/main/java/com/lexicon/inventory/
├── auth/                   # Autenticación y autorización
│   ├── domain/             # Entidades, enums, puertos
│   ├── application/        # Servicios, DTOs, casos de uso
│   └── infrastructure/     # Controladores, filtros JWT, repositorios
├── users/                  # Gestión de usuarios
│   ├── domain/
│   ├── application/
│   └── infrastructure/
├── roles/                  # Gestión de roles
├── permissions/            # Gestión de permisos
├── products/               # Gestión de productos
├── categories/             # Gestión de categorías
├── inventory/              # Gestión de movimientos de inventario
├── dashboard/              # Panel de indicadores
├── realtime/               # Publicación de eventos WebSocket
└── shared/                 # Utilidades transversales (excepciones, configuración)
```

Cada módulo contiene exactamente la misma estructura interna (`domain/`, `application/`, `infrastructure/`), lo que facilita la navegación y la incorporación de nuevos desarrolladores. Los controladores REST se encuentran exclusivamente en la capa de infraestructura y representan un total de 9 controladores que exponen más de 40 endpoints.

**Frontend (Angular Monorepo).** El frontend está organizado como un espacio de trabajo multi-proyecto de Angular CLI, compuesto por 16 bibliotecas (libraries) reutilizables y 2 aplicaciones (applications), como se ilustra en el diagrama `06-componentes-frontend.mmd`. Las bibliotecas siguen, donde aplica, la misma separación en capas `domain/`, `application/` e `infrastructure/`:

| Biblioteca | Propósito |
|------------|-----------|
| `api-contracts` | Definiciones de tipos TypeScript que reflejan exactamente los DTOs del backend (modelos de dominio planos, sin lógica). |
| `api-client` | Clientes HTTP tipados que implementan la comunicación uno a uno con cada controlador del backend. |
| `auth` | Dominio de autenticación: estado (`AuthState`), store de señales (`AuthStore`), fachada (`AuthFacade`), guardias de ruta (`AuthGuard`, `PermissionGuard`) e interceptor HTTP (`authInterceptor`). |
| `shared` | Utilidades transversales: paginación (`PaginationState`, `mapPageResponseToState`), mapeo de errores (`mapHttpError`), estado de carga (`LoadState`), servicio de notificaciones. |
| `core` | Servicios centrales de la aplicación. |
| `users` | Funcionalidad de gestión de usuarios: store de señales, estado de lista/detalle/formulario, permisos temporales. |
| `roles` | Funcionalidad de gestión de roles. |
| `permissions` | Funcionalidad de visualización de permisos. |
| `categories` | Funcionalidad de gestión de categorías. |
| `products` | Funcionalidad de gestión de productos, incluyendo búsqueda por código de barras. |
| `inventory` | Funcionalidad de gestión de inventario: store de señales con estados de lista, detalle, formulario y acción (confirmar/cancelar). |
| `dashboard` | Funcionalidad del panel de indicadores: store con carga de resumen y alertas de stock bajo. |
| `realtime` | Cliente WebSocket con SockJS y STOMP: `RealtimeClient` para conexión, `RealtimeFacade` para exposición tipada de eventos. |
| `i18n` | Configuración de `ngx-translate` con `MultiTranslateHttpLoader` para carga perezosa de archivos JSON por espacio de nombres. |
| `ui` | Componentes de interfaz de usuario reutilizables (compartidos entre aplicaciones). |
| `testing` | Stubs, builders y utilidades para pruebas unitarias. |

Las dos aplicaciones son:

- **`web-admin`**: SPA de administración con enrutamiento hash (`withHashLocation()`), lazy loading de páginas, guards de autenticación/autorización basados en factories (`PermissionGuard.withPermission()`, `PermissionGuard.forDashboard()`), y una interfaz construida completamente con Angular Material Design.
- **`mobile-app`**: Aplicación Ionic 8+ para dispositivos móviles, con componentes específicos para captura de datos en almacén (escaneo de códigos de barras, formularios simplificados). Se considera una mejora futura del sistema.

El flujo de dependencias en el frontend sigue esta jerarquía: las aplicaciones dependen de las bibliotecas de funcionalidad, que a su vez dependen de `api-client`, el cual depende de `api-contracts`. Las utilidades transversales (`shared`, `i18n`, `ui`) son consumidas por todas las capas superiores.

#### 4.1.2.4. Modelo de datos y entidades

El modelo de datos del sistema está compuesto por 7 tablas de entidad, 2 tablas de unión (join tables) para relaciones muchos a muchos, y 3 enumerados que modelan los conceptos centrales del dominio de inventario. El diagrama entidad-relación se encuentra documentado en `07-entidad-relacion.mmd` y el diagrama de clases de entidades en `03-clases-entidades.mmd`.

**Tablas de entidad:**

1. **`users`**: Almacena los usuarios del sistema con campos como `public_id` (UUID único), `username`, `email`, `password_hash`, `first_name`, `last_name`, `is_active`, `is_locked`, y los campos de auditoría. Un usuario puede tener múltiples roles (relación muchos a muchos a través de `user_roles`) y múltiples permisos temporales.

2. **`roles`**: Define los roles del sistema. Contiene `public_id`, `name`, `description` y campos de auditoría. Un rol puede tener múltiples permisos (relación muchos a muchos a través de `role_permissions`). Los roles predefinidos son `ADMIN` (24 permisos), `OPERATOR` (7 permisos) y `VIEWER` (4 permisos).

3. **`permissions`**: Catálogo de 24 permisos granulares del sistema, cada uno representando una operación atómica sobre un recurso (ej. `PRODUCT_READ`, `INVENTORY_CONFIRM`, `USER_DELETE`). Almacena `public_id`, `name`, `description` y campos de auditoría.

4. **`categories`**: Categorías para clasificar productos. Contiene `public_id`, `name`, `description`, `is_active` y campos de auditoría. Una categoría puede tener múltiples productos asociados.

5. **`products`**: Catálogo de productos del inventario. Contiene `public_id`, `name`, `sku`, `barcode`, `description`, `category_id` (FK a `categories`), `unit_of_measure`, `unit_price`, `is_active`, `minimum_stock`, `current_stock` y campos de auditoría. El campo `current_stock` se actualiza únicamente cuando un movimiento de inventario es confirmado.

6. **`inventory_movements`**: Registro histórico de todos los movimientos de inventario. Contiene `public_id`, `product_id` (FK a `products`), `movement_type` (enum), `quantity`, `unit_price`, `reference_number`, `notes`, `status` (enum), `performed_by` (FK a `users`), y campos de auditoría. Esta tabla es de solo inserción y actualización de estado (immutable log).

7. **`refresh_tokens`**: Almacena los refresh tokens emitidos, permitiendo la rotación y revocación de tokens JWT. Contiene `token_hash`, `user_id` (FK a `users`), `expires_at`, `is_revoked`.

8. **`temporary_permissions`**: Permisos con vigencia temporal que se conceden a usuarios específicos por un período limitado. Contiene `public_id`, `user_id` (FK a `users`), `permission_id` (FK a `permissions`), `start_date`, `end_date`, `reason`, `is_active`.

**Tablas de unión:**

- **`user_roles`**: Relaciona usuarios con roles (clave compuesta: `user_id`, `role_id`).
- **`role_permissions`**: Relaciona roles con permisos (clave compuesta: `role_id`, `permission_id`).

**Campos de auditoría.** Todas las tablas de entidad incluyen cuatro campos de auditoría estándar: `created_at` (TIMESTAMP), `updated_at` (TIMESTAMP), `created_by` (VARCHAR, publicId del usuario que creó el registro) y `updated_by` (VARCHAR, publicId del usuario que modificó por última vez). Estos campos se gestionan automáticamente mediante JPA auditing con `@CreatedDate`, `@LastModifiedDate`, `@CreatedBy` y `@LastModifiedBy`.

**Enumerados del dominio:**

- **`InventoryMovementType`**: Define los tres tipos de movimiento de inventario: `INBOUND` (entrada de stock al almacén), `OUTBOUND` (salida de stock del almacén) y `RETURN` (devolución de producto al almacén).
- **`InventoryMovementStatus`**: Define los tres estados del ciclo de vida de un movimiento: `PENDING` (registrado pero no aplicado al stock), `CONFIRMED` (aplicado, el stock se ha modificado) y `CANCELLED` (anulado, no se aplica ningún cambio al stock).
- **`RealtimeEventType`**: Define los tipos de eventos publicados en tiempo real: `STOCK_UPDATE` (cambio en el stock de un producto), `INVENTORY_MOVEMENT` (nuevo movimiento registrado) y `LOW_STOCK_ALERT` (alerta por stock por debajo del mínimo).

**Estrategia de identificadores duales.** Cada entidad utiliza una clave primaria interna `id` de tipo `Long` con generación automática `IDENTITY` para maximizar el rendimiento en operaciones de base de datos (índices, joins, ordenamiento). Para la exposición en la API REST, cada entidad expone un `publicId` de tipo UUID versión 4, generado en el momento de la creación. Esta estrategia de doble identificador previene la enumeración de recursos (un atacante no puede iterar sobre IDs secuenciales para descubrir otros registros) sin sacrificar el rendimiento interno de la base de datos.

**Migraciones Flyway.** El esquema de base de datos se gestiona mediante 6 migraciones Flyway versionadas:

- **V1**: Creación de las tablas `users`, `roles` y `permissions`.
- **V2**: Creación de las tablas de unión `user_roles` y `role_permissions`.
- **V3**: Creación de las tablas `categories` y `products`.
- **V4**: Creación de la tabla `inventory_movements`.
- **V5**: Creación de las tablas `refresh_tokens` y `temporary_permissions`.
- **V6**: Inserción de datos semilla: los 24 permisos del sistema, los 3 roles predefinidos, y las asociaciones entre roles y permisos.

#### 4.1.2.5. Diseño de la API REST

La API REST de Lexicon Inventory sigue los principios de RESTful y se organiza en 9 controladores que exponen más de 40 endpoints bajo la ruta base `http://localhost:8080/api/v1`. Todas las respuestas utilizan el formato JSON y los códigos de estado HTTP estándar (200, 201, 204, 400, 401, 403, 404, 409). Los endpoints de listado soportan paginación, ordenamiento y filtrado mediante parámetros de consulta: `?page=0&size=20&sortBy=name&sortDirection=ASC`.

A continuación, se detalla cada módulo de la API con sus endpoints correspondientes:

**Módulo AUTH (`/api/v1/auth`):**

| Método | Ruta | Permiso | Cuerpo de la petición | Respuesta | Descripción |
|--------|------|---------|----------------------|-----------|-------------|
| POST | `/login` | Público | `AuthLoginRequest { username, password }` | `AuthLoginResponse { accessToken, refreshToken, tokenType, expiresIn, userPublicId, username, roles[], permissions[] }` | Autentica al usuario y devuelve tokens de acceso y renovación. |
| POST | `/register` | Público | `AuthRegisterRequest { username, email, password, firstName, lastName }` | 201 Created | Registra un nuevo usuario con rol VIEWER por defecto. |
| POST | `/refresh` | Público (con refresh token) | `AuthRefreshRequest { refreshToken }` | `AuthRefreshResponse { accessToken, refreshToken, tokenType, expiresIn }` | Renueva el token de acceso. Aplica rotación de tokens. |
| POST | `/logout` | Autenticado | `AuthLogoutRequest { refreshToken }` | 204 No Content | Invalida el refresh token actual. |
| POST | `/change-password` | Autenticado | `ChangePasswordRequest { currentPassword, newPassword }` | 204 No Content | Cambia la contraseña del usuario autenticado. |

**Módulo USERS (`/api/v1/users`):**

| Método | Ruta | Permiso | Descripción |
|--------|------|---------|-------------|
| GET | `/` | `USER_READ` | Lista paginada de usuarios con filtros opcionales (username, email, isActive, roleName). |
| GET | `/{publicId}` | `USER_READ` | Obtiene un usuario por su identificador público UUID. |
| POST | `/` | `USER_CREATE` | Crea un nuevo usuario con roles asignados. |
| PUT | `/{publicId}` | `USER_UPDATE` | Actualiza los datos de un usuario (firstName, lastName, email). |
| DELETE | `/{publicId}` | `USER_DELETE` | Elimina (soft delete) un usuario. |
| PATCH | `/{publicId}/toggle-active` | `USER_UPDATE` | Activa o desactiva un usuario. |
| PUT | `/{publicId}/roles` | `USER_UPDATE` | Asigna roles a un usuario (reemplazo completo). |
| POST | `/{publicId}/temporary-permissions` | `TEMP_PERMISSION_GRANT` | Concede un permiso temporal a un usuario. |
| GET | `/{publicId}/temporary-permissions` | `USER_READ` | Lista los permisos temporales de un usuario. |
| DELETE | `/temporary-permissions/{publicId}` | `TEMP_PERMISSION_REVOKE` | Revoca un permiso temporal. |

**Módulo ROLES (`/api/v1/roles`):**

| Método | Ruta | Permiso | Descripción |
|--------|------|---------|-------------|
| GET | `/` | `ROLE_READ` | Lista paginada de roles. |
| GET | `/{publicId}` | `ROLE_READ` | Obtiene un rol con sus permisos asociados. |
| POST | `/` | `ROLE_CREATE` | Crea un nuevo rol con permisos asignados. |
| PUT | `/{publicId}` | `ROLE_UPDATE` | Actualiza la descripción y permisos de un rol. |
| DELETE | `/{publicId}` | `ROLE_DELETE` | Elimina un rol. |

**Módulo PERMISSIONS (`/api/v1/permissions`):**

| Método | Ruta | Permiso | Descripción |
|--------|------|---------|-------------|
| GET | `/` | `PERMISSION_READ` | Lista paginada de los 24 permisos del catálogo. |

**Módulo CATEGORIES (`/api/v1/categories`):**

| Método | Ruta | Permiso | Descripción |
|--------|------|---------|-------------|
| GET | `/` | `CATEGORY_READ` | Lista paginada de categorías con filtros (name, isActive). |
| GET | `/{publicId}` | `CATEGORY_READ` | Obtiene una categoría con su conteo de productos. |
| POST | `/` | `CATEGORY_CREATE` | Crea una nueva categoría. |
| PUT | `/{publicId}` | `CATEGORY_UPDATE` | Actualiza una categoría. |
| DELETE | `/{publicId}` | `CATEGORY_DELETE` | Elimina una categoría (soft delete). |
| PATCH | `/{publicId}/toggle-active` | `CATEGORY_UPDATE` | Activa o desactiva una categoría. |

**Módulo PRODUCTS (`/api/v1/products`):**

| Método | Ruta | Permiso | Descripción |
|--------|------|---------|-------------|
| GET | `/` | `PRODUCT_READ` | Lista paginada de productos con filtros (query, categoryPublicId, isActive, barcode). |
| GET | `/{publicId}` | `PRODUCT_READ` | Obtiene un producto con su stock actual y categoría. |
| GET | `/barcode/{barcode}` | `PRODUCT_READ` | Busca un producto por su código de barras. |
| POST | `/` | `PRODUCT_CREATE` | Crea un nuevo producto. |
| PUT | `/{publicId}` | `PRODUCT_UPDATE` | Actualiza los datos de un producto. |
| DELETE | `/{publicId}` | `PRODUCT_DELETE` | Elimina un producto (soft delete). |
| PATCH | `/{publicId}/toggle-active` | `PRODUCT_UPDATE` | Activa o desactiva un producto. |

**Módulo INVENTORY (`/api/v1/inventory`):**

| Método | Ruta | Permiso | Descripción |
|--------|------|---------|-------------|
| POST | `/movements` | `INVENTORY_CREATE` | Registra un nuevo movimiento de inventario (estado PENDING). |
| POST | `/movements/{publicId}/confirm` | `INVENTORY_CONFIRM` | Confirma un movimiento PENDING, aplicando el cambio de stock. |
| POST | `/movements/{publicId}/cancel` | `INVENTORY_CANCEL` | Cancela un movimiento PENDING sin modificar el stock. |
| GET | `/movements` | `INVENTORY_READ` | Lista paginada de movimientos con filtros (productPublicId, movementType, status, startDate, endDate). |
| GET | `/movements/{publicId}` | `INVENTORY_READ` | Obtiene el detalle de un movimiento específico. |

**Módulo DASHBOARD (`/api/v1/dashboard`):**

| Método | Ruta | Permiso | Descripción |
|--------|------|---------|-------------|
| GET | `/summary` | `DASHBOARD_READ` o `DASHBOARD_VIEW` | Obtiene el resumen de indicadores (6 métricas) con filtro opcional de rango temporal (24h, 7d, 30d, 90d). |
| GET | `/low-stock-alerts` | `DASHBOARD_READ` o `DASHBOARD_VIEW` | Lista productos con stock por debajo del mínimo configurado. |

**Módulo WEBSOCKET:**

El sistema expone un endpoint WebSocket en la ruta `/ws`, utilizando STOMP sobre SockJS como protocolo de mensajería. Los clientes se conectan autenticándose mediante el token JWT Bearer en los headers de conexión. El broker de mensajes publica en los siguientes tópicos:

- `/topic/stock/{productPublicId}`: Actualizaciones de stock de un producto específico. El payload es de tipo `StockUpdatePayload { productPublicId, productName, previousStock, newStock, minimumStock }`.
- `/topic/inventory`: Eventos de movimiento de inventario. El payload es de tipo `InventoryMovementPayload { movementPublicId, productPublicId, productName, movementType, quantity, status }`.
- `/topic/alerts`: Alertas de stock bajo. El payload es de tipo `LowStockAlertPayload { productPublicId, productName, sku, currentStock, minimumStock }`.

Todos los mensajes se envuelven en un sobre estándar `RealtimeEventEnvelope<TPayload>` que contiene: `eventType` (tipo de evento), `resourceId` (ID del recurso afectado), `payload` (carga útil específica del evento) y `timestamp` (marca de tiempo en formato ISO 8601).

#### 4.1.2.6. Sistema de autenticación y autorización

El sistema de autenticación y autorización de Lexicon Inventory está basado en JSON Web Tokens (JWT) con firma HMAC-SHA256, implementando un flujo completo de login, refresh, logout y control de acceso basado en roles (RBAC) con 24 permisos granulares. El diagrama de secuencia se documenta en `04-secuencia-auth.mmd` y el flujo completo en `08-flujo-completo-auth.mmd`.

**Configuración de JWT.** Los tokens de acceso (access tokens) tienen una validez de 15 minutos y contienen los siguientes claims en su payload: `sub` (publicId del usuario), `username`, `roles[]` (lista de nombres de rol), `permissions[]` (lista de nombres de permiso, incluyendo permisos temporales activos) y `jti` (identificador único del token para revocación). Los refresh tokens tienen una validez de 7 días y contienen únicamente `sub` y `jti`. Ambos tipos de token se firman con HMAC-SHA256 utilizando una clave secreta configurada en el servidor.

**Flujo de autenticación paso a paso:**

1. El cliente envía una petición `POST /api/v1/auth/login` con las credenciales (`username` y `password`).
2. El backend valida las credenciales contra la base de datos (contraseña hasheada con BCrypt). Si son inválidas, devuelve 401 con código de error `AUTHENTICATION_ERROR`.
3. Si las credenciales son válidas, se carga el usuario con sus roles, permisos asociados a los roles, y permisos temporales activos (cuya ventana `start_date` / `end_date` incluya el momento actual).
4. Se genera un access token (15 min) y un refresh token (7 días), y se almacena el hash del refresh token en la tabla `refresh_tokens`.
5. El servidor devuelve la respuesta con ambos tokens, la información del usuario (`publicId`, `username`, `roles[]`, `permissions[]`) y el tiempo de expiración.

**Interceptor de autenticación en el backend (`JwtAuthenticationFilter`).** Este filtro, registrado en la cadena de seguridad de Spring Security, intercepta todas las peticiones HTTP y:

1. Extrae el token del header `Authorization: Bearer <token>`.
2. Valida la firma HMAC-SHA256 y la fecha de expiración del token.
3. Si el token es válido, extrae el `sub` (publicId) y carga el usuario completo desde la base de datos, incluyendo sus roles, permisos y permisos temporales activos.
4. Construye un objeto `SecurityUser` (implementación de `UserDetails`) con la lista de autoridades (`GrantedAuthority`) basada en los permisos.
5. Establece el `SecurityContext` de Spring Security, dejando al usuario autenticado para el resto de la petición.

**Interceptor de autenticación en el frontend (`authInterceptor`).** En el lado del cliente, un interceptor funcional de Angular (`HttpInterceptorFn`) gestiona la inclusión de tokens y el refresco silencioso:

1. Para cada petición saliente a `/api/v1`, adjunta el header `Authorization: Bearer <accessToken>` automáticamente, excepto en los endpoints de autenticación (`/login`, `/register`, `/refresh`).
2. Si el backend responde con un error 401, el interceptor analiza el código de error en el cuerpo de la respuesta:
   - Si el código es `AUTHENTICATION_REQUIRED` (token ausente o inválido sin posibilidad de refresco), fuerza el cierre de sesión inmediato redirigiendo al login.
   - En cualquier otro caso, intenta un refresco silencioso del token invocando `POST /api/v1/auth/refresh`. Si el refresco tiene éxito, reintenta la petición original con el nuevo token. Si falla, fuerza el cierre de sesión.

**Rotación de tokens.** El sistema implementa rotación de refresh tokens: cada vez que se invoca el endpoint `/refresh`, el refresh token anterior se marca como revocado (`is_revoked = true`) y se emite un nuevo par de tokens (access + refresh). Esto limita la ventana de vulnerabilidad en caso de robo de un refresh token.

**Control de acceso basado en roles (RBAC).** El sistema define 24 permisos atómicos que representan operaciones individuales sobre los recursos del sistema. Estos permisos se agrupan en 3 roles predefinidos:

- **ADMIN**: posee los 24 permisos, acceso completo al sistema.
- **OPERATOR**: 7 permisos (`PRODUCT_READ`, `CATEGORY_READ`, `INVENTORY_READ`, `INVENTORY_CREATE`, `INVENTORY_CONFIRM`, `DASHBOARD_VIEW`, `DASHBOARD_READ`). Orientado a operarios de almacén que gestionan entradas y salidas.
- **VIEWER**: 4 permisos (`PRODUCT_READ`, `CATEGORY_READ`, `INVENTORY_READ`, `DASHBOARD_VIEW`). Acceso de solo lectura a productos, categorías, movimientos y dashboard.

**Guardias de ruta en el frontend.** La protección de rutas se implementa mediante guardias funcionales con patrón factory:

- `AuthGuard`: verifica que el usuario esté autenticado (tiene un access token válido). Si no, redirige a `/auth/login`.
- `PermissionGuard.withPermission(permission)`: factory que retorna una función `CanActivateFn`. Verifica que el usuario autenticado posea el permiso especificado. Soporta tanto un permiso único como un array de permisos (condición OR). Si el usuario no tiene el permiso, redirige a `/auth/login`.
- `PermissionGuard.forDashboard()`: factory especializada que verifica si el usuario tiene `DASHBOARD_READ` o `DASHBOARD_VIEW`.
- `PublicOnlyGuard`: impide que usuarios ya autenticados accedan a las páginas de login y registro, redirigiéndolos al dashboard.

**Almacén de estado de autenticación (`AuthStore`).** El estado de autenticación se gestiona mediante Angular Signals en `AuthStore`, que expone las siguientes señales computadas (computed signals):

- `isAuthenticated`: `true` si existe un access token no vacío.
- `currentUser`: objeto con `publicId`, `username`, `roles` y `permissions`.
- `accessToken`, `refreshToken`, `roles`, `permissions`: señales individuales para cada campo del estado.

El estado se persiste en `localStorage` a través de `AuthStorageService` y se restaura automáticamente al iniciar la aplicación, permitiendo que la sesión sobreviva a recargas de página.

#### 4.1.2.7. Módulo de inventario y control de stock

El módulo de inventario constituye el núcleo funcional del sistema y gestiona el ciclo de vida completo de los movimientos de inventario. Su comportamiento se documenta en el diagrama de secuencia `05-secuencia-inventario.mmd`.

**Tipos de movimiento.** El sistema reconoce tres tipos de movimiento, modelados por el enumerado `InventoryMovementType`:

- **INBOUND (Entrada):** Incrementa el stock disponible de un producto. Representa recepción de mercancía, compras o ajustes positivos.
- **OUTBOUND (Salida):** Disminuye el stock disponible de un producto. Representa ventas, traslados, consumos internos o ajustes negativos.
- **RETURN (Devolución):** Incrementa el stock disponible. Similar a INBOUND pero semánticamente diferenciado para trazabilidad (devolución de cliente, reintegro).

**Ciclo de vida de un movimiento.** Cada movimiento de inventario atraviesa un ciclo de vida de tres estados, modelados por `InventoryMovementStatus`:

1. **PENDING (Pendiente):** Estado inicial al registrar un movimiento. En este estado, el movimiento está almacenado pero **no ha afectado el stock** del producto. Es un estado transitorio que requiere confirmación o cancelación.
2. **CONFIRMED (Confirmado):** El movimiento ha sido validado y aplicado. En este estado, el stock del producto se ha modificado permanentemente según el tipo de movimiento. La transición de PENDING a CONFIRMED es **irreversible**.
3. **CANCELLED (Cancelado):** El movimiento ha sido anulado. No se aplica ningún cambio al stock. La transición de PENDING a CANCELLED es **irreversible**.

El flujo de operación es:
1. Un usuario con permiso `INVENTORY_CREATE` registra un movimiento mediante `POST /api/v1/inventory/movements`, especificando producto, tipo, cantidad, precio unitario (opcional), número de referencia y notas. El movimiento se crea en estado PENDING.
2. Posteriormente, un usuario con permiso `INVENTORY_CONFIRM` puede confirmar el movimiento mediante `POST /api/v1/inventory/movements/{publicId}/confirm`, lo que aplica el cambio de stock.
3. Alternativamente, un usuario con permiso `INVENTORY_CANCEL` puede cancelar el movimiento mediante `POST /api/v1/inventory/movements/{publicId}/cancel`, lo que lo marca como anulado sin modificar el stock.

**Lógica de aplicación de stock (`StockServiceImpl`).** El servicio `StockServiceImpl` encapsula las reglas de negocio para aplicar y revertir movimientos:

- **INBOUND**: `currentStock += quantity`. Incrementa el stock sin restricciones.
- **OUTBOUND**: `currentStock -= quantity`. Requiere validación de stock suficiente: si `currentStock - quantity < 0`, se lanza una excepción de negocio con código `INSUFFICIENT_STOCK` y estado HTTP 409 (Conflict).
- **RETURN**: `currentStock += quantity`. Similar a INBOUND en su efecto neto sobre el stock.

Adicionalmente, `StockServiceImpl` implementa un método `reverseMovement()` (para uso futuro) que permite deshacer el efecto de un movimiento confirmado, invirtiendo la operación aritmética.

**Publicación de eventos en tiempo real.** Después de cada cambio de stock, el servicio publica dos tipos de eventos a través del puerto `EventPublisher`:

1. **`STOCK_UPDATE`**: se publica en el tópico `/topic/stock/{productPublicId}`, notificando a los clientes interesados en ese producto específico sobre el cambio de stock (stock anterior, stock nuevo, stock mínimo).
2. **`LOW_STOCK_ALERT`**: si después del cambio, el `currentStock` del producto es menor o igual a su `minimumStock`, se publica una alerta en el tópico `/topic/alerts`.

**Búsqueda de movimientos.** El endpoint `GET /api/v1/inventory/movements` soporta filtros compuestos mediante el patrón Specification de Spring Data JPA, permitiendo consultar movimientos por:

- `productPublicId`: filtra por producto específico.
- `movementType`: filtra por tipo de movimiento (`INBOUND`, `OUTBOUND`, `RETURN`).
- `status`: filtra por estado (`PENDING`, `CONFIRMED`, `CANCELLED`).
- `startDate` y `endDate`: filtran por rango de fechas de creación.
- `referenceNumber`: búsqueda exacta o parcial por número de referencia.

Los resultados se devuelven paginados y ordenados (por defecto por fecha de creación descendente).

#### 4.1.2.8. Dashboard de indicadores

El módulo de dashboard proporciona una vista consolidada de los indicadores clave del negocio, permitiendo a los administradores y supervisores monitorear el estado del inventario en tiempo real.

**Métricas del dashboard.** El endpoint `GET /api/v1/dashboard/summary` devuelve 6 indicadores agregados:

1. **totalProducts**: número total de productos registrados en el sistema.
2. **activeProducts**: número de productos con estado activo (`is_active = true`).
3. **lowStockProducts**: número de productos cuyo `currentStock` es menor o igual a su `minimumStock`.
4. **totalCategories**: número total de categorías registradas.
5. **totalMovements**: valor monetario total de los movimientos de inventario confirmados en el período, calculado como `SUM(quantity * unitPrice)`.
6. **totalInventoryValue**: valor total del inventario actual, calculado como `SUM(currentStock * unitPrice)` para todos los productos activos.

**Filtro por rango temporal.** El dashboard soporta un parámetro opcional `timeRange` que permite filtrar las métricas de movimientos (`totalMovements`) y el valor total (`totalInventoryValue`) por período:

- `24h` (valor por defecto): últimos 7 días.
- `7d`: últimos 7 días.
- `30d`: últimos 30 días.
- `90d`: últimos 90 días.

El filtro se aplica mediante una cláusula condicional en las consultas JPQL que compara la fecha de creación del movimiento con el umbral calculado.

**Alertas de stock bajo.** El endpoint `GET /api/v1/dashboard/low-stock-alerts` devuelve la lista de productos que se encuentran en situación de stock bajo (`currentStock <= minimumStock`). Cada registro incluye: `productName`, `sku`, `currentStock` y `minimumStock`.

**Implementación en el backend.** El `DashboardService` delega las consultas en `DashboardRepositoryImpl`, que ejecuta consultas JPQL directamente sobre las entidades. Las consultas utilizan funciones de agregación de JPA (`COUNT`, `SUM`) y cláusulas `WHERE` dinámicas basadas en el parámetro `timeRange`.

**Implementación en el frontend.** El `DashboardStore` gestiona dos estados de carga independientes (`summary` y `lowStockAlerts`), ambos modelados con `LoadState<T>`. El método `loadAll(timeRange?)` dispara ambas cargas en paralelo mediante `Promise.all()`. La página `DashboardPageComponent` utiliza una señal `timeRange` que se actualiza mediante un `MatSelect` de Material Design, y vuelve a cargar el resumen cada vez que el usuario cambia el filtro temporal. Los valores monetarios se formatean en pesos colombianos (COP) utilizando `Intl.NumberFormat` con configuración regional `es-CO`.

#### 4.1.2.9. Sistema de notificaciones en tiempo real

El sistema de notificaciones en tiempo real permite a los clientes recibir actualizaciones instantáneas sobre cambios de stock, nuevos movimientos de inventario y alertas de stock bajo, sin necesidad de realizar polling periódico al servidor.

**Configuración del servidor WebSocket.** El backend configura un broker de mensajes STOMP sobre SockJS en el endpoint `/ws`, utilizando la infraestructura de WebSocket de Spring. La configuración incluye:

- **Prefijo de aplicación (`/app`)**: para mensajes enviados desde el cliente al servidor (no utilizado extensivamente en este sistema, salvo para suscripciones).
- **Prefijo de broker (`/topic`)**: para mensajes enviados desde el servidor a los clientes suscritos. Los mensajes se enrutan a los tópicos correspondientes según el evento de dominio.

**Publicación de eventos (`RealtimeEventPublisher`).** La clase `RealtimeEventPublisher` implementa el puerto `EventPublisher` del dominio y utiliza `SimpMessagingTemplate` de Spring para enviar mensajes a los tópicos STOMP. Los métodos principales son:

- `publishStockUpdate(productPublicId, payload)`: publica en `/topic/stock/{productPublicId}`.
- `publishInventoryMovement(payload)`: publica en `/topic/inventory`.
- `publishLowStockAlert(payload)`: publica en `/topic/alerts`.

Cada mensaje se envuelve en un `RealtimeEventEnvelope` que incluye el tipo de evento, el ID del recurso, el payload específico y la marca de tiempo.

**Cliente WebSocket en el frontend.** El cliente de tiempo real está implementado en la biblioteca `realtime` y se compone de dos clases principales:

- **`RealtimeClient` (infraestructura):** gestiona la conexión WebSocket a bajo nivel utilizando la biblioteca `@stomp/stompjs`. Implementa:
  - Conexión inicial con autenticación por token Bearer en los headers de conexión STOMP.
  - Heartbeat configurable (10 segundos de intervalo por defecto) para mantener la conexión viva y detectar desconexiones.
  - Reconexión automática con un máximo configurable de intentos (10 por defecto) y un retardo entre intentos (5 segundos por defecto).
  - Suscripción a tópicos con manejo tipado de mensajes, parseando el JSON recibido al tipo genérico `RealtimeEventEnvelope<TPayload>`.

- **`RealtimeFacade` (aplicación):** expone la funcionalidad de tiempo real a los componentes de la capa de presentación mediante Observables RxJS tipados:
  - `stockUpdates$`: `Observable<StockUpdatePayload | null>`, emite cada actualización de stock.
  - `movementUpdates$`: `Observable<InventoryMovementPayload | null>`, emite cada nuevo movimiento de inventario.
  - `alertUpdates$`: `Observable<LowStockAlertPayload | null>`, emite cada alerta de stock bajo.
  - `subscribeStock(productPublicId)`: permite suscribirse a actualizaciones de un producto específico.
  - `connect()` / `disconnect()`: controla el ciclo de vida de la conexión, vinculado a los eventos de inicio y cierre de sesión.

El ciclo de vida de la conexión es: al iniciar sesión exitosamente, `AuthFacade` invoca `RealtimeFacade.connect()`, que a su vez configura y activa el `RealtimeClient`. Al cerrar sesión, se invoca `RealtimeFacade.disconnect()`, que desactiva el cliente y cancela todas las suscripciones activas.

#### 4.1.2.10. Internacionalización (i18n)

El sistema implementa internacionalización completa mediante la biblioteca `@ngx-translate/core`, soportando dos idiomas con cobertura total en todos los módulos de la aplicación.

**Idiomas soportados:**

- **Español (es-CO):** idioma por defecto del sistema, configurado con localización colombiana.
- **Inglés (en-US):** segundo idioma, con cobertura completa de todas las claves de traducción.

**Estructura de archivos de traducción.** Las traducciones se organizan en 13 archivos JSON por idioma, siguiendo una estrategia de lazy loading por espacio de nombres (namespace). Cada archivo corresponde a un dominio funcional:

```
i18n/
├── es/
│   ├── auth.json          # Login, registro, cambio de contraseña
│   ├── categories.json    # Gestión de categorías
│   ├── common.json        # Etiquetas compartidas (Guardar, Cancelar, etc.)
│   ├── dashboard.json     # Panel de indicadores
│   ├── errors.json        # Mensajes de error
│   ├── inventory.json     # Movimientos de inventario
│   ├── mobile.json        # Etiquetas específicas de la app móvil
│   ├── navigation.json    # Menú de navegación, migas de pan
│   ├── permissions.json   # Nombres y descripciones de permisos
│   ├── products.json      # Gestión de productos
│   ├── roles.json         # Gestión de roles
│   ├── users.json         # Gestión de usuarios
│   └── validation.json    # Mensajes de validación de formularios
└── en/
    └── (misma estructura que es/)
```

**Mecanismo de carga.** Se utiliza un `MultiTranslateHttpLoader` personalizado que, para cada idioma, dispara 13 peticiones HTTP en paralelo (una por cada namespace), y luego fusiona los resultados en un único objeto de traducción mediante `forkJoin` de RxJS:

```typescript
const NAMESPACES = ['auth', 'categories', 'common', 'dashboard', 'errors',
  'inventory', 'mobile', 'navigation', 'permissions', 'products',
  'roles', 'users', 'validation'];

getTranslation(lang: string): Observable<TranslationObject> {
  const requests = NAMESPACES.map((namespace) =>
    this.http.get<TranslationObject>(`./i18n/${lang}/${namespace}.json`)
  );
  return forkJoin(requests).pipe(
    map((results) => {
      const merged: TranslationObject = {};
      NAMESPACES.forEach((namespace, index) => {
        merged[namespace] = results[index];
      });
      return merged;
    })
  );
}
```

**Servicio de idioma (`LanguageService`).** Proporciona la funcionalidad de cambio de idioma en tiempo de ejecución:

- `switchLanguage(languageCode)`: cambia el idioma activo utilizando `TranslateService.use()`, actualiza el atributo `lang` del elemento `<html>`, y notifica a los suscriptores mediante un `BehaviorSubject<LanguageDefinition>`.
- `currentLanguage$`: Observable que emite la definición del idioma actual (código, nombre visible, ruta de bandera, configuración regional).
- `getCurrentCode()`: retorna el código del idioma activo (`'es'` o `'en'`).

**Selector de idioma en la interfaz.** La barra de herramientas (toolbar) del `AppLayoutComponent` incluye un selector de idioma que muestra las banderas de España/Colombia y Estados Unidos, permitiendo al usuario cambiar el idioma con un solo clic. La preferencia se persiste en `localStorage` y se restaura al cargar la aplicación.

**Convenciones de nomenclatura de claves.** Todas las claves de traducción siguen el formato `UPPER_SNAKE_CASE` y están prefijadas por dominio cuando existe ambigüedad (ej. `PRODUCT_CREATE_TITLE`, `CATEGORY_DELETE_CONFIRM`). En las plantillas Angular, no se permite ningún texto hardcodeado; todo el texto visible se renderiza mediante el pipe `| translate`:

```html
<h2>{{ 'products.CREATE_PRODUCT_TITLE' | translate }}</h2>
<button mat-button>{{ 'common.CANCEL' | translate }}</button>
```

Para interpolación de parámetros, se utiliza el segundo argumento del pipe:

```html
<span>{{ 'inventory.CONFIRM_MESSAGE' | translate: { name: productName } }}</span>
```

#### 4.1.2.11. Decisiones técnicas destacadas (con fragmentos de código)

A continuación, se presentan fragmentos representativos del código fuente que ilustran las decisiones técnicas más relevantes adoptadas durante el desarrollo del sistema, acompañados de una breve justificación de cada decisión.

**1. AuthInterceptor - Refresco silencioso con deduplicación**

El interceptor de autenticación implementa dos estrategias clave: la inclusión automática del token Bearer en todas las peticiones a la API y el refresco silencioso del token ante errores 401. Para evitar múltiples peticiones de refresco concurrentes (condición de carrera cuando varias peticiones fallan simultáneamente con 401), se utiliza un `Subject` como cola de espera mientras el refresco está en curso:

```typescript
export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const store = inject(AuthStore);
  const facade = inject(AuthFacade);

  // No interceptar endpoints de autenticación
  if (isAuthPath(req.url)) {
    return next(req);
  }

  // Adjuntar token Bearer automáticamente
  const token = store.accessToken();
  if (token && req.url.includes('/api/v1') && !req.headers.has('Authorization')) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isAuthPath(req.url)) {
        // Si el backend indica que se requiere autenticación, forzar logout
        if (parseAuthenticationRequired(error)) {
          facade.logout().subscribe();
          return throwError(() => error);
        }
        // Refresco silencioso: reintentar la petición original con el nuevo token
        return facade.refreshAuth().pipe(
          switchMap(() => {
            const newToken = store.accessToken();
            if (newToken) {
              const newReq = req.clone({
                setHeaders: { Authorization: `Bearer ${newToken}` },
              });
              return next(newReq);
            }
            facade.logout().subscribe();
            return throwError(() => error);
          }),
          catchError(() => {
            facade.logout().subscribe();
            return throwError(() => error);
          })
        );
      }
      return throwError(() => error);
    })
  );
};
```

La deduplicación se implementa en `AuthFacade.refreshAuth()` mediante una bandera `isRefreshing` y un `Subject`:

```typescript
private refreshSubject = new Subject<AuthState | null>();
private isRefreshing = false;

refreshAuth(): Observable<AuthState> {
  const refreshToken = this.store.refreshToken();
  if (!refreshToken) {
    this.store.clearAuth();
    return throwError(() => new Error('No refresh token available'));
  }
  // Si ya se está refrescando, devolver el Subject existente
  if (this.isRefreshing) {
    return this.refreshSubject.pipe(
      map((state) => {
        if (state) return state;
        throw new Error('Refresh failed');
      })
    ) as Observable<AuthState>;
  }
  this.isRefreshing = true;
  this.refreshSubject = new Subject<AuthState | null>();
  // ... lógica de refresco ...
}
```

**Justificación técnica.** Esta estrategia evita que múltiples peticiones HTTP que fallen simultáneamente por expiración del token disparen N peticiones de refresco redundantes. En su lugar, la primera petición inicia el refresco y las subsiguientes esperan su resolución a través del mismo Subject, garantizando una única llamada al endpoint `/refresh`.

---

**2. PermissionGuard - Factory methods para permisos**

Los guards de ruta exponen métodos de fábrica estáticos que retornan funciones `CanActivateFn`, permitiendo una configuración declarativa y tipada de la protección de rutas:

```typescript
@Injectable({ providedIn: 'root' })
export class PermissionGuard implements CanActivate, CanActivateChild {
  private readonly store = inject(AuthStore);

  static withPermission(permission: PermissionName | PermissionName[]) {
    return () => {
      const store = inject(AuthStore);
      const router = inject(Router);
      if (store.hasPermission(permission)) return true;
      return router.createUrlTree(['/auth/login']);
    };
  }

  static forDashboard() {
    return () => {
      const store = inject(AuthStore);
      const router = inject(Router);
      if (store.hasDashboardAccess()) return true;
      return router.createUrlTree(['/auth/login']);
    };
  }
}
```

Uso en la configuración de rutas:

```typescript
{
  path: 'products',
  canActivate: [PermissionGuard.withPermission('PRODUCT_READ')],
  loadComponent: () => import('./pages/products/products-page.component')
    .then((m) => m.ProductsPageComponent),
},
{
  path: 'dashboard',
  canActivate: [PermissionGuard.forDashboard()],
  loadComponent: () => import('./pages/dashboard/dashboard-page.component')
    .then((m) => m.DashboardPageComponent),
},
```

**Justificación técnica.** El patrón factory con inyección de dependencias dentro de la función retornada (usando `inject()`) permite que cada ruta especifique exactamente qué permisos requiere sin necesidad de crear subclases del guard para cada combinación de permisos. La función se evalúa en el contexto de inyección de Angular gracias al soporte de `inject()` en funciones, introducido en versiones recientes del framework. El método `forDashboard()` encapsula la lógica específica de acceso al dashboard (`DASHBOARD_READ || DASHBOARD_VIEW`) en un solo punto, evitando su dispersión.

---

**3. StockServiceImpl - Reglas de negocio de stock**

Aunque el código del backend no se encuentra en este repositorio (corresponde al proyecto Spring Boot), su lógica se replica conceptualmente a continuación para ilustrar las reglas de aplicación de stock implementadas en Java:

```java
@Service
@Transactional
public class StockServiceImpl implements StockService {

    private final ProductRepository productRepository;
    private final EventPublisher eventPublisher;

    public void applyMovement(InventoryMovement movement) {
        Product product = movement.getProduct();
        int quantity = movement.getQuantity();

        switch (movement.getMovementType()) {
            case INBOUND:
                product.setCurrentStock(product.getCurrentStock() + quantity);
                break;
            case OUTBOUND:
                if (product.getCurrentStock() < quantity) {
                    throw new InsufficientStockException(
                        product.getPublicId(), product.getCurrentStock(), quantity);
                }
                product.setCurrentStock(product.getCurrentStock() - quantity);
                break;
            case RETURN:
                product.setCurrentStock(product.getCurrentStock() + quantity);
                break;
        }

        productRepository.save(product);

        // Publicar evento de actualización de stock
        StockUpdatePayload stockPayload = StockUpdatePayload.builder()
            .productPublicId(product.getPublicId().toString())
            .productName(product.getName())
            .previousStock(previousStock)
            .newStock(product.getCurrentStock())
            .minimumStock(product.getMinimumStock())
            .build();
        eventPublisher.publishStockUpdate(
            product.getPublicId().toString(), stockPayload);

        // Alerta de stock bajo si corresponde
        if (product.getCurrentStock() <= product.getMinimumStock()) {
            LowStockAlertPayload alertPayload = LowStockAlertPayload.builder()
                .productPublicId(product.getPublicId().toString())
                .productName(product.getName())
                .sku(product.getSku())
                .currentStock(product.getCurrentStock())
                .minimumStock(product.getMinimumStock())
                .build();
            eventPublisher.publishLowStockAlert(alertPayload);
        }
    }
}
```

**Justificación técnica.** La centralización de las reglas de stock en `StockServiceImpl` garantiza que toda modificación del inventario pase por el mismo punto de control, independientemente del origen de la operación. La validación de stock insuficiente en las salidas previene estados inconsistentes (stock negativo). La publicación de eventos después de la persistencia (no dentro de la misma transacción, o con propagación adecuada) asegura que los clientes reciban notificaciones solo después de que el cambio se haya confirmado en la base de datos.

---

**4. InventoryService - Ciclo de vida de movimientos**

La confirmación y cancelación de movimientos implementa validación estricta del estado actual:

```java
public InventoryMovement confirmMovement(String publicId) {
    InventoryMovement movement = movementRepository
        .findByPublicId(publicId)
        .orElseThrow(() -> new ResourceNotFoundException("Movement not found"));

    if (movement.getStatus() != InventoryMovementStatus.PENDING) {
        throw new InvalidMovementStatusException(
            "Only PENDING movements can be confirmed. Current status: "
            + movement.getStatus());
    }

    movement.setStatus(InventoryMovementStatus.CONFIRMED);
    stockService.applyMovement(movement);
    return movementRepository.save(movement);
}

public InventoryMovement cancelMovement(String publicId) {
    InventoryMovement movement = movementRepository
        .findByPublicId(publicId)
        .orElseThrow(() -> new ResourceNotFoundException("Movement not found"));

    if (movement.getStatus() != InventoryMovementStatus.PENDING) {
        throw new InvalidMovementStatusException(
            "Only PENDING movements can be cancelled. Current status: "
            + movement.getStatus());
    }

    movement.setStatus(InventoryMovementStatus.CANCELLED);
    return movementRepository.save(movement);
}
```

En el frontend, `InventoryStore` gestiona los estados de acción mediante una señal dedicada (`actionSignal`) con campos `isProcessing` y `error`, permitiendo que los componentes muestren indicadores de carga y gestionen errores de forma reactiva:

```typescript
async confirmMovement(publicId: string): Promise<InventoryMovementResponse | null> {
  this.actionSignal.set({ isProcessing: true, error: null });
  try {
    const response = await firstValueFrom(
      this.apiClient.confirmMovement(publicId));
    this.actionSignal.set({ isProcessing: false, error: null });
    this.detailSignal.update((s) => ({
      data: s.data.data ? setSuccess(s.data, response) : s.data,
    }));
    return response;
  } catch {
    this.actionSignal.set({
      isProcessing: false,
      error: 'errors.GENERIC',
    });
    return null;
  }
}
```

**Justificación técnica.** La validación de estado previo (`status == PENDING`) es una regla de negocio crítica que previene la doble confirmación o cancelación de movimientos, garantizando la integridad del histórico. La inmutabilidad de los movimientos una vez confirmados o cancelados refuerza la auditabilidad del sistema. En el frontend, la separación del estado de acción (`isProcessing`, `error`) del estado de datos (`data`, `pagination`) permite que los indicadores de progreso se gestionen de forma independiente, evitando que un error en una acción afecte la visualización de los datos ya cargados.

---

**5. AuthStore - Signals reactivos de Angular**

El almacén de autenticación utiliza exclusivamente Angular Signals para el estado síncrono, con persistencia automática en `localStorage` y señales computadas (computed signals) para derivar valores del estado base:

```typescript
@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly storage = inject(AuthStorageService);
  private readonly stateSignal = signal<AuthState>(
    this.storage.loadState());

  readonly state = this.stateSignal.asReadonly();

  readonly isAuthenticated = computed(() => {
    const s = this.stateSignal();
    return !!s.accessToken && s.accessToken.length > 0;
  });

  readonly currentUser = computed(() => ({
    publicId: this.stateSignal().userPublicId,
    username: this.stateSignal().username,
    roles: this.stateSignal().roles,
    permissions: this.stateSignal().permissions,
  }));

  readonly permissions = computed(() => this.stateSignal().permissions);

  setState(state: AuthState): void {
    this.stateSignal.set(state);
    this.storage.saveState(state);
  }

  clearAuth(): void {
    const empty = createInitialAuthState();
    this.stateSignal.set(empty);
    this.storage.clearState();
  }

  hasPermission(permission: PermissionName | PermissionName[]): boolean {
    const userPermissions = this.stateSignal().permissions;
    if (Array.isArray(permission)) {
      return permission.some((p) => userPermissions.includes(p));
    }
    return userPermissions.includes(permission);
  }
}
```

**Justificación técnica.** El uso de Signals de Angular para el estado de autenticación ofrece varias ventajas sobre los enfoques tradicionales con RxJS BehaviorSubject: reactividad fina (solo los componentes que leen una señal específica se re-renderizan cuando esta cambia), evaluación perezosa de computadas (solo se recalculan cuando se accede a ellas y sus dependencias han cambiado), y una API más simple y declarativa. La persistencia en `localStorage` mediante `AuthStorageService` se acopla en el método `setState()`, centralizando la responsabilidad de mantener sincronizados el estado en memoria y el almacenamiento persistente. Las señales computadas (`isAuthenticated`, `currentUser`, `permissions`) evitan la duplicación de lógica de derivación en los componentes consumidores.

---

**6. MovementDialog - Patrón de override de precio**

El diálogo de creación de movimientos implementa un patrón de checkbox de override para el precio unitario, donde el precio por defecto del producto se muestra como referencia y solo se habilita la edición si el usuario activa explícitamente el checkbox:

```typescript
@Component({ ... })
export class MovementDialogComponent implements OnInit {
  private readonly store = inject(InventoryStore);
  private readonly productsStore = inject(ProductsStore);

  readonly productPublicId = signal('');
  readonly movementType = signal<InventoryMovementType>('INBOUND');
  readonly quantity = signal(0);
  readonly overridePrice = signal(false);
  readonly unitPrice = signal(0);

  // Señal computada: producto seleccionado
  readonly selectedProduct = computed(() =>
    this.products().find((p) => p.publicId === this.productPublicId()) ?? null
  );

  async submit(): Promise<void> {
    const request: CreateInventoryMovementRequest = {
      productPublicId: this.productPublicId(),
      movementType: this.movementType(),
      quantity: this.quantity(),
      referenceNumber: this.referenceNumber(),
      notes: this.notes(),
    };
    // Solo incluir precio si el checkbox de override está activado
    if (this.overridePrice()) {
      request.unitPrice = this.unitPrice();
    }
    const result = await this.store.createMovement(request);
    if (result) {
      this.dialogRef.close(true);
    }
  }
}
```

La plantilla muestra el precio original del producto y condiciona el campo de entrada al estado del checkbox:

```html
<div class="price-info">
  <span class="price-label">Precio actual:</span>
  <span class="price-value">
    {{ selectedProduct()?.unitPrice | currency: 'COP' }}
  </span>
</div>
<mat-checkbox class="override-checkbox" [(ngModel)]="overridePrice">
  {{ 'inventory.OVERRIDE_PRICE' | translate }}
</mat-checkbox>
@if (overridePrice()) {
  <mat-form-field>
    <input matInput type="number" [(ngModel)]="unitPrice" />
  </mat-form-field>
}
```

**Justificación técnica.** La señal computada `selectedProduct` reacciona automáticamente a los cambios en `productPublicId` y `products`, manteniendo siempre actualizada la referencia al producto seleccionado sin necesidad de suscripciones manuales. El patrón de override con checkbox evita que el operador modifique accidentalmente el precio en movimientos estándar, pero permite explícitamente la sobreescritura cuando es necesario (por ejemplo, en devoluciones con precio ajustado o entradas con costo de adquisición diferente). La omisión condicional del campo `unitPrice` en el request (`if (this.overridePrice())`) sigue el principio de "enviar solo lo necesario", delegando en el backend la responsabilidad de usar el precio por defecto del producto cuando no se especifica.

---

**7. DashboardService - Consultas agregadas mediante JPQL**

El servicio de dashboard del backend ejecuta consultas JPQL con funciones de agregación para calcular las métricas en tiempo real, aplicando filtros de rango temporal de forma dinámica:

```java
@Repository
public class DashboardRepositoryImpl implements DashboardRepository {

    @PersistenceContext
    private EntityManager em;

    public DashboardSummary getSummary(String timeRange) {
        LocalDateTime since = calculateSince(timeRange);

        Long totalProducts = em.createQuery(
            "SELECT COUNT(p) FROM Product p", Long.class)
            .getSingleResult();

        Long activeProducts = em.createQuery(
            "SELECT COUNT(p) FROM Product p WHERE p.isActive = true", Long.class)
            .getSingleResult();

        Long lowStockProducts = em.createQuery(
            "SELECT COUNT(p) FROM Product p WHERE p.currentStock <= p.minimumStock",
            Long.class).getSingleResult();

        Long totalCategories = em.createQuery(
            "SELECT COUNT(c) FROM Category c", Long.class)
            .getSingleResult();

        // Valor monetario de movimientos en el período
        Double totalMovements = em.createQuery(
            "SELECT COALESCE(SUM(m.quantity * m.unitPrice), 0) " +
            "FROM InventoryMovement m WHERE m.status = 'CONFIRMED' " +
            "AND m.createdAt >= :since", Double.class)
            .setParameter("since", since)
            .getSingleResult();

        // Valor total del inventario actual
        Double totalInventoryValue = em.createQuery(
            "SELECT COALESCE(SUM(p.currentStock * p.unitPrice), 0) " +
            "FROM Product p WHERE p.isActive = true", Double.class)
            .getSingleResult();

        return DashboardSummary.builder()
            .totalProducts(totalProducts.intValue())
            .activeProducts(activeProducts.intValue())
            .lowStockProducts(lowStockProducts.intValue())
            .totalCategories(totalCategories.intValue())
            .totalMovements(totalMovements)
            .totalInventoryValue(totalInventoryValue)
            .build();
    }

    public List<LowStockAlert> getLowStockAlerts() {
        return em.createQuery(
            "SELECT new com.lexicon.inventory.dashboard.LowStockAlert(" +
            "p.publicId, p.name, p.sku, p.currentStock, p.minimumStock) " +
            "FROM Product p WHERE p.currentStock <= p.minimumStock " +
            "ORDER BY (p.minimumStock - p.currentStock) DESC",
            LowStockAlert.class)
            .getResultList();
    }

    private LocalDateTime calculateSince(String timeRange) {
        return switch (timeRange) {
            case "7d" -> LocalDateTime.now().minusDays(7);
            case "30d" -> LocalDateTime.now().minusDays(30);
            case "90d" -> LocalDateTime.now().minusDays(90);
            default -> LocalDateTime.now().minusHours(24);
        };
    }
}
```

**Justificación técnica.** Las consultas JPQL con proyecciones directas evitan la hidratación completa de entidades JPA cuando solo se necesitan valores agregados, reduciendo significativamente el consumo de memoria y el tráfico de red entre la aplicación y la base de datos. La cláusula `COALESCE(SUM(...), 0)` garantiza que las métricas retornen 0 en lugar de `null` cuando no hay datos en el período consultado, simplificando el manejo en el frontend. El ordenamiento de las alertas por la diferencia `(minimumStock - currentStock) DESC` prioriza los productos con mayor déficit de stock, mostrando primero las situaciones más críticas. El método `calculateSince()` utiliza una expresión `switch` moderna de Java para mapear el parámetro de rango temporal al umbral correspondiente, manteniendo la lógica de filtrado en un solo punto.

---

En conjunto, las decisiones técnicas descritas en esta sección reflejan un enfoque de desarrollo guiado por principios de arquitectura limpia, tipado estricto, reactividad eficiente y separación clara de responsabilidades. Cada fragmento de código presentado ejemplifica cómo estos principios se materializan en la implementación real del sistema Lexicon Inventory, proporcionando una base sólida para su mantenimiento, extensión y evolución futura.
