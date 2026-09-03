# Alfie Pomodoro Timer

Aplicación web para estudiar con sesiones Pomodoro y, en las próximas fases, registrar y analizar las horas dedicadas a cada asignatura.

## Fase 1

- Temporizador de concentración, descanso corto y descanso largo.
- Iniciar, pausar, continuar y reiniciar.
- Duraciones configurables y guardadas en `localStorage`.
- Concentración configurable entre 1 minuto y 7 horas.
- Modo compacto opcional con proyecto, tarea, contador y controles esenciales.
- Aviso sonoro al terminar.
- Control suave cada 45 minutos en sesiones de más de una hora.
- Pausa automática si un control no recibe respuesta durante dos minutos.
- Recuperación pausada de una sesión activa después de cerrar o recargar Alfie.
- Diseño responsive para móvil y escritorio.
- Interfaz adaptada a Bootstrap para trabajar con botones, cards, grid, modal y formularios.
- JavaScript puro comentado como material de aprendizaje.

## Fase 2

- Formulario para indicar asignatura/proyecto y tarea concreta.
- Guardado de cada Pomodoro de concentración completado en `localStorage`.
- Botón para finalizar y guardar una sesión antes de que termine el temporizador.
- Bloqueo de cambio de modo mientras hay una sesión de concentración en curso.
- Resumen de hoy con tiempo total estudiado y número de sesiones.
- Lista de sesiones completadas hoy con hora de inicio, hora de fin y duración.
- Notas opcionales en sesiones del temporizador y sesiones añadidas manualmente.
- Exportación e importación de una copia de seguridad JSON con todos los datos.

## Mundo de Alfie

La aplicación incorpora una civilización Canvas que transforma las horas de
cada proyecto en un mundo propio de Alfie:

- Nueve eras con identidad propia, desde El Refugio hasta La Era Estelar.
- 69 grandes recompensas entre 25 minutos y 1.600 horas.
- Construcciones y detalles ambientales por cada bloque completo de 25 minutos.
- Cronología interactiva para recorrer las eras ya alcanzadas.
- Galería comparativa de proyectos con miniaturas, horas y progreso relativo.
- Celebraciones breves, modo día/noche y diseño responsive.
- Progreso calculado desde las sesiones existentes, sin modificar su formato.

La galería técnica `dev/world-preview.html` permite revisar las nueve eras sin
crear sesiones ni modificar datos de usuario.

## Precisión de las sesiones largas

Los controles de continuidad están activados inicialmente, pero se pueden
desactivar en Ajustes. No existen horarios ni recordatorios programados:

- Las sesiones de hasta 60 minutos funcionan como antes.
- En sesiones más largas aparece una comprobación cada 45 minutos.
- El aviso utiliza una sola nota corta y espera dos minutos.
- Si no hay respuesta, Alfie pausa desde el instante del aviso y no cuenta la espera.
- Si la página se cierra o recarga, la sesión se recupera pausada y no suma el
  tiempo durante el que Alfie estuvo cerrado.
- Si se olvida iniciar el contador, `Añadir sesión` permite registrar después la
  fecha, la hora inicial y la duración reales.

Para abrir el proyecto, inicia un servidor local en esta carpeta y visita la dirección que indique el terminal.

## Backend GraphQL

El backend está separado dentro de `backend/` y utiliza Express, Apollo, Mongoose y MongoDB.

```bash
cd backend
npm install
npm run db:up
npm run dev
```

Con MongoDB y el servidor activos:

- Estado HTTP: `http://localhost:4000/api/status`
- GraphQL: `http://localhost:4000/graphql`

El archivo `backend/.env` contiene solo la configuración local y no se incluye en Git.
Para usar MongoDB Atlas más adelante bastará con cambiar `MONGO_URI`.

El schema GraphQL incluye registro, inicio de sesión y consulta del usuario autenticado.
Las contraseñas se guardan cifradas con bcrypt y el backend identifica al usuario mediante JWT.
El frontend incluye formularios Bootstrap de registro y acceso conectados mediante `fetch`.
Los usuarios autenticados pueden guardar y recuperar su copia de proyectos y sesiones en MongoDB.
El backend acepta sesiones de concentración configuradas hasta 420 minutos, igual que el frontend.
Después de cada cambio, el frontend mantiene primero la copia local y sincroniza MongoDB automáticamente.
Las claves locales incluyen el identificador del usuario y nunca se comparten entre cuentas del mismo navegador.
Antes de activar la sincronización, el frontend compara las copias y evita sobrescrituras accidentales.

## Preparación para producción

- `MONGO_URI` permite sustituir Docker por MongoDB Atlas sin cambiar el código.
- `CORS_ORIGINS` contiene las direcciones autorizadas para usar la API.
- La etiqueta `alfie-api-url` de `index.html` indicará la URL GraphQL publicada.
- Las credenciales y el secreto JWT se configuran como variables del servicio y nunca se suben a Git.
- `render.yaml` describe el servicio Node, su comprobación de salud y sus variables.
- La API utiliza cabeceras de seguridad y limita las peticiones repetidas por dirección IP.

`npm run check:data` comprueba los recuentos guardados sin mostrar información personal.

## Publicación por fases

### 1. Backend en Render

1. Subir el proyecto a un repositorio de GitHub.
2. En Render, crear un Blueprint conectado al repositorio. Render leerá `render.yaml`.
3. Introducir `MONGO_URI` con la conexión de MongoDB Atlas.
4. Introducir temporalmente en `CORS_ORIGINS` la dirección local y, después, la URL de GitHub Pages.
5. Comprobar `https://TU-SERVICIO.onrender.com/api/status`.

`JWT_SECRET` lo genera Render automáticamente. No hay que copiar el secreto del archivo `.env` local.

### 2. Frontend en GitHub Pages

1. Copiar la URL final de GraphQL, terminada en `/graphql`, en la etiqueta
   `meta[name="alfie-api-url"]` de `index.html`.
2. En GitHub, abrir `Settings > Pages` y publicar la rama principal desde la carpeta raiz.
3. Añadir la URL exacta de GitHub Pages a `CORS_ORIGINS` en Render y desplegar de nuevo.

La copia local seguirá funcionando si Render está temporalmente dormido o sin conexión.
