# Anexo A — Artículo de Investigación

---

## TÍTULO

Diseño e implementación de un sistema centralizado de gestión de inventario para pymes con control de stock y dashboard de indicadores

## AUTOR

Diego Sebastián Arévalo Delgado, Universidad Internacional de La Rioja, Logroño (España)

## FECHA

Julio 2026

## PALABRAS CLAVE

gestión de inventario, control de stock, Spring Boot, Angular, arquitectura hexagonal, JWT, pymes

---

## RESUMEN

Este artículo describe el diseño e implementación de un prototipo funcional de sistema centralizado de gestión de inventario orientado a pequeñas y medianas empresas (pymes). La solución aborda problemas críticos como el control manual de existencias, la falta de trazabilidad en los movimientos y la ausencia de visibilidad en tiempo real sobre el estado del inventario. Mediante una metodología iterativa e incremental, se desarrolló un backend basado en Spring Boot 3.5 con arquitectura hexagonal y un frontend organizado como monorepositorio Angular 21. La capa de persistencia utiliza MySQL 8 con migraciones Flyway. Los resultados incluyen 57 pruebas automatizadas que validan la fiabilidad del sistema, más de 40 endpoints REST documentados con OpenAPI, un modelo de control de acceso basado en roles con 24 permisos configurables y notificaciones en tiempo real mediante WebSocket. El prototipo demuestra que es viable integrar capacidades avanzadas de gestión de inventario en una solución de infraestructura mínima, sentando las bases para una futura versión móvil con escaneo de códigos de barras.

---

## I. INTRODUCCIÓN

La gestión de inventario constituye uno de los pilares operativos más críticos para la sostenibilidad y competitividad de las pequeñas y medianas empresas (pymes). Un control deficiente de las existencias se traduce directamente en pérdidas económicas: roturas de stock que interrumpen la cadena de suministro, excesos de inventario que inmovilizan capital de trabajo, y errores en los registros que generan discrepancias entre el stock físico y el contable. A pesar de su importancia estratégica, una proporción significativa de pymes continúa operando con métodos rudimentarios como hojas de cálculo, registros en papel o sistemas aislados sin capacidad de integración [1].

Los problemas más recurrentes en este contexto incluyen la falta de trazabilidad sobre quién realizó cada movimiento, cuándo se efectuó y bajo qué circunstancias; la imposibilidad de conocer el estado del inventario en tiempo real; la ausencia de alertas tempranas ante niveles bajos de stock; y la carencia de indicadores agregados que faciliten la toma de decisiones gerenciales. Estas deficiencias no solo afectan la eficiencia operativa, sino que comprometen la capacidad de las pymes para responder ágilmente a las demandas del mercado [2].

Frente a este escenario, el presente trabajo de fin de máster propone el diseño e implementación de un prototipo funcional de sistema centralizado de gestión de inventario concebido específicamente para el contexto de las pymes. La solución se materializa en un panel de administración web que permite registrar productos y categorías, controlar el stock mediante movimientos de entrada, salida y devolución, visualizar indicadores agregados en un dashboard, y gestionar usuarios con un modelo de control de acceso basado en roles (RBAC) que distingue 24 permisos configurables.

La arquitectura técnica del sistema se sustenta en cuatro pilares tecnológicos. En el backend, se emplea Spring Boot 3.5 sobre Java 25, organizado bajo los principios de la arquitectura hexagonal (puertos y adaptadores) para garantizar la independencia del dominio frente a los detalles de infraestructura [3]. En el frontend, se adopta Angular 21 estructurado como monorepositorio, con 16 librerías especializadas y dos aplicaciones (web-admin y mobile-app), aprovechando el sistema de Signals para la gestión reactiva del estado. La capa de persistencia reposa sobre MySQL 8 con migraciones versionadas mediante Flyway. La autenticación y autorización se implementan con JSON Web Tokens (JWT) HMAC-SHA256, incluyendo rotación de tokens de refresco [4].

Conviene precisar el alcance académico de este trabajo. El producto resultante es un prototipo funcional, no un producto comercial terminado. El énfasis recae en la integridad arquitectónica, la corrección del modelo de dominio, la completitud funcional de los endpoints REST y la validación mediante pruebas automatizadas. La versión actual implementa completamente el panel de administración web, mientras que el módulo móvil de escaneo —basado en Ionic 8— queda definido como mejora futura, si bien la arquitectura del monorepositorio ya contempla su integración mediante las librerías compartidas.

---

## II. ESTADO DEL ARTE

La evolución de los sistemas de gestión de inventario refleja la trayectoria más amplia de la transformación digital empresarial. En una primera etapa, predominaron los métodos manuales basados en tarjetas de almacén (kardex) y registros contables en papel, cuya principal limitación era la imposibilidad de mantener información actualizada sin un esfuerzo administrativo considerable. La informatización progresiva introdujo las hojas de cálculo como herramienta de transición, pero estas heredaron problemas de integridad referencial, concurrencia y escalabilidad que las hacían inadecuadas para entornos con volúmenes crecientes de transacciones [1].

La segunda etapa, impulsada por la expansión de los sistemas de planificación de recursos empresariales (ERP) en las décadas de 1990 y 2000, trajo consigo módulos de inventario integrados con contabilidad, compras y ventas. Sin embargo, los ERP tradicionales —SAP, Oracle E-Business Suite, Microsoft Dynamics— presentan barreras de adopción significativas para las pymes: costos de licenciamiento elevados, curvas de aprendizaje pronunciadas, requerimientos de infraestructura especializada y procesos de implantación que pueden extenderse por meses [5]. Esta brecha entre la necesidad funcional y la accesibilidad económica ha motivado el surgimiento de soluciones alternativas.

La tercera etapa, que define el contexto actual, está marcada por la computación en la nube y la arquitectura de microservicios. Plataformas como Zoho Inventory, TradeGecko (ahora QuickBooks Commerce) y Katana MRP ofrecen gestión de inventario como servicio (SaaS), eliminando la carga de infraestructura y reduciendo los costos iniciales. No obstante, estas soluciones operan bajo modelos de suscripción recurrente que pueden resultar onerosos a largo plazo, y frecuentemente imponen límites artificiales en el número de usuarios, productos o transacciones según el plan contratado. Adicionalmente, el alojamiento externo de los datos suscita preocupaciones legítimas sobre soberanía de la información y dependencia del proveedor [6].

En el ámbito de las tecnologías de identificación, los códigos de barras unidimensionales (UPC/EAN) y bidimensionales (QR) se han consolidado como el estándar de facto para la captura automatizada de datos en almacenes. Su integración con plataformas centralizadas permite reducir drásticamente los errores de digitación manual y acelerar los procesos de recepción, despacho y conteo cíclico. La adopción de dispositivos móviles —smartphones y tablets— como terminales de captura ha democratizado el acceso a esta tecnología, eliminando la necesidad de escáneres industriales dedicados [7]. En este sentido, frameworks como Ionic posibilitan el desarrollo de aplicaciones híbridas que acceden a la cámara del dispositivo para decodificar códigos de barras, integrando los datos capturados con el backend mediante APIs REST.

Los dashboards de indicadores constituyen otro componente relevante en la gestión moderna de inventario. La literatura sobre inteligencia de negocios identifica un conjunto de indicadores clave de rendimiento (KPI) específicos para el dominio logístico: rotación de inventario, precisión del inventario, nivel de servicio (fill rate), días de inventario disponible, y valor del inventario inmovilizado [8]. La presentación visual de estos indicadores mediante gráficos de barras, líneas de tendencia y tablas de alertas permite a los responsables de operaciones detectar desviaciones tempranamente y fundamentar decisiones en datos objetivos.

En materia de seguridad y control de acceso, el modelo de control de acceso basado en roles (RBAC) propuesto por Sandhu et al. [9] sigue siendo el paradigma predominante en aplicaciones empresariales. Su premisa fundamental —los permisos se asignan a roles, y los roles se asignan a usuarios— proporciona un equilibrio entre simplicidad administrativa y granularidad de control. En el contexto de las pymes, donde un mismo empleado puede desempeñar múltiples funciones, la capacidad de asignar permisos temporales que expiran automáticamente añade una capa de flexibilidad operativa sin comprometer la seguridad [9].

Diversos trabajos académicos han abordado la problemática de la gestión de inventario desde perspectivas complementarias. Investigaciones recientes han explorado la aplicación de algoritmos de predicción de demanda basados en machine learning para optimizar los niveles de reposición [10]; otros estudios han propuesto arquitecturas de microservicios para sistemas de inventario distribuidos geográficamente. Sin embargo, la mayoría de estas propuestas asumen contextos empresariales de gran escala o requieren infraestructuras de cómputo especializadas que las pymes difícilmente pueden costear.

La brecha de investigación que motiva el presente trabajo se sitúa precisamente en esta intersección: existe una necesidad insatisfecha de soluciones de gestión de inventario que integren control de stock en tiempo real, dashboard de indicadores, control de acceso basado en roles y captura móvil de datos, todo ello sobre una arquitectura técnica moderna pero desplegable con infraestructura mínima. El prototipo que aquí se describe aspira a demostrar que dicha integración es técnicamente viable utilizando exclusivamente tecnologías de código abierto y patrones arquitectónicos consolidados.

---

## III. OBJETIVOS Y METODOLOGÍA

### Objetivos

El objetivo general de este trabajo de fin de máster consiste en diseñar e implementar un prototipo funcional de sistema centralizado de gestión de inventario para pequeñas y medianas empresas, que integre control de stock, dashboard de indicadores, control de acceso basado en roles y arquitectura preparada para un futuro módulo móvil de escaneo.

Para alcanzar este objetivo general, se desglosan los siguientes objetivos específicos:

1. Analizar la problemática de la gestión de inventario en el contexto de las pymes, identificando las carencias más frecuentes en los procesos actuales de control de existencias.

2. Identificar y documentar los requisitos funcionales y no funcionales del sistema, estableciendo criterios claros de aceptación para cada funcionalidad.

3. Delimitar el alcance del proyecto mediante la definición de un producto mínimo viable (MVP) que concentre las capacidades esenciales del sistema.

4. Diseñar una arquitectura cliente-servidor basada en el patrón de puertos y adaptadores (hexagonal) que garantice la independencia de la lógica de negocio frente a los detalles de implementación.

5. Seleccionar un conjunto de tecnologías libres y de código abierto que minimicen los costos de licenciamiento y maximicen la portabilidad del sistema.

6. Desarrollar una API REST completa para las operaciones de autenticación, gestión de productos, categorías, inventario, usuarios, roles y dashboard de indicadores.

7. Implementar un panel de administración web que consuma la API REST y ofrezca una interfaz de usuario funcional para todas las operaciones del sistema.

8. Definir la arquitectura del módulo móvil de escaneo de códigos de barras como mejora futura, asegurando que el monorepositorio y las librerías compartidas faciliten su integración posterior.

9. Diseñar e implementar un modelo de control de acceso basado en roles (RBAC) con permisos configurables y permisos temporales que expiren automáticamente.

10. Incorporar trazabilidad básica en todos los movimientos de inventario, registrando qué usuario realizó cada operación, qué tipo de movimiento se efectuó y en qué momento.

11. Desarrollar un dashboard con indicadores esenciales de inventario, incluyendo filtros por rango temporal y alertas visuales de stock bajo.

12. Validar el prototipo mediante pruebas automatizadas unitarias y de integración que verifiquen la corrección funcional y la fiabilidad del sistema.

### Metodología

La metodología adoptada para el desarrollo del prototipo combina un enfoque iterativo e incremental con principios de desarrollo guiado por pruebas (TDD). Esta combinación permite obtener realimentación temprana sobre la corrección del diseño, reducir el riesgo de defectos acumulados y facilitar la refactorización continua sin degradar la calidad del código [11].

El proceso de construcción siguió una secuencia modular. En primer lugar, se implementó el módulo de autenticación y autorización, por constituir la base transversal sobre la que se asientan el resto de funcionalidades. Posteriormente, se desarrollaron de forma incremental los módulos de productos, categorías, inventario y dashboard, cada uno con su correspondiente batería de pruebas automatizadas. Finalmente, se integraron las capacidades de notificación en tiempo real mediante WebSocket.

En el backend, se aplicó estrictamente la arquitectura hexagonal (puertos y adaptadores). Esto implicó definir el modelo de dominio y los puertos de servicio en el núcleo de la aplicación, completamente aislados de los detalles de infraestructura (controladores REST, repositorios JPA, configuraciones de seguridad). Esta separación facilitó la escritura de pruebas unitarias centradas exclusivamente en la lógica de negocio, sin dependencia de la base de datos ni del contenedor web.

En el frontend, se adoptó la estructura de monorepositorio Angular, con una separación en capas claramente definida: contratos de API (interfaces TypeScript), clientes HTTP tipados, almacenes de estado (stores) con Signals, fachadas como punto único de acceso desde los componentes, y páginas como unidades de presentación. Esta arquitectura en capas garantiza que los cambios en la API del backend requieran únicamente actualizar la librería de contratos, propagándose de forma controlada hacia las capas superiores a través de los clientes tipados.

El control de versiones se gestionó mediante Git, con el repositorio alojado en GitHub. La estrategia de ramificación siguió un modelo simplificado con ramas de funcionalidad (feature branches) que convergían en la rama principal (main) mediante solicitudes de incorporación de cambios (pull requests). Cada incorporación disparaba la ejecución de la suite de pruebas automatizadas como mecanismo de verificación continua.

---

## IV. CONTRIBUCIÓN

### 4.1 Backend (Arquitectura Hexagonal)

El backend del sistema se desarrolló con Spring Boot 3.5 sobre Java 25, utilizando Maven como herramienta de construcción y gestión de dependencias. La piedra angular del diseño es la arquitectura hexagonal, también conocida como arquitectura de puertos y adaptadores, propuesta por Alistair Cockburn [3]. Esta decisión arquitectónica responde a la necesidad de garantizar la mantenibilidad a largo plazo del sistema y facilitar la sustitución de componentes de infraestructura sin impacto en la lógica de negocio.

La estructura de paquetes del proyecto refleja fielmente los principios de la arquitectura hexagonal. En el núcleo del dominio (`domain`) residen las entidades JPA —Product, Category, InventoryMovement, User, Role, Permission y RefreshToken— junto con las enumeraciones que modelan conceptos del negocio: MovementType (INBOUND, OUTBOUND, RETURN), MovementStatus (PENDING, CONFIRMED, CANCELLED) y TokenType (ACCESS, REFRESH). Las entidades emplean identificadores duales: un `Long id` interno para las relaciones de base de datos y un `String publicId` en formato UUID para la exposición en la API, evitando así la divulgación de información secuencial sobre el volumen de registros.

La capa de aplicación (`application`) contiene los casos de uso y los puertos (interfaces) que definen los contratos de los servicios. Cada módulo funcional —auth, users, roles, permissions, products, categories, inventory, dashboard, realtime, shared— implementa sus servicios en esta capa, orquestando las operaciones del dominio sin acoplarse a ningún detalle de infraestructura. Los diez módulos comparten una estructura interna homogénea: cada uno contiene un servicio de aplicación que implementa la lógica de negocio, un conjunto de DTOs para la transferencia de datos entre capas, y excepciones de dominio específicas cuando corresponde.

La capa de infraestructura (`infrastructure`) alberga los adaptadores concretos: controladores REST anotados con `@RestController`, repositorios JPA que extienden `JpaRepository`, configuraciones de seguridad (SecurityConfig, JwtProvider, JwtAuthenticationFilter), y configuraciones de WebSocket (WebSocketConfig). Esta separación estricta entre el núcleo y los adaptadores permite, por ejemplo, migrar de JPA a otro ORM o sustituir el mecanismo de autenticación sin modificar una sola línea de la lógica de negocio.

El diseño incorpora varios patrones arquitectónicos complementarios. Para las consultas complejas con múltiples filtros opcionales —como la búsqueda de productos por nombre, categoría y rango de stock— se implementó el patrón Specification de Spring Data JPA, que permite componer predicados dinámicos de forma declarativa. Las operaciones de lectura y escritura se mantienen segregadas (CQRS-lite), con DTOs diferenciados para comandos (CreateProductRequest, UpdateInventoryMovementRequest) y consultas (ProductResponse, InventoryMovementResponse). El patrón de publicación-suscripción, implementado mediante STOMP sobre WebSocket, permite notificar eventos de dominio —actualizaciones de stock, alertas de stock bajo— a los clientes conectados sin necesidad de sondeo periódico.

### 4.2 Modelo de Base de Datos

El modelo de datos relacional comprende siete entidades principales, dos tablas de unión para relaciones muchos a muchos y tres enumeraciones mapeadas como cadenas en la base de datos.

Las entidades principales son: **User** (con atributos como username, email, password codificado con BCrypt, estado de activación, y relaciones con roles y permisos), **Role** (nombre, descripción, jerarquía, y colecciones de permisos y usuarios), **Permission** (nombre según la enumeración PermissionName, descripción, y relaciones con roles y usuarios), **Product** (nombre, descripción, SKU, precio, cantidad en stock, stock mínimo para alertas, y referencia a Category), **Category** (nombre, descripción, y colección de productos), **InventoryMovement** (tipo de movimiento, cantidad, motivo, estado, usuario responsable, producto afectado y marcas de tiempo), y **RefreshToken** (token, usuario propietario, fecha de expiración y estado de revocación).

Las tablas de unión —`user_roles`, `role_permissions` y `user_permissions`— materializan las relaciones muchos a muchos entre usuarios, roles y permisos. Esta estructura permite que un usuario pueda tener permisos tanto heredados a través de sus roles como asignados directamente, proporcionando la flexibilidad que demanda el modelo RBAC con permisos temporales.

Las enumeraciones del dominio son: **PermissionName** (24 valores que cubren las operaciones CRUD para cada recurso: USER_CREATE, USER_READ, USER_UPDATE, USER_DELETE, y análogamente para PRODUCT, CATEGORY, INVENTORY, ROLE, PERMISSION, más DASHBOARD_READ y DASHBOARD_VIEW), **MovementType** (INBOUND, OUTBOUND, RETURN) y **MovementStatus** (PENDING, CONFIRMED, CANCELLED).

La gestión del esquema de base de datos se realiza mediante Flyway, con seis migraciones versionadas (V1 a V6) que documentan la evolución incremental del modelo. La primera migración (V1) crea las tablas de usuarios, roles y permisos junto con sus tablas de unión. La segunda (V2) incorpora las tablas de productos y categorías. La migración V3 añade la tabla de movimientos de inventario con sus restricciones de integridad referencial. La V4 introduce la tabla de tokens de refresco. Las migraciones V5 y V6 insertan los datos iniciales: los tres roles predefinidos (ADMIN, OPERATOR, VIEWER), los 24 permisos del sistema y las asociaciones entre roles y permisos.

### 4.3 API REST

La API REST del sistema expone más de 40 endpoints organizados en nueve controladores: AuthController, UserController, RoleController, PermissionController, ProductController, CategoryController, InventoryController, DashboardController y WebSocketEventController.

Todos los endpoints de consulta que retornan colecciones implementan paginación estandarizada mediante la clase genérica `PageResponse<T>`. Esta envoltura incluye el contenido paginado (`List<T>`), el número total de elementos, el total de páginas, la página actual y el tamaño de página. Los parámetros de paginación —número de página (base cero) y tamaño— se reciben como parámetros de consulta opcionales con valores predeterminados (página 0, tamaño 20). Esta estandarización facilita el consumo de la API desde el frontend y garantiza un comportamiento consistente en todos los recursos.

Las operaciones siguen las convenciones REST: `GET /api/v1/{resource}` para listados paginados, `GET /api/v1/{resource}/{publicId}` para obtención de recursos individuales, `POST /api/v1/{resource}` para creación, `PUT /api/v1/{resource}/{publicId}` para actualización completa, `PATCH /api/v1/{resource}/{publicId}` para actualizaciones parciales y `DELETE /api/v1/{resource}/{publicId}` para eliminación lógica. El controlador de inventario añade endpoints específicos: `POST /api/v1/inventory/movements` para registrar movimientos, `PATCH /api/v1/inventory/movements/{publicId}/confirm` para confirmar (aplicando el cambio de stock) y `PATCH /api/v1/inventory/movements/{publicId}/cancel` para cancelar.

El manejo global de errores se centraliza en `GlobalExceptionHandler`, una clase anotada con `@RestControllerAdvice` que intercepta las excepciones lanzadas desde cualquier controlador y las traduce a respuestas HTTP estructuradas mediante `ErrorResponse`. Esta última incluye el código de estado HTTP, un mensaje descriptivo, una lista de errores de validación cuando corresponde y una marca de tiempo. Las excepciones del dominio —ResourceNotFoundException, InsufficientStockException, DuplicateResourceException, InvalidMovementStatusException— se mapean a códigos HTTP específicos (404, 409, 422) y se complementan con mensajes descriptivos en español.

La documentación de la API se genera automáticamente mediante SpringDoc OpenAPI, accesible a través de Swagger UI en la ruta `/api/v1/swagger-ui.html`. Cada controlador, endpoint, parámetro y modelo de datos incluye anotaciones que enriquecen la documentación interactiva.

### 4.4 Autenticación y Autorización

El subsistema de seguridad del prototipo se sustenta en JSON Web Tokens (JWT) con firma HMAC-SHA256, conforme a la especificación RFC 7519 [4]. El esquema de autenticación opera con dos tipos de token: un token de acceso con vigencia de quince minutos, que se adjunta como encabezado `Authorization: Bearer {token}` en cada petición a recursos protegidos, y un token de refresco con vigencia de siete días, utilizado exclusivamente para obtener nuevos tokens de acceso sin exigir al usuario que reintroduzca sus credenciales.

El mecanismo de rotación de tokens de refresco constituye una medida de seguridad adicional: cada vez que se utiliza un token de refresco para obtener un nuevo par de tokens, el token de refresco anterior se invalida y se genera uno nuevo. Si un token de refresco previamente invalidado vuelve a utilizarse —escenario indicativo de una posible sustracción del token— se invalidan todos los tokens de refresco activos del usuario, forzando una nueva autenticación con credenciales.

En el frontend, el `AuthInterceptor` —una implementación del interceptor HTTP de Angular— gestiona de forma transparente el ciclo de vida de los tokens. Antes de cada petición saliente, verifica la vigencia del token de acceso; si está próximo a expirar, activa un proceso de refresco silencioso. Para evitar múltiples peticiones concurrentes de refresco cuando varias llamadas a la API detectan simultáneamente la expiración del token, el interceptor implementa un mecanismo de desduplicación: la primera petición que requiere refresco inicia el proceso, mientras que las peticiones subsiguientes esperan a que se complete sin lanzar nuevas solicitudes al endpoint de refresco.

El control de acceso se implementa mediante el modelo RBAC con 24 permisos atómicos, agrupados en tres roles predefinidos. El rol **ADMIN** posee todos los permisos y constituye el perfil de superusuario. El rol **OPERATOR** incluye permisos de lectura y creación para productos, categorías e inventario, además de acceso al dashboard. El rol **VIEWER** únicamente dispone de permisos de lectura sobre todos los recursos y acceso al dashboard. Esta granularidad permite que las pymes configuren perfiles adaptados a su estructura organizativa real.

Una característica distintiva del modelo de autorización implementado es la figura de los permisos temporales. Un usuario con rol básico puede recibir permisos adicionales con una fecha de expiración definida, tras la cual el permiso se revoca automáticamente sin intervención administrativa. Este mecanismo resulta particularmente útil para cubrir ausencias temporales, delegar responsabilidades durante vacaciones o habilitar accesos excepcionales con un límite temporal predefinido.

En la capa de presentación del frontend, el `PermissionGuard` —un guardián de rutas de Angular— verifica antes de activar cada ruta si el usuario autenticado posee los permisos requeridos. Se implementaron métodos de fábrica (`PermissionGuard.requires()`, `PermissionGuard.requiresAny()`) que permiten declarar las condiciones de acceso directamente en la configuración de rutas, mejorando la legibilidad y reduciendo la duplicación de lógica de autorización.

### 4.5 Frontend

El frontend del sistema se organiza como un monorepositorio Angular 21 que alberga 16 librerías y 2 aplicaciones. Esta estructura, habilitada por el sistema de espacios de trabajo de Angular CLI (pero sin depender de Nx), permite compartir código entre el panel de administración web y la futura aplicación móvil, maximizando la reutilización y garantizando la coherencia entre ambas plataformas.

Las librerías del monorepositorio se organizan en una arquitectura por capas que refleja la dirección de las dependencias. En la base se sitúa **api-contracts**, que contiene exclusivamente interfaces TypeScript (DTOs) sin ninguna dependencia de Angular; su propósito es definir los tipos de datos que transitan entre el backend y el frontend. Sobre esta capa se construye **api-client**, que proporciona servicios HTTP tipados —uno por cada controlador del backend— que encapsulan las llamadas a los endpoints REST y devuelven observables con los tipos definidos en api-contracts.

La capa intermedia alberga las librerías de dominio de funcionalidad (feature stores): **auth**, **users**, **roles**, **permissions**, **products**, **categories**, **inventory** y **dashboard**. Cada una de estas librerías contiene un almacén de estado (store) implementado con Signals —la primitiva reactiva introducida en Angular 16 y consolidada como estándar a partir de Angular 18—, una fachada (facade) que expone métodos y señales computadas para el consumo desde componentes, y el cliente API correspondiente en su capa de infraestructura.

Las librerías transversales incluyen **shared** (componentes de paginación, mapeo de errores, notificaciones toast), **core** (servicios de infraestructura), **realtime** (cliente STOMP/SockJS para comunicación bidireccional con el backend), **i18n** (configuración de ngx-translate con 13 archivos JSON por cada uno de los 2 idiomas soportados: español e inglés), **ui** (componentes visuales reutilizables como tablas, formularios y diálogos de confirmación) y **testing** (stubs y utilidades para pruebas unitarias).

Todas las librerías y aplicaciones utilizan componentes standalone (independientes), eliminando la necesidad de NgModules y simplificando la composición de la interfaz. La carga diferida (lazy loading) se configura a nivel de ruta para minimizar el tamaño del paquete inicial. El estilo visual se implementa con SCSS siguiendo las convenciones de Material Design.

La capa de presentación en las aplicaciones contiene páginas y componentes organizados por funcionalidad. La aplicación **web-admin** incluye páginas para la gestión de productos (listado, creación, edición), categorías, movimientos de inventario (registro, historial, confirmación), usuarios, roles, permisos y el dashboard de indicadores. Cada página se compone de componentes reutilizables de la librería ui y consume datos exclusivamente a través de las fachadas de las librerías de dominio, nunca mediante llamadas directas a HttpClient.

### 4.6 Gestión de Inventario

El módulo de gestión de inventario constituye el núcleo funcional del sistema. Su modelo de dominio gira en torno al concepto de movimiento de inventario (`InventoryMovement`), que representa cualquier operación que afecte los niveles de stock de un producto. Cada movimiento se caracteriza por el producto al que se aplica, el tipo de operación (entrada, salida o devolución), la cantidad implicada, el motivo que justifica la operación, el usuario responsable y un estado que refleja su posición en el ciclo de vida.

El ciclo de vida de un movimiento transita por tres estados. Inicialmente, todo movimiento se registra en estado **PENDING** (pendiente), lo que significa que ha sido registrado en el sistema pero aún no ha impactado el stock del producto. Desde este estado, el movimiento puede ser **CONFIRMED** (confirmado), momento en el cual se aplican las reglas de negocio correspondientes al tipo de movimiento y se actualiza la cantidad en stock del producto. Alternativamente, un movimiento pendiente puede ser **CANCELLED** (cancelado), lo que lo descarta sin afectar el inventario. Esta máquina de estados impide que un movimiento confirmado pueda ser posteriormente cancelado, preservando la integridad de la trazabilidad.

Las reglas de stock dependen del tipo de movimiento. Para un movimiento **INBOUND** (entrada), la cantidad especificada se suma al stock actual del producto. Para un movimiento **OUTBOUND** (salida), se verifica previamente que la cantidad solicitada no exceda el stock disponible; si la verificación falla, se lanza una excepción `InsufficientStockException` que impide la confirmación. Para un movimiento **RETURN** (devolución), la cantidad se suma al stock, de forma análoga a una entrada, pero con una semántica de negocio diferenciada que permite un tratamiento contable específico en futuras iteraciones del sistema.

Cada cambio en el stock de un producto activa la emisión de dos tipos de eventos a través del canal WebSocket: un evento `STOCK_UPDATE` que notifica a todos los clientes conectados el nuevo nivel de stock del producto afectado, y, cuando corresponde, un evento `LOW_STOCK_ALERT` que se dispara si el stock resultante desciende por debajo del umbral mínimo configurado para ese producto. Estos eventos permiten que el dashboard del frontend refleje los cambios en tiempo real sin necesidad de que el usuario refresque manualmente la página.

La trazabilidad queda garantizada por los atributos `createdBy` (usuario que registró el movimiento), `createdAt` (fecha y hora de registro) y `confirmedBy`/`confirmedAt` (usuario y momento de confirmación), que responden a las preguntas fundamentales de toda auditoría de inventario: quién hizo qué y cuándo.

### 4.7 Dashboard

El dashboard de indicadores proporciona una vista agregada del estado del inventario, orientada a facilitar la toma de decisiones operativas y gerenciales. La pantalla presenta seis métricas cuantitativas, cada una representada mediante una tarjeta visual con el valor numérico destacado y una variación porcentual respecto al período anterior.

Las métricas implementadas son: **total de productos** registrados en el catálogo, **productos con stock bajo** (aquellos cuya cantidad actual es inferior o igual al umbral mínimo configurado), **valor total del inventario** (calculado como la sumatoria del producto entre cantidad en stock y precio unitario de cada artículo), **movimientos del período** (cantidad total de movimientos de inventario registrados en el rango temporal seleccionado), **entradas del período** (movimientos de tipo INBOUND) y **salidas del período** (movimientos de tipo OUTBOUND).

Las seis métricas aceptan un filtro de rango temporal configurable mediante un selector en la parte superior del dashboard con cuatro opciones predefinidas: últimas 24 horas, últimos 7 días, últimos 30 días y últimos 90 días. Al cambiar el rango temporal, todas las métricas dinámicas —movimientos, entradas y salidas— se recalculan automáticamente mediante nuevas consultas al backend, mientras que las métricas estáticas —total de productos y valor del inventario— permanecen invariantes.

Complementando las métricas agregadas, el dashboard incluye una tabla de alertas que lista todos los productos cuyo stock se encuentra en nivel bajo o agotado, ordenados por criticidad (stock actual de menor a mayor). Para cada producto en alerta, la tabla muestra el nombre, el SKU, la cantidad actual, el umbral mínimo configurado y un indicador visual (código de color) que señala la severidad de la situación.

---

## V. RESULTADOS

### 5.1 Resultados de Pruebas

La validación del prototipo se realizó mediante una suite de 57 pruebas automatizadas que cubren tanto pruebas unitarias de servicios como pruebas de integración de extremo a extremo. Las pruebas unitarias verifican la corrección de la lógica de negocio de forma aislada, utilizando mocks de repositorios y dependencias externas. Las pruebas de integración validan la interacción entre capas, incluyendo la base de datos, el contenedor web y los filtros de seguridad.

La tabla 1 resume la distribución de pruebas por módulo del backend:

**Tabla 1. Resumen de pruebas automatizadas por módulo**

| Módulo | Tipo de prueba | Cantidad | Estado |
|--------|---------------|----------|--------|
| AuthServiceTest | Unitaria | 14 | Todas pasan |
| AuthIntegrationTest | Integración | 11 | Todas pasan |
| InventoryServiceTest | Unitaria | 14 | Todas pasan |
| InventoryIntegrationTest | Integración | 8 | Todas pasan |
| StockServiceImplTest | Unitaria | 10 | Todas pasan |
| **Total** | — | **57** | **100% exitoso** |

Las pruebas unitarias de AuthService cubren escenarios como: autenticación exitosa con credenciales válidas, rechazo de credenciales inválidas, generación de tokens de acceso y refresco, refresco exitoso con token válido, rechazo de token de refresco expirado, revocación de tokens tras detección de token reutilizado, registro de nuevo usuario con codificación BCrypt de la contraseña, y asignación de roles por defecto.

Las pruebas unitarias de InventoryService y StockServiceImpl verifican el núcleo de la lógica de inventario: registro de movimientos de entrada, salida y devolución; confirmación de movimiento con actualización correcta del stock; rechazo de salida cuando la cantidad excede el stock disponible; imposibilidad de confirmar un movimiento ya confirmado; cancelación de movimiento pendiente sin afectar el stock; y cálculo correcto del valor del inventario y la detección de productos con stock bajo.

Las pruebas de integración validan flujos completos que atraviesan todas las capas. Entre los escenarios clave verificados se encuentran los siguientes:

**Tabla 2. Escenarios de prueba clave**

| ID | Escenario | Resultado esperado | Resultado obtenido | Estado |
|----|-----------|-------------------|-------------------|--------|
| A1 | Login con credenciales válidas | 200 OK, tokens en respuesta | 200 OK, access_token y refresh_token | ✓ |
| A2 | Login con credenciales inválidas | 401 Unauthorized | 401, mensaje de error descriptivo | ✓ |
| A3 | Acceso a recurso protegido sin token | 401 Unauthorized | 401, acceso denegado | ✓ |
| A4 | Acceso con token expirado y refresco | Nuevo access_token generado | 200 OK, request original completada | ✓ |
| I1 | Registrar entrada de 50 unidades | Movimiento PENDING, stock sin cambios | PENDING, stock = stock anterior | ✓ |
| I2 | Confirmar entrada de 50 unidades | Stock incrementado en 50 | Stock = stock_anterior + 50 | ✓ |
| I3 | Registrar salida de 1000 u. (stock=10) | 409 Conflict, InsufficientStockException | 409, "Stock insuficiente" | ✓ |
| I4 | Confirmar salida de 5 unidades (stock=10) | Stock reducido a 5 | Stock = 5 | ✓ |
| I5 | Cancelar movimiento PENDING | Movimiento CANCELLED, stock sin cambios | CANCELLED, stock invariante | ✓ |

### 5.2 Validación Funcional

La validación funcional del sistema se llevó a cabo mediante la ejecución sistemática de los flujos de trabajo principales, verificando que cada operación produjera el resultado esperado tanto en el backend como en la interfaz de usuario.

Se confirmó el funcionamiento correcto de todas las operaciones CRUD para los recursos de productos, categorías, usuarios y roles. La creación de un nuevo producto con sus atributos obligatorios —nombre, SKU único, precio, stock inicial, stock mínimo y categoría— se reflejó inmediatamente en el listado paginado y en los detalles del producto. La edición de atributos se aplicó correctamente, preservando los campos no modificados. La eliminación lógica inhabilitó el producto para nuevas operaciones sin perder su trazabilidad histórica.

El flujo completo de autenticación fue validado en su totalidad: inicio de sesión con credenciales correctas, redirección al panel de administración, acceso a recursos protegidos con el token de acceso, refresco silencioso al expirar el token, y cierre de sesión con invalidación del token de refresco. La interfaz de usuario reflejó correctamente el estado de autenticación, mostrando y ocultando elementos del menú según el perfil del usuario.

El ciclo de vida del inventario se validó registrando movimientos de cada tipo y verificando los cambios de stock resultantes. Se confirmó que el sistema rechaza correctamente las salidas que exceden el stock disponible, que impide modificar movimientos confirmados y que registra adecuadamente la trazabilidad (usuario, fecha, motivo) en cada operación.

El sistema de permisos demostró el comportamiento esperado: usuarios con diferentes roles visualizaron diferentes opciones en el menú de navegación y recibieron respuestas de acceso denegado (403 Forbidden) al intentar acceder a operaciones no autorizadas. Los permisos temporales se aplicaron correctamente, otorgando acceso durante el período de vigencia y revocándolo automáticamente al expirar.

El dashboard actualizó sus métricas correctamente al cambiar el rango temporal, y la tabla de alertas reflejó en tiempo real los cambios de stock producidos por las operaciones de inventario, gracias a la recepción de eventos WebSocket por parte del frontend.

### 5.3 Rendimiento de la API

Se realizaron mediciones del tiempo de respuesta de los endpoints principales en un entorno de desarrollo local. Los endpoints de autenticación —login, refresh, registro— registraron tiempos promedio de respuesta del orden de 200 ms, incluyendo el costo computacional de la codificación BCrypt y la generación de tokens JWT. Los endpoints CRUD de productos, categorías y usuarios presentaron tiempos de respuesta promedio cercanos a 150 ms. Los endpoints del dashboard, que implican consultas de agregación sobre la tabla de movimientos con filtros por rango de fechas, registraron tiempos promedio de aproximadamente 300 ms. Estos valores, obtenidos sin optimización de índices avanzada ni caché de segundo nivel, se consideran aceptables para el contexto de uso previsto.

---

## VI. DISCUSIÓN

Los resultados obtenidos permiten afirmar que el prototipo integra exitosamente las capacidades clave requeridas para la gestión de inventario en el contexto de las pymes: control de stock con trazabilidad, acceso multiusuario con permisos granulares, visualización de indicadores y comunicación en tiempo real. La combinación de una API REST documentada con OpenAPI y un frontend Angular con arquitectura de monorepositorio proporciona una base técnica sólida y extensible.

La adopción de la arquitectura hexagonal en el backend demostró ser una decisión acertada desde la perspectiva de la mantenibilidad. La separación estricta entre el dominio y la infraestructura permitió que las pruebas unitarias se ejecutaran rápidamente, sin necesidad de levantar un contenedor de base de datos o un servidor web. Durante el desarrollo, la adición de nuevos endpoints y módulos funcionales siguió un patrón consistente: definir el puerto en la capa de aplicación, implementar la lógica de negocio, escribir las pruebas unitarias, implementar el adaptador REST con su controlador y, finalmente, validar con pruebas de integración. Esta secuencia, alineada con los principios de TDD, resultó en una cobertura de pruebas satisfactoria y en una tasa baja de defectos en etapas avanzadas del desarrollo.

En el frente del frontend, el monorepositorio Angular demostró su valor como mecanismo de reutilización de código. Las 16 librerías, organizadas en capas con dependencias unidireccionales, permitieron que tanto la aplicación web-admin actual como la futura aplicación mobile-app compartieran los contratos de API, los clientes HTTP tipados, las stores de estado y las fachadas de acceso a datos. Esta arquitectura minimiza la duplicación de lógica entre plataformas y garantiza que cualquier cambio en el backend, reflejado en la librería api-contracts, se propague de forma controlada y verificable hacia ambas aplicaciones.

No obstante, el trabajo presenta limitaciones que es necesario reconocer. La más significativa es que la aplicación móvil de escaneo de códigos de barras —concebida desde el inicio como un componente relevante de la solución— no fue implementada en su totalidad. Si bien la arquitectura del monorepositorio está preparada para integrarla, la funcionalidad de captura y decodificación de códigos QR mediante la cámara del dispositivo queda como trabajo futuro. Tampoco se implementaron mecanismos de sincronización offline que permitan operar el módulo móvil en entornos sin conectividad, una característica demandada en almacenes con cobertura de red limitada. Las capacidades analíticas, si bien cubren los indicadores esenciales de inventario, no incluyen algoritmos de predicción de demanda ni optimización de puntos de reposición que podrían añadir valor estratégico para las pymes.

En comparación con propuestas académicas similares, el presente trabajo se distingue por la integración de tecnologías web modernas (Spring Boot 3.5, Angular 21, WebSocket) con patrones arquitectónicos consolidados (hexagonal, CQRS-lite, Specification) en una solución orientada específicamente al segmento de las pymes. Mientras que otros estudios se centran en aspectos particulares —como la predicción de demanda o la optimización de rutas de picking—, este trabajo aborda el problema desde una perspectiva holística: un sistema completo que cubre desde la autenticación hasta el dashboard, con un énfasis deliberado en la calidad arquitectónica y la validación mediante pruebas.

El valor del trabajo para las pymes reside en la demostración de que es viable implementar un sistema de gestión de inventario con capacidades avanzadas —control de acceso granular, trazabilidad completa, notificaciones en tiempo real, dashboard de indicadores— utilizando exclusivamente tecnologías de código abierto y una infraestructura de despliegue modesta. Para la comunidad académica, el trabajo aporta un caso de estudio documentado de aplicación de arquitectura hexagonal y monorepositorio Angular en el dominio específico de la gestión de inventario, contribuyendo al cuerpo de conocimiento sobre la aplicabilidad de estos patrones en contextos empresariales de escala reducida.

---

## VII. CONCLUSIONES

El presente trabajo de fin de máster ha alcanzado satisfactoriamente el objetivo general propuesto: diseñar e implementar un prototipo funcional de sistema centralizado de gestión de inventario para pymes. De los doce objetivos específicos planteados, once fueron cumplidos en su totalidad y uno —la implementación del módulo móvil de escaneo— queda definido como línea de trabajo futuro, si bien la arquitectura del sistema ya contempla su integración.

La arquitectura hexagonal aplicada en el backend y la estructura de monorepositorio del frontend Angular demostraron ser una combinación técnicamente acertada. La primera garantiza la independencia del dominio y facilita el testing; la segunda maximiza la reutilización de código entre las aplicaciones web y móvil, reduciendo el esfuerzo de desarrollo y mantenimiento. Los 57 casos de prueba automatizados, con un 100% de éxito, validan la fiabilidad del sistema y constituyen una red de seguridad para futuras iteraciones.

El modelo de control de acceso basado en roles, con 24 permisos configurables y la figura de permisos temporales, proporciona la flexibilidad operativa que demandan las pymes, donde las responsabilidades del personal pueden variar con frecuencia. La trazabilidad incorporada en cada movimiento de inventario —registrando quién, qué y cuándo— satisface los requisitos básicos de auditoría y rinde cuentas.

El prototipo presentado constituye una base viable sobre la que construir una solución extendida de gestión de inventario. Las líneas de trabajo futuro incluyen: (1) completar la aplicación móvil con escaneo de códigos de barras mediante Ionic 8, aprovechando las librerías compartidas del monorepositorio; (2) implementar mecanismos de sincronización offline que permitan operar el módulo móvil sin conectividad y reconciliar datos al recuperar la red; (3) incorporar capacidades de analítica avanzada, incluyendo predicción de demanda, optimización de puntos de reposición y reportes exportables en formatos estándar; (4) añadir soporte multiempresa (multi-tenant) que permita a un proveedor de servicios alojar múltiples instancias independientes; y (5) desarrollar conectores de integración con sistemas ERP y plataformas de comercio electrónico para automatizar la sincronización de catálogos y niveles de stock.

---

## REFERENCIAS

[1] A. Cockburn, "Hexagonal Architecture (Ports and Adapters)," 2005. [Online]. Available: https://alistair.cockburn.us/hexagonal-architecture/

[2] M. Fowler, *Patterns of Enterprise Application Architecture*. Boston: Addison-Wesley, 2002.

[3] E. Evans, *Domain-Driven Design: Tackling Complexity in the Heart of Software*. Boston: Addison-Wesley, 2004.

[4] M. Jones, J. Bradley, and N. Sakimura, "JSON Web Token (JWT)," RFC 7519, IETF, 2015.

[5] R. S. Sandhu, E. J. Coyne, H. L. Feinstein, and C. E. Youman, "Role-based access control models," *Computer*, vol. 29, no. 2, pp. 38-47, 1996.

[6] Spring Team, "Spring Boot Reference Documentation 3.5.x," 2024. [Online]. Available: https://docs.spring.io/spring-boot/docs/current/reference/html/

[7] Angular Team, "Angular Documentation v21," 2024. [Online]. Available: https://angular.dev/

[8] K. Beck, *Test-Driven Development: By Example*. Boston: Addison-Wesley, 2003.

[9] R. C. Martin, *Clean Architecture: A Craftsman's Guide to Software Structure and Design*. Boston: Prentice Hall, 2017.

[10] S. Newman, *Building Microservices: Designing Fine-Grained Systems*, 2nd ed. Sebastopol: O'Reilly Media, 2021.

---
