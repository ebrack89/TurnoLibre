**DOCUMENTO DE ESPECIFICACIONES DE**

**REQUERIMIENTOS Y ARQUITECTURA DE SOFTWARE**

**Sistema de Reserva de Turnos**

*Gestión de Espacios Comunes --- Quincho y Piscina*

  ----------------------------- -----------------------------------------
  **Versión**                   1.0.0

  **Fecha**                     Febrero 2026

  **Estado**                    Borrador Inicial

  **Clasificación**             Confidencial
  ----------------------------- -----------------------------------------

**1. INTRODUCCIÓN**

**1.1 Propósito del Documento**

El presente documento tiene como objetivo definir los requerimientos
funcionales y no funcionales, la arquitectura del sistema y las
especificaciones técnicas necesarias para el desarrollo de la Aplicación
de Reserva de Turnos para Espacios Comunes. Está dirigido a
desarrolladores, arquitectos de software, testers y stakeholders del
proyecto.

**1.2 Alcance del Sistema**

La aplicación permitirá a los residentes de un complejo habitacional
gestionar las reservas de dos espacios comunes: el Quincho y la Piscina.
El sistema controlará los horarios de ingreso, registrará la entrada de
usuarios, y emitirá notificaciones de aviso de salida mediante correo
electrónico y notificaciones push.

**1.3 Definiciones y Acrónimos**

  -----------------------------------------------------------------------
  **Término /        **Definición**
  Sigla**            
  ------------------ ----------------------------------------------------
  SRAS               Sistema de Reserva y Administración de Espacios

  SRS                Software Requirements Specification (Especificación
                     de Requerimientos)

  UI                 User Interface --- Interfaz de Usuario

  UX                 User Experience --- Experiencia de Usuario

  API                Application Programming Interface

  RLS                Row Level Security --- Seguridad a nivel de fila en
                     Supabase

  SMTP               Simple Mail Transfer Protocol

  OAuth              Protocolo de autorización estándar utilizado por
                     Supabase Auth
  -----------------------------------------------------------------------

**1.4 Referencias**

-   Supabase Documentation --- https://supabase.com/docs

-   Google OAuth 2.0 --- https://developers.google.com/identity

-   Gmail API --- https://developers.google.com/gmail/api

-   WCAG 2.1 --- Web Content Accessibility Guidelines

-   RFC 5321 --- Simple Mail Transfer Protocol

**2. DESCRIPCIÓN GENERAL DEL SISTEMA**

**2.1 Perspectiva del Producto**

El SRAS es una aplicación web moderna, standalone y responsive. No
reemplaza ningún sistema existente; representa una solución digital
nueva para la gestión de turnos de espacios comunes en un edificio o
complejo residencial. El sistema se integrará con Supabase como
plataforma de backend (base de datos, autenticación y almacenamiento) y
con los servidores SMTP de Google para el envío de correos electrónicos
confiables.

**2.2 Funciones Principales**

-   Registro e inicio de sesión de usuarios residentes mediante Supabase
    Auth.

-   Reserva de turnos para el uso del Quincho con rangos horarios
    predefinidos.

-   Reserva de turnos para el uso de la Piscina con regla de
    anticipación de 1 hora y 30 minutos.

-   Registro de ingreso al espacio reservado (check-in) con datos: piso,
    número de departamento y nombre.

-   Aviso de salida mediante correo electrónico y notificación push al
    cumplir el turno.

-   Envío de correo de confirmación al administrador
    (laspiedras297@gmail.com) al realizarse una reserva de Quincho.

-   Panel de administración para visualización de reservas activas.

**2.3 Tipos de Usuarios**

  ------------------------------------------------------------------------
  **Rol**         **Descripción**        **Permisos**
  --------------- ---------------------- ---------------------------------
  Residente       Usuario del complejo   Crear, ver y cancelar sus propias
                  habitacional           reservas; registrar ingreso

  Administrador   Gestor del edificio /  Ver todas las reservas, cancelar
                  complejo               cualquier reserva, acceder a
                                         reportes
  ------------------------------------------------------------------------

**2.4 Restricciones Generales**

-   La aplicación funcionará exclusivamente como aplicación web (no
    nativa móvil), aunque será completamente responsive.

-   El idioma principal de la interfaz será el Español.

-   Las notificaciones por correo se enviarán únicamente a través de los
    servidores SMTP de Google para garantizar la entrega y evitar que
    sean clasificadas como spam.

**3. REQUERIMIENTOS FUNCIONALES**

**3.1 Módulo de Autenticación**

**RF-001: Registro de Usuario**

-   El sistema permitirá a nuevos usuarios registrarse mediante correo
    electrónico y contraseña usando Supabase Auth.

-   El registro solicitará: nombre completo, piso, número de
    departamento, correo electrónico y contraseña.

-   Supabase enviará un correo de verificación antes de activar la
    cuenta.

**RF-002: Inicio de Sesión**

-   El sistema permitirá el inicio de sesión con correo y contraseña.

-   Se ofrecerá inicio de sesión con Google (OAuth 2.0) como
    alternativa.

-   Las sesiones serán gestionadas mediante tokens JWT de Supabase.

**RF-003: Cierre de Sesión y Recuperación de Contraseña**

-   El usuario podrá cerrar sesión en cualquier momento.

-   El sistema ofrecerá recuperación de contraseña mediante correo
    electrónico.

**3.2 Módulo de Reservas --- Piscina**

**RF-010: Visualización de Disponibilidad**

-   El sistema mostrará un calendario o grilla de horarios con los
    turnos disponibles y ocupados de la piscina para los próximos 7
    días.

-   Los turnos ocupados se mostrarán visualmente diferenciados de los
    disponibles.

**RF-011: Regla de Anticipación para Reservar Turno de Piscina**

**La regla principal de reserva para la piscina es la siguiente:**

-   Caso A --- Turno disponible: El usuario puede reservar un turno
    únicamente si faltan 1 hora y 30 minutos o menos para el inicio de
    dicho turno.

-   Caso B --- Turno ocupado: Si el turno que el usuario desea está
    ocupado, podrá reservar el siguiente turno disponible siempre que
    falten 1 hora y 30 minutos o menos para que termine el turno que
    actualmente se encuentra ocupado.

-   El sistema calculará estas condiciones automáticamente en tiempo
    real, habilitando o deshabilitando los botones de reserva según
    corresponda.

**RF-012: Registro de Ingreso --- Piscina**

-   Al momento de realizar la reserva, el sistema solicitará la
    confirmación de: Nombre completo, Piso y Número de departamento
    (pre-cargados desde el perfil del usuario, editables).

-   Se registrará timestamp de ingreso confirmado.

**RF-013: Aviso de Salida --- Piscina**

-   El sistema enviará un correo electrónico y una notificación push al
    usuario cuando su turno esté por vencer (15 minutos antes de
    finalizar) o cuando haya finalizado.

-   El mensaje indicará claramente la hora de finalización del turno.

**3.3 Módulo de Reservas --- Quincho**

**RF-020: Franjas Horarias Predefinidas del Quincho**

Las reservas del quincho se limitarán a los siguientes rangos horarios
predefinidos:

  -----------------------------------------------------------------------
  **Días**                   **Horario de Inicio**  **Horario de Fin**
  -------------------------- ---------------------- ---------------------
  Domingo a Domingo (diurno) 10:00 hs               18:00 hs

  Domingo a Jueves           19:00 hs               01:00 hs (+1 día)
  (nocturno)                                        

  Viernes (nocturno)         19:00 hs               02:00 hs (+1 día)

  Sábado (nocturno)          19:00 hs               04:00 hs (+1 día)
  -----------------------------------------------------------------------

**RF-021: Selección de Fecha y Franja para Quincho**

-   El usuario seleccionará la fecha deseada. El sistema mostrará
    únicamente las franjas horarias disponibles según el día de la
    semana.

-   Un mismo turno de quincho sólo puede ser ocupado por un residente a
    la vez.

-   El usuario no podrá reservar más de 1 turno activo de quincho
    simultáneamente.

**RF-022: Notificación de Reserva de Quincho al Administrador**

-   Al confirmarse una reserva de quincho, el sistema enviará
    automáticamente un correo electrónico de aviso al administrador a la
    dirección: laspiedras297@gmail.com.

-   El correo incluirá: nombre del residente, piso, departamento, fecha
    y franja horaria reservada.

-   El envío se realizará a través de los servidores SMTP de Google
    (Gmail API o Gmail SMTP) para garantizar que el correo no caiga en
    la carpeta de spam.

**RF-023: Registro de Ingreso --- Quincho**

-   Mismo mecanismo que la piscina: nombre, piso y departamento con
    timestamp de ingreso.

**RF-024: Aviso de Salida --- Quincho**

-   El sistema enviará correo electrónico y notificación push al usuario
    30 minutos antes de la finalización del turno y en el momento exacto
    de finalización.

**3.4 Módulo de Administración**

**RF-030: Panel de Reservas**

-   El administrador podrá visualizar todas las reservas activas,
    pasadas y futuras de ambos espacios.

-   El panel incluirá filtros por fecha, espacio (quincho / piscina) y
    estado de la reserva.

**RF-031: Cancelación de Reservas**

-   El administrador podrá cancelar cualquier reserva desde el panel.

-   El residente afectado recibirá una notificación de cancelación por
    correo.

**RF-032: Gestión de Usuarios**

-   El administrador podrá ver el listado de usuarios registrados y
    activar/desactivar cuentas.

**4. REQUERIMIENTOS NO FUNCIONALES**

**4.1 Usabilidad**

-   RNF-001: La interfaz deberá ser moderna, limpia e intuitiva,
    permitiendo al usuario completar una reserva en no más de 3 pasos.

-   RNF-002: El diseño será responsive y se adaptará correctamente a
    dispositivos móviles (375px), tablets (768px) y escritorio
    (1280px+).

-   RNF-003: Se utilizarán componentes de UI reconocibles (calendarios,
    selectores de hora, botones con estados visuales claros).

-   RNF-004: El sistema mostrará mensajes de confirmación, error e
    información de forma clara y accesible.

**4.2 Rendimiento**

-   RNF-005: Las páginas deberán cargar en menos de 2 segundos en
    condiciones de red normales.

-   RNF-006: Las consultas a la base de datos no superarán los 500 ms en
    el 95% de los casos.

-   RNF-007: El sistema soportará hasta 200 usuarios concurrentes sin
    degradación perceptible del rendimiento.

**4.3 Seguridad**

-   RNF-008: Toda la comunicación entre cliente y servidor se realizará
    a través de HTTPS (TLS 1.2 o superior).

-   RNF-009: La autenticación estará gestionada por Supabase Auth con
    tokens JWT. No se almacenarán contraseñas en texto plano.

-   RNF-010: Se implementarán políticas de Row Level Security (RLS) en
    Supabase para que cada usuario sólo acceda a sus propios datos.

-   RNF-011: Los roles de administrador estarán protegidos mediante
    claims en el JWT y validados en el backend.

**4.4 Disponibilidad**

-   RNF-012: El sistema deberá estar disponible el 99.5% del tiempo
    (equivalente a menos de 44 horas de downtime al año).

-   RNF-013: En caso de error del servidor, se mostrarán páginas de
    error amigables con opción de reintentar.

**4.5 Mantenibilidad**

-   RNF-014: El código fuente seguirá principios SOLID y estará
    documentado con comentarios significativos.

-   RNF-015: La aplicación estará estructurada en módulos desacoplados
    para facilitar el mantenimiento y escalabilidad.

**4.6 Compatibilidad**

-   RNF-016: El sistema será compatible con los navegadores: Chrome
    110+, Firefox 110+, Safari 15+, Edge 110+.

-   RNF-017: No se requerirá instalación de software adicional por parte
    del usuario.

**5. ARQUITECTURA DEL SISTEMA**

**5.1 Visión General**

El sistema adoptará una arquitectura de tres capas bajo el patrón
JAMstack (JavaScript, APIs, Markup), combinando un frontend SPA (Single
Page Application) con Supabase como plataforma BaaS (Backend as a
Service).

  ------------------------------------------------------------------------
  **Capa**         **Tecnología**           **Responsabilidad**
  ---------------- ------------------------ ------------------------------
  Presentación     React.js + Vite +        UI/UX, lógica de presentación,
  (Frontend)       Tailwind CSS             manejo de estado

  Lógica de        Supabase Edge Functions  Validaciones de negocio, envío
  Negocio          (Deno/TypeScript)        de emails, notificaciones

  Datos y Auth     Supabase (PostgreSQL +   Persistencia, autenticación,
                   Auth + Realtime)         suscripciones en tiempo real

  Notificaciones   Gmail SMTP / Gmail API   Envío de correos de
  Email            (Google)                 confirmación y aviso de salida
  ------------------------------------------------------------------------

**5.2 Stack Tecnológico Detallado**

**5.2.1 Frontend**

-   Framework: React.js 18+ con Vite como bundler.

-   Estilos: Tailwind CSS para diseño moderno y responsive.

-   Componentes: shadcn/ui o Radix UI para componentes accesibles y
    estilizables.

-   Routing: React Router v6.

-   Estado global: Zustand o React Context API.

-   Cliente Supabase: \@supabase/supabase-js para comunicación con el
    backend.

-   Calendarios/Fechas: date-fns + react-day-picker para selección de
    fechas.

-   Notificaciones Push: Web Push API o Supabase Realtime para alertas
    en tiempo real.

**5.2.2 Backend --- Supabase**

-   Base de datos: PostgreSQL administrado por Supabase.

-   Autenticación: Supabase Auth con soporte para email/password y OAuth
    (Google).

-   Row Level Security (RLS): Políticas de seguridad a nivel de fila
    para cada tabla.

-   Edge Functions: Funciones serverless en TypeScript (Deno) para
    lógica de negocio compleja y envío de emails.

-   Realtime: Supabase Realtime para actualización en vivo de
    disponibilidad de turnos.

-   Storage: Supabase Storage (reservado para futuras funcionalidades).

**5.2.3 Sistema de Correo Electrónico**

-   Servicio: Gmail API con cuenta de servicio de Google o SMTP de Gmail
    con autenticación OAuth2.

-   Justificación: El uso de los servidores de Google garantiza la
    máxima entregabilidad y evita que los correos sean clasificados como
    spam, a diferencia de servicios SMTP propios o de terceros sin
    reputación establecida.

-   Configuración recomendada: Nodemailer + OAuth2 con credenciales de
    Google Cloud, ejecutado desde Supabase Edge Functions.

-   Destinatarios: Usuario que realizó la reserva + administrador
    (laspiedras297@gmail.com) en caso de quincho.

**5.3 Diagrama de Componentes (Descripción Textual)**

El flujo de datos principal es el siguiente:

1.  El usuario accede al frontend React servido por un CDN (Vercel,
    Netlify o similar).

2.  El frontend se comunica directamente con Supabase a través del SDK
    oficial (@supabase/supabase-js) para operaciones CRUD sobre las
    reservas.

3.  La autenticación se gestiona entre el navegador del usuario y
    Supabase Auth; el token JWT resultante se adjunta a todas las
    solicitudes posteriores.

4.  Cuando se crea una nueva reserva de quincho, el frontend invoca una
    Supabase Edge Function mediante una llamada HTTP autenticada.

5.  La Edge Function valida la reserva, la persiste en la base de datos,
    y llama a la Gmail API para enviar el correo de confirmación al
    administrador.

6.  Un job programado (pg_cron en PostgreSQL de Supabase) evalúa
    periódicamente los turnos activos y, cuando corresponde, dispara
    otra Edge Function para enviar el aviso de salida.

7.  Supabase Realtime propaga los cambios de disponibilidad a todos los
    clientes conectados sin necesidad de refrescar la página.

**5.4 Modelo de Base de Datos**

**Tabla: profiles**

  --------------------------------------------------------------------------
  **Campo**        **Tipo**        **Restricción**   **Descripción**
  ---------------- --------------- ----------------- -----------------------
  id               UUID            PK, FK →          Identificador del
                                   auth.users        usuario (Supabase Auth)

  full_name        TEXT            NOT NULL          Nombre completo del
                                                     residente

  floor            SMALLINT        NOT NULL          Número de piso

  apartment        VARCHAR(10)     NOT NULL          Número o letra de
                                                     departamento

  email            TEXT            NOT NULL, UNIQUE  Correo electrónico

  role             TEXT            DEFAULT           Rol del usuario:
                                   \'resident\'      \'resident\' o
                                                     \'admin\'

  created_at       TIMESTAMPTZ     DEFAULT now()     Fecha de creación del
                                                     perfil
  --------------------------------------------------------------------------

**Tabla: reservations**

  ---------------------------------------------------------------------------------
  **Campo**        **Tipo**        **Restricción**          **Descripción**
  ---------------- --------------- ------------------------ -----------------------
  id               UUID            PK, DEFAULT              Identificador único de
                                   gen_random_uuid()        la reserva

  user_id          UUID            FK → profiles.id         Usuario que realizó la
                                                            reserva

  space_type       TEXT            NOT NULL, CHECK IN       Tipo de espacio
                                   (\'pool\',\'quincho\')   reservado

  start_time       TIMESTAMPTZ     NOT NULL                 Fecha y hora de inicio
                                                            del turno

  end_time         TIMESTAMPTZ     NOT NULL                 Fecha y hora de fin del
                                                            turno

  status           TEXT            DEFAULT \'active\'       Estado: \'active\',
                                                            \'completed\',
                                                            \'cancelled\'

  checkin_at       TIMESTAMPTZ     NULLABLE                 Timestamp real de
                                                            ingreso del usuario

  notified_exit    BOOLEAN         DEFAULT FALSE            Si ya se envió el aviso
                                                            de salida

  created_at       TIMESTAMPTZ     DEFAULT now()            Fecha de creación de la
                                                            reserva
  ---------------------------------------------------------------------------------

**Tabla: quincho_slots (Franjas Predefinidas)**

Esta tabla almacenará las franjas horarias predefinidas del quincho para
referencia del sistema:

  ----------------------------------------------------------------------------------------------------
  **Campo**          **Tipo**        **Restricción**   **Descripción**
  ------------------ --------------- ----------------- -----------------------------------------------
  id                 SMALLINT        PK                Identificador de la franja

  day_of_week        TEXT\[\]        NOT NULL          Días aplicables ej:
                                                       \[\'0\',\'1\',\'2\',\'3\',\'4\',\'5\',\'6\'\]

  start_hour         TIME            NOT NULL          Hora de inicio de la franja

  end_hour           TIME            NOT NULL          Hora de fin (puede ser del día siguiente)

  crosses_midnight   BOOLEAN         DEFAULT FALSE     Indica si la franja cruza la medianoche
  ----------------------------------------------------------------------------------------------------

**6. CASOS DE USO PRINCIPALES**

  ------------------------------------------------------------------------
  **ID**      **Nombre**    **Actor**               **Descripción
                                                    Resumida**
  ----------- ------------- ----------------------- ----------------------
  CU-01       Registrar     Residente               El usuario crea su
              cuenta                                cuenta con email,
                                                    contraseña, piso y
                                                    departamento.

  CU-02       Iniciar       Residente / Admin       El usuario se
              sesión                                autentica y obtiene
                                                    acceso al sistema.

  CU-03       Reservar      Residente               El usuario visualiza
              turno piscina                         disponibilidad y
                                                    reserva cumpliendo la
                                                    regla de 90 minutos.

  CU-04       Reservar      Residente               El usuario selecciona
              turno quincho                         fecha y franja
                                                    disponible del
                                                    quincho.

  CU-05       Registrar     Residente               Al llegar al espacio,
              ingreso                               el usuario confirma su
                                                    entrada desde la app.

  CU-06       Recibir aviso Residente               El sistema notifica al
              de salida                             usuario cuando su
                                                    turno está por
                                                    finalizar.

  CU-07       Cancelar      Residente / Admin       El usuario o
              reserva                               administrador cancela
                                                    una reserva activa.

  CU-08       Ver panel de  Administrador           El admin visualiza
              reservas                              todas las reservas y
                                                    puede gestionarlas.

  CU-09       Recibir email Administrador           El admin recibe correo
              de reserva                            automático cada vez
              quincho                               que se reserva el
                                                    quincho.
  ------------------------------------------------------------------------

**7. FLUJOS DE NEGOCIO CRÍTICOS**

**7.1 Flujo de Reserva de Piscina --- Regla de los 90 Minutos**

A continuación se detalla el algoritmo de validación para la reserva de
piscina:

8.  El usuario abre la pantalla de reserva de piscina.

9.  El sistema consulta en tiempo real los turnos activos del día actual
    y días siguientes.

10. Para cada turno disponible (sin reserva), el sistema calcula:
    ¿Faltan \<= 90 minutos para el inicio? Si SÍ: el botón de reserva
    está HABILITADO. Si NO: el botón está DESHABILITADO.

11. Para cada turno OCUPADO: el sistema calcula ¿Faltan \<= 90 minutos
    para que TERMINE el turno ocupado? Si SÍ: el usuario puede reservar
    el SIGUIENTE turno disponible. Si NO: el botón del siguiente turno
    está DESHABILITADO.

12. El usuario selecciona un turno habilitado y confirma sus datos
    (nombre, piso, departamento).

13. El sistema persiste la reserva y actualiza la disponibilidad en
    tiempo real para todos los usuarios.

**7.2 Flujo de Envío de Correo --- Quincho**

14. El usuario confirma la reserva del quincho.

15. El frontend llama a la Supabase Edge Function
    \'notify-quincho-reservation\'.

16. La Edge Function valida que la reserva se haya guardado
    correctamente.

17. Se construye el correo HTML con los datos de la reserva: residente,
    piso, departamento, fecha y horario.

18. La función se autentica con Google mediante OAuth2 (Service Account
    o Access Token de usuario administrador).

19. El correo se envía via Gmail API o Gmail SMTP al destinatario
    laspiedras297@gmail.com.

20. Se registra en la base de datos la fecha y resultado del envío para
    trazabilidad.

**7.3 Flujo de Aviso de Salida**

21. Un job programado (pg_cron) se ejecuta cada 5 minutos.

22. El job consulta las reservas con status=\'active\' donde end_time
    \<= now() + 15 minutos Y notified_exit = FALSE.

23. Para cada reserva encontrada, se invoca la Edge Function
    \'notify-exit\'.

24. La función envía: Correo electrónico al usuario con la hora de
    finalización + Notificación push via Web Push API.

25. Se actualiza el campo notified_exit = TRUE para evitar duplicados.

26. Cuando end_time \<= now(), el status de la reserva pasa
    automáticamente a \'completed\'.

**8. ESPECIFICACIONES DE INTERFAZ DE USUARIO**

**8.1 Pantallas Requeridas**

  -----------------------------------------------------------------------
  **ID**      **Pantalla**       **Descripción**
  ----------- ------------------ ----------------------------------------
  P-01        Landing / Login    Página de bienvenida con formulario de
                                 inicio de sesión y opción de registro.

  P-02        Registro           Formulario de creación de cuenta con
                                 validaciones en tiempo real.

  P-03        Dashboard          Pantalla principal con acceso directo a
                                 Piscina y Quincho, y resumen de reservas
                                 activas.

  P-04        Reserva Piscina    Calendario semanal con grilla de turnos,
                                 indicando disponibilidad y regla de 90
                                 minutos.

  P-05        Reserva Quincho    Calendario mensual + selector de franja
                                 horaria según día seleccionado.

  P-06        Confirmación de    Modal/página de confirmación con resumen
              Reserva            de la reserva y botón de check-in.

  P-07        Mis Reservas       Historial de reservas del usuario
                                 (activas, completadas, canceladas).

  P-08        Panel Admin        Vista de administrador con tabla de
                                 todas las reservas, filtros y acciones.

  P-09        Perfil de Usuario  Edición de datos personales: nombre,
                                 piso, departamento.
  -----------------------------------------------------------------------

**8.2 Principios de Diseño**

-   Diseño Mobile-First: la maquetación parte desde el tamaño móvil y se
    expande para pantallas más grandes.

-   Paleta de colores: se recomienda una paleta fría (azules / verdes)
    que transmita frescura y tranquilidad, coherente con los espacios de
    piscina y quincho.

-   Tipografía: fuente sans-serif moderna (Inter, Geist o similar) para
    máxima legibilidad.

-   Estados visuales claros: los turnos disponibles, ocupados y
    expirados tendrán colores y íconos diferenciados.

-   Feedback inmediato: toda acción del usuario recibirá feedback visual
    (loading states, toasts de éxito/error).

-   Accesibilidad: contraste mínimo WCAG AA (4.5:1), soporte de
    navegación por teclado y etiquetas ARIA en formularios.

**9. PLAN DE IMPLEMENTACIÓN SUGERIDO**

  -------------------------------------------------------------------------
  **Fase**   **Nombre**       **Entregables**                 **Duración
                                                              Est.**
  ---------- ---------------- ------------------------------- -------------
  F-1        Configuración    Proyecto React + Vite, Supabase 1 semana
             inicial          configurado, autenticación      
                              funcional, esquema de BD.       

  F-2        Módulo de        CRUD de reservas piscina y      2 semanas
             reservas base    quincho, regla de 90 minutos,   
                              franjas predefinidas.           

  F-3        Notificaciones   Email via Gmail API,            1 semana
                              notificaciones push, job de     
                              aviso de salida con pg_cron.    

  F-4        Panel de Admin   Dashboard de administración,    1 semana
                              filtros, cancelación de         
                              reservas, gestión de usuarios.  

  F-5        UI/UX y          Refinamiento visual completo,   1 semana
             responsive       responsive en todos los         
                              breakpoints, animaciones.       

  F-6        Testing y QA     Pruebas unitarias, pruebas de   1 semana
                              integración, pruebas de carga   
                              básicas, corrección de bugs.    

  F-7        Deploy y         Deploy en Vercel/Netlify,       3-4 días
             documentación    configuración de dominio,       
                              manual de usuario.              
  -------------------------------------------------------------------------

**10. RIESGOS Y CONSIDERACIONES**

  ------------------------------------------------------------------------------
  **Riesgo**             **Probabilidad**   **Mitigación**
  ---------------------- ------------------ ------------------------------------
  Correos clasificados   Media              Usar Gmail API con OAuth2;
  como spam                                 configurar SPF, DKIM y DMARC en el
                                            dominio.

  Conflictos de reserva  Media              Usar transacciones PostgreSQL y
  simultánea                                constraints UNIQUE para evitar doble
                                            reserva.

  Desfase horario en     Baja               Almacenar todas las fechas en UTC en
  notificaciones                            la BD; convertir al huso horario del
                                            usuario en el frontend.

  Límites del plan       Media              Monitorear uso; planificar migración
  gratuito de Supabase                      a plan Pro si el volumen de usuarios
                                            lo requiere.

  Expiración de          Baja               Implementar refresh token
  credenciales Gmail                        automático; alertas si el envío
  OAuth2                                    falla.

  Reservas no cumplidas  Alta               Implementar lógica de
  (no-show)                                 auto-cancelación si no se registra
                                            check-in a los 15 minutos del
                                            inicio.
  ------------------------------------------------------------------------------

**11. HISTORIAL DE VERSIONES**

  --------------------------------------------------------------------------
  **Versión**   **Fecha**        **Descripción**                **Autor**
  ------------- ---------------- ------------------------------ ------------
  1.0.0         Febrero 2026     Versión inicial del documento  Equipo de
                                 con todos los módulos          Proyecto
                                 definidos.                     

  --------------------------------------------------------------------------

*--- Fin del Documento ---*
