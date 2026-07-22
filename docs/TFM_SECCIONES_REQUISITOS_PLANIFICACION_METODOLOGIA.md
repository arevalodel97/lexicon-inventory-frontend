# 4.1.1. IDENTIFICACIÓN DE REQUISITOS

La identificación de requisitos constituye la primera fase del desarrollo del sistema Lexicon Inventory y tiene como propósito establecer, de manera precisa y verificable, las capacidades que el prototipo debe satisfacer para responder a la problemática de gestión de inventario en pequeñas y medianas empresas (pymes). Esta sección se organiza en siete apartados que abordan el contexto de uso del sistema, los actores involucrados, los requisitos funcionales que delimitan las operaciones implementadas, los requisitos no funcionales que condicionan las decisiones técnicas, la selección de tecnologías que materializa dichas decisiones, el alcance del proyecto —con una distinción explícita entre lo incluido y lo excluido en el prototipo— y, finalmente, el perfil organizativo bajo el cual se ejecutó el desarrollo. Cada elemento aquí documentado es trazable a los objetivos específicos del trabajo y a las evidencias de cumplimiento presentadas en secciones posteriores de esta memoria.

## 4.1.1.1. Contexto de uso del sistema

El sistema Lexicon Inventory está concebido para ser utilizado por pequeñas y medianas empresas que requieren administrar su inventario de manera centralizada, con trazabilidad completa sobre los movimientos de mercancía y un control de acceso que distinga los distintos perfiles de usuario que interactúan con la plataforma. El escenario de uso típico contempla un equipo de trabajo que accede al sistema a través de un panel de administración web, ejecutado desde un navegador en un equipo de escritorio o portátil conectado a la red local de la empresa o, alternativamente, desplegado en un servidor accesible de forma remota.

La dinámica operativa prevista es la siguiente: un administrador del sistema configura los productos, las categorías, los usuarios y los roles; un operador de almacén registra los movimientos de inventario —entradas de mercancía, salidas por venta o consumo interno, y devoluciones— a través de los formularios del panel web; y un supervisor o gerente consulta el dashboard de indicadores para monitorear el estado agregado del inventario y detectar situaciones de stock bajo que requieran acciones correctivas. Todos los perfiles comparten la misma plataforma web, diferenciándose únicamente en las operaciones que el sistema les autoriza en función de los permisos asociados a su rol.

Es importante subrayar que, en el estado actual del prototipo, la interacción con el sistema se realiza exclusivamente a través del panel de administración web. No obstante, la arquitectura del proyecto contempla como mejora futura el desarrollo de una aplicación móvil complementaria, basada en Ionic, que permitiría a los operarios registrar movimientos de inventario directamente desde un dispositivo móvil en el almacén, aprovechando la cámara para la lectura de códigos de barras. Esta funcionalidad móvil no forma parte del prototipo entregado y se describe en esta sección únicamente a efectos de contextualizar la visión completa del sistema y justificar ciertas decisiones arquitectónicas —como la organización en monorepositorio del frontend— que fueron adoptadas para facilitar su incorporación en iteraciones posteriores.

## 4.1.1.2. Actores del sistema

Los actores que interactúan con el sistema Lexicon Inventory se definen a partir de los perfiles de usuario que el modelo de control de acceso basado en roles (RBAC) implementa. Cada actor representa un conjunto de responsabilidades y privilegios dentro del flujo de trabajo del inventario. Se identifican cuatro actores:

- **Administrador (ADMIN):** es el perfil con mayor nivel de privilegios dentro del sistema. Tiene la capacidad de gestionar usuarios —creación, edición, asignación de roles, concesión de permisos temporales, activación y desactivación—, administrar roles y permisos, configurar el catálogo de productos y categorías, registrar y confirmar movimientos de inventario, y acceder al dashboard de indicadores. Dispone de los 24 permisos definidos en el sistema, lo que le confiere acceso irrestricto a todas las funcionalidades del panel de administración web. Este perfil corresponde típicamente al propietario de la pyme, al gerente general o al responsable de sistemas.

- **Operador de inventario (OPERATOR):** es el perfil encargado de la operación diaria del almacén. Puede consultar el catálogo de productos y categorías, registrar movimientos de inventario de tipo entrada (INBOUND), salida (OUTBOUND) y devolución (RETURN), confirmar o cancelar los movimientos registrados, y consultar el dashboard de indicadores. Dispone de 7 permisos. Este perfil no puede administrar usuarios, roles, permisos ni modificar la configuración de productos y categorías. Corresponde al personal de almacén que ejecuta las operaciones de recepción, despacho y control de existencias.

- **Supervisor / Visualizador (VIEWER):** es el perfil de solo lectura. Puede consultar el catálogo de productos, categorías, movimientos de inventario y el dashboard de indicadores, pero no puede crear, modificar ni eliminar ningún recurso del sistema. Dispone de 4 permisos. Este perfil está orientado a supervisores, auditores o personal externo que requiere visibilidad sobre el estado del inventario sin capacidad de alterarlo.

- **Usuario no autenticado:** representa a cualquier persona que accede al sistema sin haberse identificado. Sus capacidades se limitan a las pantallas de inicio de sesión y registro. No tiene acceso a ningún recurso protegido del sistema.

Es pertinente señalar que, a diferencia de lo contemplado en la visión a largo plazo del proyecto, el prototipo actual no incluye un actor de tipo «operario móvil» con funcionalidades específicas de escaneo. La totalidad de las operaciones de inventario se realizan desde el panel de administración web, siendo la aplicación móvil un desarrollo previsto para el futuro.

## 4.1.1.3. Requisitos funcionales

Los requisitos funcionales describen las capacidades concretas que el prototipo implementa, organizadas por módulo funcional. Cada requisito se identifica con un código único (RF-XX) que facilita su trazabilidad con los objetivos específicos del trabajo y con las pruebas de validación documentadas en secciones posteriores.

### Módulo de autenticación y autorización

- **RF-01 — Inicio de sesión.** El sistema debe permitir que un usuario registrado inicie sesión proporcionando su nombre de usuario y contraseña. Como respuesta, el sistema emitirá un token de acceso JWT con vigencia de 15 minutos y un token de refresco con vigencia de 7 días, junto con la información del perfil del usuario —identificador público, nombre de usuario, roles y permisos—.

- **RF-02 — Registro de usuario.** El sistema debe permitir el registro de nuevos usuarios mediante un formulario público que recoja nombre de usuario, correo electrónico, contraseña, nombre y apellido. El usuario creado recibirá automáticamente el rol VIEWER.

- **RF-03 — Renovación de tokens.** El sistema debe proporcionar un endpoint de refresco de tokens que, a partir de un token de refresco válido, emita un nuevo par de tokens de acceso y refresco, invalidando el token de refresco anterior (rotación de tokens).

- **RF-04 — Cierre de sesión.** El sistema debe permitir que un usuario autenticado cierre su sesión, invalidando su token de refresco en el servidor.

- **RF-05 — Cambio de contraseña.** El sistema debe permitir que un usuario autenticado modifique su contraseña, requiriendo la contraseña actual como verificación.

- **RF-06 — Protección de endpoints.** Todo endpoint REST que gestione recursos protegidos debe exigir un token de acceso JWT válido en la cabecera HTTP `Authorization: Bearer <token>`. Las peticiones sin token, con token expirado o con token manipulado deben ser rechazadas con código de estado HTTP 401.

- **RF-07 — Control de acceso basado en roles.** Cada endpoint REST debe verificar que el usuario autenticado posea los permisos requeridos para la operación solicitada. Las peticiones de usuarios sin los permisos necesarios deben ser rechazadas con código de estado HTTP 403.

- **RF-08 — Permisos temporales.** El sistema debe permitir a los administradores conceder permisos adicionales a un usuario con una vigencia temporal definida por fechas de inicio y fin. Transcurrido el período de vigencia, el permiso debe dejar de ser efectivo sin requerir intervención manual.

### Módulo de gestión de productos

- **RF-09 — Listado de productos.** El sistema debe proporcionar un listado paginado de productos con capacidad de filtrado por nombre, código de barras, categoría y estado de activación. El listado debe reflejar, para cada producto, su stock actual junto con los datos identificativos básicos.

- **RF-10 — Consulta de producto.** El sistema debe permitir la consulta detallada de un producto específico a partir de su identificador público UUID, mostrando todos sus atributos incluyendo la categoría asociada, el stock actual y el umbral de stock mínimo.

- **RF-11 — Búsqueda por código de barras.** El sistema debe ofrecer un endpoint específico para localizar un producto a partir de su código de barras.

- **RF-12 — Creación de producto.** El sistema debe permitir la creación de un nuevo producto con los siguientes campos: nombre, SKU, código de barras, descripción, categoría, unidad de medida, precio unitario, stock inicial y stock mínimo. Todos los campos obligatorios deben ser validados, rechazándose duplicados de SKU o código de barras.

- **RF-13 — Edición de producto.** El sistema debe permitir la modificación de los atributos de un producto existente, preservando sus identificadores y su trazabilidad histórica.

- **RF-14 — Activación / desactivación de producto.** El sistema debe permitir activar o desactivar un producto sin eliminarlo físicamente de la base de datos, inhabilitándolo para nuevas operaciones de inventario mientras permanezca desactivado.

### Módulo de gestión de categorías

- **RF-15 — Listado de categorías.** El sistema debe proporcionar un listado paginado de categorías con filtrado por nombre y estado de activación, incluyendo el conteo de productos asociados a cada categoría.

- **RF-16 — Consulta de categoría.** El sistema debe permitir la consulta detallada de una categoría específica por su identificador público UUID.

- **RF-17 — Creación de categoría.** El sistema debe permitir la creación de una nueva categoría con nombre y descripción. El nombre debe ser único.

- **RF-18 — Edición de categoría.** El sistema debe permitir la modificación del nombre y la descripción de una categoría existente.

- **RF-19 — Activación / desactivación de categoría.** El sistema debe permitir activar o desactivar una categoría, inhabilitándola para la asignación a nuevos productos.

### Módulo de gestión de inventario

- **RF-20 — Registro de movimiento de inventario.** El sistema debe permitir el registro de movimientos de inventario especificando el producto, el tipo de movimiento —entrada (INBOUND), salida (OUTBOUND) o devolución (RETURN)—, la cantidad, el precio unitario, un número de referencia y notas adicionales. Todo movimiento debe crearse en estado PENDIENTE (PENDING), sin afectar el stock del producto en el momento del registro.

- **RF-21 — Confirmación de movimiento.** El sistema debe permitir la confirmación de un movimiento en estado PENDIENTE, aplicando en ese momento la afectación correspondiente sobre el stock del producto: incremento para entradas y devoluciones, decremento para salidas. En el caso de una salida cuya cantidad supere el stock disponible, el sistema debe rechazar la confirmación con un error de stock insuficiente. La transición de PENDIENTE a CONFIRMADO es irreversible.

- **RF-22 — Cancelación de movimiento.** El sistema debe permitir la cancelación de un movimiento en estado PENDIENTE, descartándolo sin afectar el stock del producto. La transición de PENDIENTE a CANCELADO es irreversible. No se puede cancelar un movimiento que ya fue confirmado ni uno que ya fue cancelado previamente.

- **RF-23 — Listado de movimientos.** El sistema debe proporcionar un listado paginado de movimientos de inventario con filtros combinables: producto, tipo de movimiento, estado y rango de fechas. Los resultados deben incluir la trazabilidad completa: quién registró el movimiento, quién lo confirmó o canceló, y las fechas correspondientes.

- **RF-24 — Consulta de movimiento.** El sistema debe permitir la consulta detallada de un movimiento específico por su identificador público UUID.

### Módulo de gestión de usuarios

- **RF-25 — Listado de usuarios.** El sistema debe proporcionar un listado paginado de usuarios con filtros por nombre de usuario, correo electrónico, estado de activación y rol.

- **RF-26 — Consulta de usuario.** El sistema debe permitir la consulta detallada de un usuario por su identificador público UUID, incluyendo los roles asignados y los permisos temporales activos.

- **RF-27 — Creación de usuario.** El sistema debe permitir que un administrador cree nuevos usuarios con asignación directa de roles, sin requerir el flujo de registro público.

- **RF-28 — Edición de usuario.** El sistema debe permitir la modificación de los datos personales de un usuario —nombre, apellido, correo electrónico—.

- **RF-29 — Asignación de roles.** El sistema debe permitir la asignación y modificación de los roles asociados a un usuario. La asignación de roles reemplaza completamente la configuración anterior.

- **RF-30 — Concesión de permisos temporales.** El sistema debe permitir conceder permisos temporales a un usuario, con fecha de inicio, fecha de fin y motivo.

- **RF-31 — Revocación de permisos temporales.** El sistema debe permitir revocar manualmente un permiso temporal antes de su fecha de expiración.

- **RF-32 — Activación / desactivación de usuario.** El sistema debe permitir activar o desactivar un usuario, inhabilitándolo para el inicio de sesión mientras permanezca desactivado.

### Módulo de gestión de roles

- **RF-33 — Listado de roles.** El sistema debe proporcionar un listado paginado de roles con su descripción y el número de usuarios que los tienen asignados.

- **RF-34 — Consulta de rol.** El sistema debe permitir la consulta detallada de un rol por su identificador público UUID, incluyendo la lista de permisos asociados.

- **RF-35 — Creación de rol.** El sistema debe permitir la creación de nuevos roles con un nombre, una descripción y un conjunto de permisos seleccionados del catálogo de 24 permisos disponibles.

- **RF-36 — Edición de rol.** El sistema debe permitir la modificación de la descripción y del conjunto de permisos de un rol existente.

### Módulo de permisos

- **RF-37 — Listado de permisos.** El sistema debe proporcionar un listado paginado de lectura del catálogo completo de 24 permisos, con su nombre y descripción. Este módulo es de solo lectura; los permisos del sistema están predefinidos y no pueden ser creados ni eliminados por los usuarios.

### Módulo de dashboard

- **RF-38 — Indicadores agregados.** El sistema debe proporcionar un endpoint de resumen que devuelva las siguientes seis métricas del inventario: número total de productos, número de productos activos, número de productos con stock bajo, número total de categorías, valor monetario de los movimientos del período y valor total del inventario actual.

- **RF-39 — Filtro por rango temporal.** El dashboard debe admitir un parámetro opcional de rango temporal con cuatro valores predefinidos —24 horas, 7 días, 30 días y 90 días— que limite el cálculo de las métricas dinámicas al período seleccionado.

- **RF-40 — Alertas de stock bajo.** El sistema debe proporcionar un endpoint específico que liste los productos cuyo stock actual sea inferior o igual al umbral mínimo configurado, ordenados por criticidad.

### Módulo de internacionalización

- **RF-41 — Soporte multilingüe.** El panel de administración web debe ofrecer su interfaz en dos idiomas: español (es-CO) como idioma por defecto e inglés (en-US) como idioma alternativo. El usuario debe poder cambiar de idioma en cualquier momento mediante un selector en la barra de navegación, y la preferencia debe persistir entre sesiones.

## 4.1.1.4. Requisitos no funcionales

Los requisitos no funcionales establecen las cualidades que el sistema debe exhibir, condicionando las decisiones técnicas y arquitectónicas adoptadas durante el desarrollo. Se agrupan en cinco categorías que cubren los aspectos tecnológicos, de mantenibilidad, de despliegue, de usabilidad y de seguridad.

### Tecnologías libres y de código abierto

- **RNF-01.** El sistema debe construirse exclusivamente con tecnologías de código abierto y libres de costos de licenciamiento. Esta restricción responde al perfil del usuario objetivo —pymes con recursos limitados— y garantiza que el prototipo pueda ser desplegado, modificado y extendido sin incurrir en costos recurrentes de suscripción ni dependencia de proveedores externos. Todas las dependencias del backend (Spring Boot, Spring Security, Spring Data JPA, Flyway, MySQL Connector, JUnit, Mockito) y del frontend (Angular, Angular Material, ngx-translate, STOMP.js, SockJS) cumplen con este criterio.

### Arquitectura modular y mantenible

- **RNF-02.** El backend debe implementar el patrón de arquitectura hexagonal (puertos y adaptadores), aislando el núcleo del dominio de los detalles de infraestructura como HTTP, persistencia en base de datos y mecanismos de autenticación. Esta separación garantiza que los cambios en la tecnología de infraestructura —por ejemplo, migrar de MySQL a PostgreSQL— no afecten la lógica de negocio.

- **RNF-03.** El frontend debe organizarse como un monorepositorio Angular CLI multi-proyecto, con separación estricta entre librerías de dominio, aplicación, infraestructura y presentación. Cada dominio funcional —productos, categorías, inventario, usuarios, roles, permisos, dashboard, autenticación— debe residir en su propia librería, con dependencias unidireccionales y tipado exhaustivo proporcionado por una librería de contratos de API compartida.

- **RNF-04.** Tanto el backend como el frontend deben seguir una organización consistente basada en contextos funcionales (bounded contexts), de modo que la adición de nuevas funcionalidades siga un patrón predecible sin requerir la reestructuración de los módulos existentes.

### Despliegue local y en red

- **RNF-05.** El sistema debe ser desplegable en una infraestructura modesta: un único servidor con soporte para Java 25 y MySQL 8, sin dependencia de servicios en la nube, orquestadores de contenedores ni arquitecturas distribuidas complejas. El panel de administración web debe servirse como contenido estático y ser accesible desde cualquier navegador moderno en la red local.

- **RNF-06.** El esquema de base de datos debe gestionarse mediante migraciones versionadas (Flyway), permitiendo reproducir el estado completo de la base de datos en cualquier entorno a partir de los scripts de migración.

### Usabilidad

- **RNF-07.** La interfaz del panel de administración web debe implementar los principios de Material Design, ofreciendo una experiencia visual consistente, profesional y predecible. La disposición de los elementos, la navegación y los patrones de interacción deben resultar familiares para usuarios con experiencia básica en aplicaciones web empresariales.

- **RNF-08.** El sistema debe poder ser utilizado sin requerir formación especializada ni documentación extensa, más allá de un conocimiento básico de los conceptos de gestión de inventario. Las operaciones frecuentes —registro de movimientos, confirmación, consulta de stock— deben ser accesibles en un número reducido de pasos.

- **RNF-09.** El panel de administración web debe ser responsivo, adaptándose a diferentes tamaños de pantalla de escritorio y tableta. No se exige, para el prototipo actual, adaptación a pantallas de teléfono móvil, dado que esta función corresponde a la futura aplicación móvil.

### Seguridad

- **RNF-10.** Toda comunicación entre el frontend y el backend que involucre datos sensibles —credenciales, tokens, información de usuarios— debe realizarse sobre HTTP con la posibilidad de ser configurada sobre HTTPS en el entorno de producción. En el prototipo de desarrollo, la comunicación se realiza sobre HTTP.

- **RNF-11.** Las contraseñas de los usuarios deben almacenarse exclusivamente en forma de hash, utilizando el algoritmo BCrypt, sin que en ningún momento se almacene o transmita la contraseña en texto plano.

- **RNF-12.** El sistema debe garantizar la trazabilidad de todas las operaciones de inventario, registrando para cada movimiento el usuario que lo creó, el usuario que lo confirmó o canceló, y las marcas de tiempo correspondientes. Este registro de auditoría debe ser inmutable: una vez confirmado o cancelado un movimiento, su estado y sus metadatos no pueden ser modificados.

- **RNF-13.** El sistema debe implementar rotación de tokens de refresco: cada vez que se utiliza un token de refresco, este debe ser invalidado y reemplazado por uno nuevo, limitando la ventana de vulnerabilidad en caso de sustracción del token.

## 4.1.1.5. Selección de tecnologías

La selección de tecnologías para Lexicon Inventory se fundamenta en los requisitos no funcionales definidos en el apartado anterior, con énfasis en el uso exclusivo de herramientas de código abierto, la adecuación al perfil de desarrollo individual y la capacidad de las tecnologías elegidas para soportar los patrones arquitectónicos adoptados. A continuación se describen las tecnologías que efectivamente se utilizaron en la construcción del prototipo, junto con la justificación de cada elección.

### Backend

- **Java 25 y Spring Boot 3.5.** El backend se desarrolló sobre la plataforma Java en su versión 25, utilizando Spring Boot 3.5 como marco de aplicación. Spring Boot fue seleccionado por su ecosistema maduro de módulos para desarrollo web —Spring MVC—, seguridad —Spring Security—, persistencia —Spring Data JPA— y pruebas —Spring Boot Test—, que en conjunto cubren la totalidad de las necesidades de infraestructura del proyecto sin requerir dependencias externas adicionales. Java, por su parte, ofrece tipado estático fuerte, un modelo de concurrencia robusto y una amplia disponibilidad de documentación y soporte comunitario, factores relevantes para un proyecto desarrollado por un único autor.

- **Maven.** La construcción y gestión de dependencias del backend se realiza con Apache Maven, aprovechando su modelo declarativo de configuración (`pom.xml`), su integración con plugins de calidad de código —JaCoCo para cobertura, Surefire para pruebas— y su compatibilidad nativa con el ecosistema Spring Boot a través del `spring-boot-maven-plugin`.

- **MySQL 8 y Flyway.** La capa de persistencia utiliza MySQL 8 como sistema gestor de base de datos relacional. MySQL fue elegido por su condición de estándar de facto en el segmento de las pymes, su facilidad de instalación y administración, y su compatibilidad con JPA/Hibernate. La evolución del esquema de base de datos se gestiona mediante Flyway, con seis migraciones versionadas (V1 a V6) que documentan la creación incremental de tablas y la inserción de datos semilla.

- **JWT con HMAC-SHA256.** La autenticación y autorización se implementan mediante JSON Web Tokens firmados con el algoritmo HMAC-SHA256. JWT fue seleccionado por su naturaleza sin estado, que elimina la necesidad de almacenar sesiones en el servidor y simplifica el escalado horizontal. El esquema de dos tokens —acceso de 15 minutos y refresco de 7 días— y la rotación de tokens de refresco añaden capas de seguridad sin sacrificar la experiencia de usuario.

- **JUnit 5, Mockito, AssertJ, MockMvc y H2.** El marco de pruebas combina JUnit 5 como motor de ejecución, Mockito para la creación de dobles de prueba, AssertJ para aserciones fluidas, MockMvc para la simulación de peticiones HTTP en pruebas de integración, y H2 como base de datos embebida en memoria para las pruebas que requieren un contexto de persistencia aislado.

### Frontend

- **Angular 21+ (monorepositorio Angular CLI).** El frontend se construyó con Angular en su versión 21, organizado como un espacio de trabajo multi-proyecto de Angular CLI (sin dependencia de Nx). Angular fue seleccionado por su soporte nativo de TypeScript estricto, su arquitectura basada en componentes y servicios inyectables, y la madurez de su ecosistema de librerías —Angular Material, ngx-translate—. La organización en monorepositorio permite que 16 librerías compartan código de dominio, aplicación e infraestructura entre las aplicaciones del espacio de trabajo, maximizando la reutilización y garantizando la coherencia en el manejo de tipos entre las capas.

- **Signals y standalone components.** La gestión del estado en el frontend se realiza mediante Signals de Angular, en lugar del tradicional RxJS con BehaviorSubject, aprovechando la reactividad fina y la evaluación perezosa que ofrece este mecanismo. Todos los componentes, directivas y pipes se declaran como standalone, eliminando la necesidad de NgModules y simplificando la composición y el árbol de dependencias.

- **Angular Material Design.** La interfaz del panel de administración web se construye con componentes de Angular Material, garantizando consistencia visual, accesibilidad y un aspecto profesional acorde con las expectativas de una aplicación empresarial.

- **ngx-translate.** La internacionalización se implementa mediante la librería ngx-translate, que permite la carga perezosa de archivos JSON de traducción —13 por cada uno de los 2 idiomas soportados— y el cambio de idioma en tiempo de ejecución sin recargar la aplicación.

- **Vitest.** Las pruebas unitarias del frontend se ejecutan con Vitest a través del builder `@angular/build:unit-test`, configurado en cada proyecto del espacio de trabajo.

### Control de versiones

- **Git y GitHub.** El código fuente se gestiona con Git, alojado en un repositorio privado de GitHub. La estrategia de ramificación sigue un modelo simplificado con ramas de funcionalidad que convergen en la rama principal.

### Tecnologías contempladas para el futuro

- **Ionic 8+.** La visión completa del sistema incluye una aplicación móvil desarrollada con Ionic, que permitiría a los operarios registrar movimientos y escanear códigos de barras desde un dispositivo móvil. Si bien esta funcionalidad no está implementada en el prototipo actual, la organización del frontend como monorepositorio y la separación en capas de las librerías —dominio, aplicación e infraestructura— garantizan que el futuro desarrollo de la capa de presentación móvil pueda reutilizar íntegramente las librerías compartidas ya construidas.

## 4.1.1.6. Alcance del proyecto

La definición del alcance constituye un punto de partida fundamental para delimitar las expectativas sobre el prototipo y establecer criterios objetivos de cumplimiento. A continuación, se enumeran las funcionalidades incluidas en el prototipo entregado y, con igual precisión, aquellas que quedan excluidas de la iteración actual.

### Incluido en el prototipo

1. **Panel de administración web (web-admin).** Aplicación SPA con enrutamiento, guards de autenticación y autorización, y 17 componentes de página que cubren todas las operaciones de los módulos de productos, categorías, inventario, usuarios, roles, permisos y dashboard.

2. **API REST backend.** Ocho controladores REST que exponen 41 endpoints bajo la ruta base `/api/v1`, cubriendo las operaciones de autenticación (auth), usuarios, roles, permisos, productos, categorías, inventario y dashboard.

3. **Autenticación JWT completa.** Flujo de login, registro, refresco de tokens con rotación, cierre de sesión y cambio de contraseña. Protección de endpoints con filtros de seguridad y verificación de permisos.

4. **Control de acceso RBAC.** Tres roles predefinidos (ADMIN con 24 permisos, OPERATOR con 7 permisos, VIEWER con 4 permisos). Permisos temporales con vigencia limitada por fechas de inicio y fin. Guards de ruta en el frontend y anotaciones `@PreAuthorize` en el backend.

5. **Gestión de productos.** CRUD completo con búsqueda por código de barras, activación/desactivación, y persistencia de stock actual controlado exclusivamente por movimientos de inventario confirmados.

6. **Gestión de categorías.** CRUD completo con activación/desactivación y conteo de productos asociados.

7. **Gestión de inventario.** Registro de movimientos en estado PENDIENTE con tres tipos (INBOUND, OUTBOUND, RETURN), confirmación con afectación de stock, cancelación, validación de stock suficiente y trazabilidad completa de las operaciones. Máquina de estados con transiciones irreversibles.

8. **Dashboard de indicadores.** Seis métricas agregadas con filtro por rango temporal (24 horas, 7 días, 30 días, 90 días) y tabla de alertas de stock bajo.

9. **Internacionalización.** Soporte completo para español (es-CO) e inglés (en-US) en todos los módulos del panel de administración, con 13 archivos JSON de traducción por idioma y cambio de idioma en tiempo de ejecución.

10. **Comunicación en tiempo real.** Cliente WebSocket con SockJS y STOMP en el frontend, conectado al broker de mensajes del backend, con suscripción a eventos de actualización de stock y alertas de stock bajo.

11. **Pruebas automatizadas.** Cincuenta y siete pruebas: 38 unitarias de backend que cubren los servicios de autenticación, inventario y stock, y 19 de integración que ejercitan los flujos completos de autenticación e inventario a través de la API REST.

12. **Migraciones de base de datos.** Seis migraciones Flyway versionadas (V1 a V6) que documentan y reproducen la evolución completa del esquema relacional.

### Excluido del prototipo (trabajo futuro)

1. **Aplicación móvil con Ionic.** La aplicación `mobile-app` existe en el espacio de trabajo como proyecto configurado, pero no contiene la capa de presentación completa para las funcionalidades de inventario. Su desarrollo se contempla como mejora futura, aprovechando las librerías compartidas ya construidas.

2. **Escaneo de códigos de barras desde dispositivo móvil.** La funcionalidad de captura y decodificación de códigos mediante la cámara no está implementada. Constituye una extensión natural de la futura aplicación móvil.

3. **Facturación electrónica.** El sistema no incluye generación de facturas, comprobantes fiscales ni integración con sistemas de facturación.

4. **Integración con sistemas ERP.** No se implementan conectores para sincronización con plataformas como SAP, Oracle o Microsoft Dynamics.

5. **Soporte multiempresa (multi-tenant).** El prototipo gestiona una única instancia de inventario. La capacidad de alojar múltiples empresas con datos aislados no está contemplada.

6. **Sincronización offline.** La aplicación móvil futura no contará, en esta etapa de planificación, con mecanismos de operación sin conectividad y reconciliación posterior.

7. **Algoritmos de analítica avanzada.** No se incluyen modelos de predicción de demanda, optimización de puntos de reposición ni machine learning aplicado al inventario.

8. **Exportación de reportes.** El dashboard presenta indicadores en pantalla pero no ofrece exportación a formatos como PDF o Excel.

9. **Integración con comercio electrónico.** No hay conectores para sincronizar catálogos y niveles de stock con plataformas de venta en línea.

10. **Notificaciones por correo electrónico.** Las alertas se muestran exclusivamente en el dashboard y a través del canal WebSocket; no se envían notificaciones por correo.

## 4.1.1.7. Organización del proyecto

El desarrollo del prototipo Lexicon Inventory fue realizado por un único autor, Diego Sebastián Arévalo Delgado, en el marco del Trabajo de Fin de Máster del programa de Ingeniería de Software de la Universidad Internacional de La Rioja. Esta condición de autoría individual condicionó tanto la metodología de trabajo como las herramientas de gestión de proyecto empleadas.

La planificación se articuló en torno a una estrategia ligera, sin dependencia de herramientas pesadas de gestión de proyectos. Las tareas se documentaron en listas estructuradas mantenidas junto al repositorio de código, con una granularidad de entre uno y tres días de trabajo por tarea. El progreso se evaluó mediante hitos informales al cierre de cada módulo funcional, sin ceremonias formales de revisión. Esta aproximación, descrita en detalle en la sección 4.2, resultó proporcionada a la escala del proyecto y a la disponibilidad de un único desarrollador.

La comunicación con el director del trabajo se realizó de forma asíncrona, mediante intercambios periódicos de avances y revisiones de los entregables documentales y de código. La documentación técnica —decisiones de arquitectura, contratos de API, guías de convenciones— se elaboró de manera incremental, en paralelo al desarrollo, y se consolidó en el repositorio del proyecto como referencia permanente.

---

# 4.2.2. DESCRIPCIÓN DE LA PLANIFICACIÓN DEL PROYECTO DE DESARROLLO DE SOFTWARE

La planificación del proyecto Lexicon Inventory se concibió como un ejercicio de organización del trabajo de desarrollo de software guiado por dos premisas fundamentales: la naturaleza individual del equipo de desarrollo —un único autor asumiendo la totalidad de los roles del ciclo de vida— y la adopción de un enfoque iterativo e incremental que permitiera obtener realimentación temprana sobre los artefactos construidos. Esta sección describe la estructura temporal del proyecto, la secuencia de fases planificadas y el orden de construcción de los módulos del sistema, así como las herramientas y artefactos de gestión empleados para el seguimiento del progreso.

## Estructura temporal del proyecto

El desarrollo del prototipo se planificó en un horizonte temporal aproximado de cinco meses, distribuidos en cinco fases secuenciales que, sin embargo, admitieron cierto solapamiento en la práctica. Cada fase se definió con un objetivo de salida verificable, que constituía el criterio para declararla concluida y dar paso a la siguiente.

1. **Fase de análisis y especificación de requisitos.** Esta fase inicial, con una duración planificada de aproximadamente tres semanas, se dedicó a la investigación del dominio de gestión de inventario en el contexto de las pymes, la identificación de los actores del sistema, la definición de los requisitos funcionales y no funcionales, y el establecimiento del alcance del prototipo —con la distinción explícita entre lo incluido y lo excluido—. El producto de salida de esta fase fue el documento de especificación de requisitos, cuyos contenidos se reflejan en la sección 4.1.1 de esta memoria.

2. **Fase de diseño arquitectónico.** Con una duración planificada de dos semanas, esta fase se centró en la definición de la arquitectura del sistema a dos niveles: la arquitectura general cliente-servidor de tres capas y la arquitectura interna de cada componente —hexagonal en el backend, basada en capas (dominio, aplicación, infraestructura, presentación) en el frontend—. Durante esta fase se seleccionaron las tecnologías definitivas, se diseñó el modelo de datos relacional y se esbozó la estructura de la API REST. Los productos de salida fueron los diagramas de arquitectura, el diagrama entidad-relación y un primer borrador de los contratos de los endpoints REST.

3. **Fase de implementación.** Constituyó la fase de mayor extensión, con una duración planificada de aproximadamente doce semanas. El desarrollo se organizó en iteraciones de una a dos semanas de duración, cada una orientada a un módulo funcional completo. El orden de implementación de los módulos respondió a una estrategia de construcción por capas de dependencia, que se detalla más adelante en esta misma sección. Cada iteración incluyó las actividades de codificación, escritura de pruebas unitarias y de integración, y validación funcional manual del módulo correspondiente antes de declararlo integrado.

4. **Fase de validación y pruebas.** Esta fase, con una duración planificada de tres semanas, se destinó a la ejecución sistemática de la suite completa de pruebas automatizadas, la validación funcional extremo a extremo de los flujos críticos del sistema, la corrección de defectos detectados y la verificación del cumplimiento de los requisitos frente a los casos de prueba documentados. Los productos de salida fueron el informe de resultados de pruebas —sección 4.1.3 de esta memoria— y la matriz de trazabilidad entre requisitos y casos de prueba.

5. **Fase de documentación y resultados.** Las últimas dos semanas del proyecto se reservaron para la consolidación de la documentación técnica generada durante el desarrollo, la redacción de los capítulos de la memoria del TFM y la preparación de los anexos y artefactos complementarios —artículo de investigación, diagramas, manuales—.

## Orden de construcción de los módulos

La secuencia de construcción de los módulos del sistema se planificó siguiendo una lógica de dependencias técnicas: ningún módulo podía iniciarse hasta que sus dependencias —otros módulos de los que consume servicios o tipos— estuvieran implementadas y verificadas. El orden planificado fue el siguiente:

1. **Módulo de autenticación y autorización.** Por su naturaleza transversal —todos los demás módulos requieren que el usuario esté autenticado y que sus permisos sean verificables—, el módulo de autenticación fue el primero en ser abordado. Se implementó el flujo completo de login, registro, refresco de tokens, cierre de sesión y cambio de contraseña, tanto en el backend (controlador Auth, filtro JWT, proveedor de tokens) como en el frontend (AuthStore, AuthFacade, AuthGuard, PermissionGuard, authInterceptor). Al finalizar esta iteración, el sistema contaba con una barrera de seguridad funcional que protegía todos los endpoints y rutas, aunque estos aún no estuvieran implementados.

2. **Módulo de gestión de usuarios.** Una vez operativo el sistema de autenticación, se abordó la administración de usuarios: listado, creación, edición, asignación de roles, concesión de permisos temporales y activación/desactivación. Este módulo dependía directamente del módulo de autenticación para la protección de sus endpoints y del módulo de roles para la asignación, por lo que se implementó en paralelo con el de roles.

3. **Módulos de productos y categorías.** Los módulos del catálogo se implementaron a continuación, por constituir la base sobre la que opera el módulo de inventario. La gestión de categorías precedió a la de productos, ya que un producto requiere una categoría existente para ser creado. Ambos módulos se completaron con sus operaciones CRUD, búsqueda por código de barras y activación/desactivación.

4. **Módulo de inventario.** El núcleo funcional del sistema se abordó una vez que los módulos de productos, usuarios y autenticación estaban operativos. Se implementó el ciclo de vida completo de los movimientos: registro en estado PENDIENTE, confirmación con afectación de stock, cancelación, validación de stock suficiente y listado con filtros combinables. El servicio de stock (StockServiceImpl) se desarrolló con especial atención a la corrección de la lógica aritmética y al manejo de condiciones de error, dado su impacto directo en la integridad de los datos.

5. **Módulo de dashboard.** El dashboard se implementó en la etapa final del desarrollo, ya que sus consultas de agregación dependen de la existencia de datos en las tablas de productos, categorías y movimientos de inventario. Se implementaron las seis métricas, el filtro por rango temporal y la tabla de alertas de stock bajo.

6. **Internacionalización y refinamiento de la interfaz.** Las tareas de i18n se realizaron de forma incremental a lo largo de todo el desarrollo, pero se consolidaron en una iteración final dedicada a garantizar la cobertura completa de todas las claves de traducción en ambos idiomas y a refinar los aspectos visuales del panel de administración.

Cabe destacar que el backend y el frontend de cada módulo se desarrollaron, en la medida de lo posible, de manera paralela. Una vez definido el contrato de la API REST para un módulo —endpoints, DTOs de petición y respuesta, códigos de error—, el desarrollo del controlador y el servicio en el backend y el desarrollo del cliente HTTP, el store y la página en el frontend podían progresar simultáneamente, validándose la integración al final de cada iteración.

## Herramientas y artefactos de gestión

La gestión del proyecto, adaptada a la escala individual del equipo de desarrollo, se apoyó en un conjunto reducido de herramientas y artefactos:

- **Git y GitHub.** El control de versiones constituyó el eje central de la gestión del proyecto. El repositorio alojado en GitHub actuó simultáneamente como almacén de código, registro histórico de decisiones —a través de los mensajes de commit— y plataforma de seguimiento de tareas —mediante issues etiquetados por módulo y prioridad—. La estrategia de ramificación siguió un modelo simplificado: una rama principal (`main`) que reflejaba el estado estable del prototipo, y ramas de funcionalidad efímeras que se integraban a `main` una vez completada y verificada la funcionalidad correspondiente.

- **Listas de tareas ligeras.** En lugar de utilizar una herramienta de gestión de proyectos como Jira o Trello, se mantuvo una lista plana de tareas en un documento dentro del repositorio, con una granularidad de entre uno y tres días de esfuerzo estimado por tarea. Cada tarea incluía una breve descripción, el módulo al que pertenecía y una indicación de su estado (pendiente, en progreso, completada). Esta aproximación minimalista resultó proporcionada para un proyecto unipersonal, donde la sobrecarga de una herramienta de gestión completa no habría aportado valor proporcional al esfuerzo requerido para mantenerla.

- **Hitos por módulo.** El progreso del proyecto se evaluó mediante hitos informales asociados a la finalización de cada módulo funcional. Al concluir un módulo, se verificaba que todas sus pruebas automatizadas pasaran, que la funcionalidad respondiera a los casos de uso definidos en los requisitos y que la integración con los módulos previamente construidos no presentara regresiones.

- **Documentación técnica incremental.** La documentación del proyecto se elaboró de manera continua y en paralelo al desarrollo. Los artefactos documentales generados incluyen: el documento de decisiones técnicas (DECISIONS.md), que registra las justificaciones de las elecciones arquitectónicas y tecnológicas; el documento de contratos de API (API_CONTRACTS.md), que especifica los endpoints, parámetros y respuestas; las guías de convenciones de código (CODING_STANDARDS.md); la constitución del proyecto (CONSTITUTION.md), que establece las reglas no negociables de calidad; y la documentación de arquitectura del frontend (FRONTEND_ARCHITECTURE.md). Todos estos documentos residen en el repositorio y fueron actualizados a medida que el sistema evolucionaba.

- **Integración de calidad en el flujo de trabajo.** Si bien no se configuró un pipeline de integración continua automatizado en un servidor externo, se establecieron comprobaciones manuales sistemáticas antes de cada integración en la rama principal: compilación exitosa de todos los proyectos del espacio de trabajo Angular, ejecución de la suite de pruebas del backend y verificación de que el panel de administración web arrancaba correctamente.

## Ajustes durante la ejecución

La planificación inicial, como es habitual en proyectos de software, experimentó ajustes durante la ejecución. Los principales desvíos respecto al plan original fueron los siguientes:

- **Extensión de la fase de implementación del módulo de autenticación.** La complejidad del flujo de refresco silencioso de tokens —con deduplicación de peticiones concurrentes— y la configuración de los filtros de seguridad de Spring Security requirieron más tiempo del inicialmente estimado. Este esfuerzo adicional, sin embargo, resultó en una base de seguridad robusta que no requirió retrabajo en iteraciones posteriores.

- **Reducción del alcance de las pruebas del frontend.** Las pruebas unitarias del frontend, inicialmente planificadas con una cobertura más amplia, se limitaron a pruebas de humo (scaffold tests) que verifican la instanciación correcta de los componentes principales de cada librería. Esta decisión se fundamentó en la priorización del esfuerzo hacia la completitud funcional del panel de administración y hacia la cobertura exhaustiva de pruebas en el backend, donde residen las reglas de negocio críticas.

- **Consolidación de las fases de validación y documentación.** En la práctica, la validación funcional y la documentación se realizaron de manera continua a lo largo de todo el desarrollo, en lugar de concentrarse en fases estancas al final del proyecto. Las tablas de casos de prueba se fueron completando a medida que cada módulo alcanzaba su madurez funcional, y los capítulos de la memoria se redactaron en paralelo a las últimas iteraciones de implementación.

---

# 4.3.2. DESCRIPCIÓN DE LA METODOLOGÍA

La metodología adoptada para el desarrollo del prototipo Lexicon Inventory combina un enfoque iterativo e incremental con principios de desarrollo guiado por pruebas (Test-Driven Development, TDD), adaptados a las condiciones particulares de un proyecto de software ejecutado por un único desarrollador. Esta sección describe los fundamentos metodológicos, las prácticas concretas aplicadas durante el ciclo de construcción y los mecanismos de aseguramiento de la calidad que se integraron en el proceso.

## Fundamentos metodológicos

La elección de una metodología iterativa e incremental responde a dos consideraciones principales. En primer lugar, la naturaleza del proyecto —un prototipo funcional cuyos requisitos, si bien estaban definidos en términos generales, requerían un refinamiento progresivo a medida que se profundizaba en el dominio de gestión de inventario— desaconsejaba un enfoque predictivo con una especificación cerrada al inicio. En segundo lugar, el desarrollo individual elimina los costos de coordinación que en equipos grandes justifican ceremonias metodológicas formales, permitiendo un ciclo de realimentación más ágil entre la concepción de una funcionalidad y su implementación verificable.

El enfoque iterativo se materializó en ciclos de desarrollo de una a dos semanas de duración, cada uno focalizado en un módulo funcional completo o en una capacidad transversal —como el interceptor de autenticación del frontend o la configuración de internacionalización—. Cada iteración producía un incremento del sistema que agregaba valor funcional verificable, en lugar de artefactos intermedios sin reflejo directo en el producto. La secuencia de iteraciones siguió el orden de dependencias descrito en la sección 4.2.2: autenticación, usuarios y roles, productos y categorías, inventario, dashboard.

El enfoque incremental, por su parte, se manifestó en la estrategia de construcción por capas dentro de cada módulo. En el backend, la implementación de un módulo típicamente seguía esta secuencia: definición de las entidades de dominio y las enumeraciones asociadas, implementación de los puertos (interfaces) en la capa de aplicación, codificación del servicio con la lógica de negocio, implementación de los repositorios JPA y las migraciones Flyway necesarias, escritura de las pruebas unitarias del servicio, desarrollo del controlador REST y los DTOs, y, finalmente, escritura de las pruebas de integración que validaban el módulo de extremo a extremo. En el frontend, la secuencia análoga era: definición de los tipos en api-contracts, implementación del cliente HTTP en api-client, creación de los stores de señales y las fachadas en la librería de dominio correspondiente, y construcción de las páginas y componentes en la aplicación web-admin.

## Principios de TDD adaptados

El principio central del TDD —escribir la prueba antes que el código que la satisface— se aplicó de manera sistemática en el backend, particularmente en los servicios que encapsulan la lógica de negocio del inventario y la autenticación. El ciclo «rojo-verde-refactor» se siguió en la mayoría de los casos: se escribía una prueba unitaria que definía el comportamiento esperado del método bajo prueba, se ejecutaba para verificar que fallaba (rojo), se implementaba la cantidad mínima de código necesaria para que la prueba pasara (verde), y se refactorizaba el código para mejorar su estructura sin alterar su comportamiento, con la red de seguridad que proporcionaban las pruebas existentes.

En el frontend, la aplicación de TDD fue más limitada y se concentró en las librerías de utilidades compartidas (`shared`) y de pruebas (`testing`), donde las funciones puras —mapeo de errores, transformación de respuestas paginadas, construcción de objetos de prueba— se prestan naturalmente a una especificación mediante pruebas previas. Los stores de señales y las fachadas, al tener una naturaleza más declarativa y depender fuertemente del framework Angular para su instanciación, se verificaron principalmente mediante pruebas de humo (scaffold tests).

Es importante reconocer que la aplicación de TDD no fue dogmática. En situaciones donde el diseño de la solución no estaba suficientemente claro —por ejemplo, la arquitectura del mecanismo de deduplicación de refresco de tokens en el interceptor HTTP—, se optó por un enfoque exploratorio: implementar una primera versión funcional, validarla manualmente y, una vez estabilizado el diseño, retroceder para escribir las pruebas que lo documentaran y protegieran frente a regresiones.

## Desarrollo modular y gestión de dependencias

La metodología se apoyó en tres pilares técnicos que facilitaron el desarrollo modular:

- **Arquitectura hexagonal en el backend.** La estricta separación entre el dominio, la aplicación y la infraestructura permitió desarrollar y probar la lógica de negocio de forma completamente aislada, antes de que existieran los controladores REST o las migraciones de base de datos. Esta independencia aceleró el ciclo de realimentación durante las iteraciones y redujo el acoplamiento entre las decisiones de diseño del dominio y los detalles de implementación.

- **Monorepositorio Angular con separación en librerías.** La organización del frontend en 16 librerías con dependencias unidireccionales hizo posible que cada módulo funcional se desarrollara como una unidad autocontenida, con sus propios tipos, clientes HTTP, stores, fachadas y pruebas, sin interferir con los demás módulos. Las librerías transversales —shared, i18n, ui, core, testing— proporcionaban servicios comunes sin crear dependencias circulares.

- **Contratos de API como fuente de verdad.** La librería `api-contracts`, que contiene exclusivamente interfaces TypeScript que reflejan los DTOs del backend, actuó como contrato vinculante entre ambas plataformas. Cualquier cambio en la API REST requería actualizar primero los tipos en `api-contracts`; el compilador de TypeScript se encargaba de señalar, en tiempo de compilación, todos los puntos del frontend donde el cambio tenía impacto. Este mecanismo eliminó una categoría entera de defectos de integración —discrepancias entre los tipos esperados por el frontend y los realmente enviados por el backend—.

## Aseguramiento de la calidad integrado en el proceso

La calidad del código y del producto se abordó desde tres frentes complementarios, todos ellos integrados en el flujo de trabajo diario del desarrollo:

- **Pruebas automatizadas como red de seguridad.** Cada módulo del backend se acompañó de su correspondiente batería de pruebas unitarias y de integración, ejecutadas localmente por el desarrollador antes de considerar el módulo como terminado. Las 57 pruebas automatizadas —38 unitarias y 19 de integración— constituyen la evidencia objetiva de la corrección funcional del sistema.

- **Verificación funcional manual por cada iteración.** Al finalizar cada iteración, se ejecutaban manualmente los flujos de trabajo del módulo implementado sobre el panel de administración web, verificando que la interfaz respondiera correctamente a los distintos estados —carga, éxito, error, vacío— y que las transiciones entre pantallas fueran coherentes.

- **Convenciones de código documentadas y autoimpuestas.** La constitución del proyecto (CONSTITUTION.md) estableció, desde el inicio, reglas no negociables sobre tipado estricto, i18n obligatoria, separación de capas y gestión del estado. Estas reglas, aunque no se aplicaron mediante herramientas automáticas de linting más allá de las configuraciones estándar de Angular y TypeScript, fueron seguidas de manera disciplinada por el desarrollador y revisadas en cada integración.

## Rol del desarrollador único

La ejecución del proyecto por un único autor implicó que una sola persona asumiera la totalidad de los roles del ciclo de vida del software: analista, arquitecto, desarrollador backend, desarrollador frontend, tester, documentador y gestor del proyecto. Esta concentración de roles, si bien elimina los costos de comunicación y coordinación característicos de los equipos, impone desafíos específicos que la metodología debió contemplar:

- **Sesgo de confirmación en las pruebas.** Cuando la misma persona que escribe el código escribe también las pruebas, existe el riesgo de que las pruebas reflejen la comprensión del desarrollador sobre el código en lugar de verificar el comportamiento esperado desde la perspectiva de los requisitos. Para mitigar este riesgo, las pruebas de integración se diseñaron a partir de los casos de uso documentados en los requisitos funcionales, no a partir de la implementación, y se ejecutaron siempre contra la API REST —la interfaz externa del sistema— en lugar de contra clases internas.

- **Visión de túnel en el diseño.** El trabajo en solitario puede limitar la diversidad de perspectivas sobre las decisiones de diseño. Para contrarrestar esta tendencia, se documentaron explícitamente las decisiones arquitectónicas en DECISIONS.md, incluyendo las alternativas consideradas y las razones de su descarte, como ejercicio de reflexión estructurada que obliga a justificar cada elección.

- **Gestión del alcance.** Sin la presión de un equipo ni la visibilidad de un tablero compartido, la disciplina de no desviarse hacia funcionalidades no planificadas —«gold plating»— recae enteramente en el desarrollador. La lista de exclusiones explícitas del alcance (sección 4.1.1.6) actuó como recordatorio constante de los límites del prototipo.

## Herramientas de soporte metodológico

- **Git.** El control de versiones no solo actuó como repositorio de código, sino como mecanismo de trazabilidad del proceso. Los mensajes de commit, redactados siguiendo una convención de prefijos (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`), proporcionan un registro cronológico de las decisiones de implementación y permiten reconstruir la evolución de cualquier componente del sistema.

- **Pruebas como documentación ejecutable.** Las clases de prueba, particularmente las del backend, se escribieron con un nivel de granularidad y legibilidad tal que pudieran servir como especificación ejecutable de la lógica de negocio. La organización anidada (`@Nested`) de JUnit 5 agrupa los casos de prueba por operación y por escenario, haciendo explícita la intención de cada prueba.

- **Migraciones Flyway como documentación del modelo de datos.** Las seis migraciones versionadas documentan, de manera reproducible, la evolución del esquema relacional, constituyendo un artefacto más fiable que un diagrama entidad-relación estático, ya que son la fuente que efectivamente define el estado de la base de datos.

---

# 4.3.3. EVALUACIÓN DE LA METODOLOGÍA

La presente sección evalúa la idoneidad y efectividad de la metodología descrita en el apartado anterior a la luz de los resultados obtenidos durante el desarrollo del prototipo Lexicon Inventory. La evaluación se estructura en torno a cinco dimensiones: adecuación al contexto del proyecto, efectividad del enfoque iterativo, aplicación del principio de pruebas, gestión de la calidad y limitaciones encontradas. Se cierra con una reflexión sobre las lecciones aprendidas y las mejoras metodológicas recomendadas para proyectos futuros de características similares.

## Adecuación al contexto del proyecto

La metodología iterativa e incremental, combinada con principios de TDD y apoyada en una arquitectura modular, demostró ser adecuada para un proyecto de desarrollo individual con las características de Lexicon Inventory. La escala reducida del equipo —un único desarrollador— y la claridad relativa de los requisitos del dominio de gestión de inventario hicieron que un enfoque ligero, sin las ceremonias formales de metodologías como Scrum, resultara proporcionado y efectivo.

La decisión de no adoptar un marco metodológico completo —con sprints formales, reuniones diarias, revisiones de sprint y retrospectivas— fue acertada en este contexto. La simulación de estos rituales en un equipo unipersonal habría consumido tiempo sin aportar el valor que generan en equipos multidisciplinares, donde la coordinación, la visibilidad compartida y la resolución de bloqueos son necesidades reales. En su lugar, la disciplina personal de mantener listas de tareas actualizadas, documentar decisiones y verificar cada módulo antes de darlo por concluido proporcionó el nivel de estructura necesario sin incurrir en sobrecarga administrativa.

## Efectividad del enfoque iterativo

El desarrollo por iteraciones, cada una orientada a un módulo funcional completo, produjo varios beneficios tangibles durante la ejecución del proyecto:

- **Realimentación temprana.** Al completar el módulo de autenticación en la primera iteración, se obtuvo una validación temprana de decisiones arquitectónicas críticas —el mecanismo de filtros JWT, el interceptor de refresco silencioso, la estructura de guards de ruta— que condicionaban el resto del desarrollo. Esta validación evitó que defectos de diseño en la base de seguridad se propagaran a los módulos posteriores.

- **Integración continua de facto.** Aunque no se configuró un servidor de integración continua, la práctica de integrar cada módulo completo en la rama principal y verificar que no introdujera regresiones en los módulos anteriores —ejecutando la suite completa de pruebas— funcionó como un mecanismo de integración continua manual que detectó varios defectos de interoperabilidad entre módulos. En particular, la adición del módulo de inventario reveló que ciertos supuestos sobre la disponibilidad de permisos en el contexto de seguridad no eran correctos para usuarios con rol OPERATOR, lo que condujo a una corrección temprana en la lógica de evaluación de permisos temporales.

- **Progreso visible y motivación.** La finalización de cada módulo —con sus pruebas en verde y su funcionalidad accesible desde el panel de administración— proporcionó hitos de progreso concretos que mantuvieron la motivación del desarrollador a lo largo de un proyecto de varios meses de duración.

- **Gestión del riesgo técnico.** Al abordar primero los módulos con mayor incertidumbre técnica —autenticación, lógica de stock—, se redujo el riesgo de descubrir tardíamente obstáculos que obligaran a rediseños costosos. La decisión de implementar el dashboard en la etapa final fue acertada, ya que para entonces las tablas de productos, categorías y movimientos contaban con datos suficientes para validar las consultas de agregación.

La principal limitación del enfoque iterativo, en la práctica, fue la dificultad de estimar con precisión la duración de cada iteración. La iteración del módulo de autenticación excedió su duración planificada en aproximadamente un 40%, principalmente debido a la complejidad del mecanismo de deduplicación de refresco de tokens en el frontend. Esta desviación no comprometió el proyecto global porque las iteraciones posteriores —productos, categorías, dashboard— resultaron más breves de lo estimado, compensando el desfase. La experiencia sugiere que, en proyectos individuales, la planificación debe contemplar márgenes de holgura generosos en las primeras iteraciones —donde se toman las decisiones arquitectónicas de mayor impacto— y confiar en que la velocidad aumentará a medida que los patrones de implementación se consolidan.

## Aplicación del principio de pruebas

La adopción de TDD en el backend, aunque no dogmática, produjo resultados cuantificables en términos de calidad y mantenibilidad del código. Los servicios del núcleo de negocio —AuthService, InventoryService, StockServiceImpl— alcanzaron coberturas de instrucciones estimadas superiores al 85%, y las 38 pruebas unitarias que los ejercitan capturaron defectos en etapas tempranas del desarrollo. En particular, la escritura de pruebas para la lógica de stock antes de implementar el controlador REST reveló un caso límite —el comportamiento de la reversión de movimientos— que no estaba contemplado en los requisitos iniciales y que fue incorporado al diseño antes de que existiera código de infraestructura dependiente de esa decisión.

En el frontend, la aplicación de TDD fue más limitada, como se reconoció en la sección anterior. Las pruebas de humo (scaffold tests) cumplieron su propósito de verificar la instanciación correcta de los componentes, pero no ejercitan la lógica de negocio de los stores ni las interacciones con la API. Esta es un área de mejora identificada para futuras iteraciones del proyecto, donde se recomienda priorizar las pruebas unitarias de los stores de señales —que contienen la lógica de transformación de datos entre la API y la interfaz— y las pruebas de los guards de ruta, que implementan reglas de autorización críticas para la seguridad.

La combinación de pruebas unitarias y de integración en el backend resultó particularmente efectiva. Las pruebas unitarias, al aislar cada servicio de sus dependencias, permitieron una ejecución rápida —inferior a 10 segundos para la suite completa de 38 pruebas— que fomentó su ejecución frecuente durante el desarrollo. Las pruebas de integración, más lentas —aproximadamente 30 segundos para las 19 pruebas, debido a la inicialización del contexto de Spring—, se reservaron para la verificación final de cada módulo y para la detección de defectos de integración entre capas que las pruebas unitarias no pueden capturar, como configuraciones incorrectas de seguridad o incongruencias entre los DTOs y las entidades.

## Gestión de la calidad

La calidad del producto final, evaluada a través de los 38 casos de prueba documentados en las tablas de validación —todos ellos con resultado conforme—, sugiere que los mecanismos de aseguramiento de la calidad integrados en la metodología fueron efectivos. La calidad del código, evaluada cualitativamente a través de las convenciones documentadas en CONSTITUTION.md y verificadas mediante las comprobaciones manuales previas a cada integración, se mantuvo consistente a lo largo del proyecto. No se detectaron regresiones graves en módulos previamente estables como consecuencia de la adición de nuevas funcionalidades, lo que indica que la suite de pruebas automatizadas funcionó como una red de seguridad eficaz.

Un factor que contribuyó significativamente a la calidad fue la separación arquitectónica en capas. En el backend, la arquitectura hexagonal impidió que la lógica de negocio se contaminara con detalles de HTTP o de persistencia. En el frontend, la separación entre librerías de dominio, aplicación e infraestructura forzó a que cada cambio en la API del backend se reflejara primero en los tipos de `api-contracts`, propagándose de forma controlada a través de los clientes HTTP tipados hasta las páginas. Esta disciplina arquitectónica, aunque exigente en términos de disciplina personal —es tentador tomar atajos cuando se trabaja en solitario—, demostró su valor cada vez que fue necesario modificar un endpoint o añadir un campo a un DTO: el compilador de TypeScript señaló inmediatamente todos los puntos del frontend afectados por el cambio, eliminando una categoría entera de defectos silenciosos.

## Limitaciones de la metodología

A pesar de los resultados positivos, la metodología presentó limitaciones que es necesario reconocer:

- **Concentración de conocimiento en una sola persona.** Toda la comprensión del sistema —desde las decisiones arquitectónicas hasta los detalles de implementación— reside en el autor. En un escenario de transferencia del proyecto a otro desarrollador o de incorporación de colaboradores, la ausencia de un equipo que comparta el contexto representaría un riesgo significativo. La documentación técnica generada mitiga parcialmente este riesgo, pero no sustituye el conocimiento tácito que se construye durante el desarrollo colaborativo.

- **Sesgo en la validación funcional.** La verificación funcional del panel de administración web fue realizada por la misma persona que lo desarrolló, lo que introduce un sesgo inevitable: el desarrollador conoce el comportamiento esperado y tiende a seguir los caminos de interacción previstos, pasando por alto escenarios de uso no anticipados que un usuario real podría explorar. La validación con usuarios externos —propietarios de pymes, operarios de almacén— habría proporcionado una perspectiva más realista sobre la usabilidad y la completitud funcional del prototipo, pero no fue viable en el marco temporal y logístico del TFM.

- **Cobertura de pruebas asimétrica.** La concentración de las pruebas automatizadas en el backend —57 de 57— deja al frontend sin una red de seguridad equiparable. Si bien esta decisión fue deliberada —la lógica de negocio crítica reside en el backend—, la ausencia de pruebas que verifiquen el comportamiento de los stores, las fachadas y los guards de ruta representa un riesgo para la evolución futura del frontend.

- **Planificación inicial optimista.** La estimación inicial de la duración de las iteraciones, basada en la experiencia previa del autor más que en datos históricos del proyecto —inexistentes al tratarse del primer ciclo—, resultó optimista en las primeras fases. La ausencia de un mecanismo formal de reestimación —como la velocidad del equipo en Scrum— hizo que los ajustes se realizaran de manera reactiva en lugar de anticipatoria.

## Lecciones aprendidas y recomendaciones para futuros proyectos

La experiencia acumulada durante el desarrollo de Lexicon Inventory permite destilar un conjunto de lecciones y recomendaciones aplicables a proyectos futuros de características similares:

1. **La arquitectura modular es una inversión que se amortiza pronto.** El esfuerzo inicial de configurar la arquitectura hexagonal en el backend y el monorepositorio con 16 librerías en el frontend fue considerable, pero se recuperó con creces en las iteraciones posteriores, donde la adición de nuevos módulos siguió un patrón predecible y el riesgo de regresiones fue bajo.

2. **TDD es particularmente valioso en el núcleo de negocio.** La aplicación sistemática de TDD en los servicios de inventario y stock —donde la corrección aritmética y la integridad transaccional son críticas— proporcionó una confianza en el código que las pruebas posteriores a la implementación difícilmente habrían alcanzado. Para módulos con lógica de negocio menos densa —como el dashboard o la gestión de categorías—, un enfoque de pruebas posteriores resultó suficiente.

3. **La documentación ligera pero disciplinada es viable en solitario.** Los documentos DECISIONS.md, CONSTITUTION.md y API_CONTRACTS.md, mantenidos de forma incremental, proporcionaron un andamiaje de calidad sin consumir un tiempo excesivo. La clave fue su integración en el flujo de trabajo diario —documentar una decisión inmediatamente después de tomarla— en lugar de tratarlos como artefactos separados que se relegan para el final del proyecto.

4. **Las pruebas de integración deben diseñarse a partir de los requisitos, no del código.** Los 19 casos de prueba de integración, derivados directamente de los requisitos funcionales, capturaron varios defectos que las pruebas unitarias no habían detectado: configuraciones incorrectas de seguridad, códigos de error inconsistentes y comportamientos inesperados en combinaciones de parámetros de filtrado.

5. **Para proyectos individuales, se recomienda incorporar validación externa temprana.** Aunque el prototipo no fue validado con usuarios reales, la experiencia sugiere que incluso una sesión informal de prueba con un colega o con el director del trabajo habría revelado aspectos de usabilidad y completitud que el desarrollador, inmerso en los detalles de implementación, no percibió. En futuros proyectos, se recomienda planificar al menos una ronda de validación externa al finalizar cada iteración mayor.

6. **La planificación debe contemplar holgura en las primeras iteraciones.** La incertidumbre técnica es máxima al inicio del proyecto, cuando se toman las decisiones arquitectónicas y se establecen los patrones de implementación. Planificar las primeras iteraciones con un margen de holgura del 30-40% sobre la estimación inicial, y reducir progresivamente ese margen en iteraciones posteriores, habría reflejado mejor la realidad observada durante el desarrollo.

En conjunto, la metodología empleada se evalúa como adecuada y efectiva para el contexto específico del proyecto Lexicon Inventory. La combinación de desarrollo iterativo, TDD adaptado, arquitectura modular y documentación continua permitió entregar un prototipo funcional que satisface los requisitos definidos, con un nivel de calidad respaldado por 57 pruebas automatizadas y una arquitectura preparada para su extensión futura. Las limitaciones identificadas —cobertura asimétrica de pruebas, ausencia de validación externa, concentración de conocimiento— no invalidan la metodología, sino que señalan áreas de mejora para la evolución del proyecto más allá del ámbito del TFM.
