# Mundo de Alfie

## Vision del producto

**You focus. Alfie gets a better life.**

Cada minuto de concentracion completado construye el mundo de Alfie. El usuario
no acumula puntos abstractos: ve una representacion persistente del tiempo que
ha dedicado a un proyecto.

Alfie es siempre el mismo caniche marron y vive dentro del escenario. El humor
surge de sus acciones y de la diferencia entre su origen humilde y los grandes
desbloqueos posteriores.

## Reglas centrales

1. Cada proyecto tiene un unico mundo.
2. Las tareas organizan el trabajo, pero no crean mundos independientes.
3. El progreso depende del tiempo acumulado, no del numero de tareas.
4. Cuentan las sesiones del temporizador y las sesiones manuales.
5. Si se elimina una sesion, su tiempo deja de contribuir al mundo.
6. Los objetos desbloqueados permanecen visibles cuando el escenario crece.
7. Durante una sesion las animaciones son tranquilas y poco frecuentes.
8. Al completar una sesion puede mostrarse una celebracion breve.
9. Un proyecto terminado debe poder archivarse conservando su mundo.
10. El mundo se calcula desde el historial; no existe un saldo de puntos separado.

## Fuente de verdad

El progreso se deriva de las sesiones ya guardadas:

```text
sesiones del proyecto
        -> suma de durationSeconds
        -> minutos acumulados
        -> hitos desbloqueados
        -> escena visible
```

Este enfoque permite que los proyectos actuales obtengan inmediatamente el
mundo que corresponde a sus horas. Tambien evita que la parte visual pueda
desincronizarse del historial y de las estadisticas.

## Motor de progresion

La primera version utilizara un catalogo ordenado de hitos. Cada hito tendra:

- Identificador estable.
- Minutos necesarios.
- Era a la que pertenece.
- Objeto o mejora desbloqueada.
- Tipo de reaccion de Alfie.
- Posicion dentro del escenario.

Un hito esta desbloqueado cuando los minutos del proyecto son iguales o
superiores a su requisito. La barra de progreso se calcula entre el ultimo hito
y el siguiente.

El catalogo inicial se considerara `progression-v1`. Los identificadores y
umbrales publicados no se modificaran silenciosamente, para que un mundo no
cambie de forma inesperada al actualizar la aplicacion.

## Era I: El Refugio

La primera entrega cubre de 0 a 5 horas. Debe sentirse humilde, calida y
generosa: durante las primeras horas ocurre algo visible con frecuencia.

| Tiempo total | Desbloqueo | Reaccion sugerida |
| --- | --- | --- |
| 0 min | Alfie, suelo, manta sencilla y cuenco | Alfie duerme o respira |
| 25 min | Primera pelota | La mira y mueve la cola |
| 50 min | Primer snack | Se acerca a olerlo |
| 75 min | Segunda pelota | Elige la pelota antigua |
| 100 min | Hueso de juguete | Lo inspecciona |
| 125 min | Cuenco mejorado con comida | Come tranquilamente |
| 150 min | Primer trozo de pollo | Celebracion especial corta |
| 175 min | Pato de goma | Lo observa con curiosidad |
| 200 min | Manta mas comoda | Se tumba sobre ella |
| 225 min | Cama pequena | Puede dormir al lado, no encima |
| 250 min | Cesta de juguetes | Aparecen juguetes guardados |
| 275 min | Lampara calida | Se enciende por la noche |
| 300 min | Se revela la salida al patio | La camara se aleja ligeramente |

La recompensa de 300 minutos sirve como transicion hacia Era II. No elimina el
refugio: revela que formaba parte de un espacio mayor.

## Comportamiento de las recompensas

- Una sesion normal muestra el objeto nuevo durante pocos segundos y vuelve al
  estado tranquilo.
- Si una sesion larga cruza varios hitos, se celebra el mas importante y se
  presenta un resumen discreto de los demas.
- Una sesion manual tambien desbloquea progreso, pero sin una animacion larga.
- Los proyectos con horas antiguas muestran directamente todos sus hitos al
  abrir el mundo por primera vez.
- La proxima recompensa puede aparecer como `???`, mostrando solo el progreso.

## Escena visual inicial

La escena sera un diorama 2D responsive con una proporcion estable de 16:9 y un
sistema interno de coordenadas. Se dividira en capas:

1. Fondo e iluminacion.
2. Suelo y limites del espacio.
3. Objetos persistentes desbloqueados.
4. Alfie y sus animaciones.
5. Efectos breves de celebracion.

La camara usara el mismo escenario completo y cambiara su encuadre segun la era.
Esto permite alejarla progresivamente sin sustituir los objetos anteriores.

La primera implementacion utilizara JavaScript puro, Canvas y recursos PNG con
fondo transparente. Respetara la preferencia del sistema para reducir movimiento.

## Base de la primera entrega

- Selector del mundo por proyecto.
- Calculo de minutos acumulados desde las sesiones.
- Escena completa de Era I.
- Alfie visible en todo momento.
- Una animacion tranquila y una celebracion.
- Objetos persistentes para los trece hitos iniciales.
- Barra hacia la siguiente recompensa.
- Vista responsive para ordenador y movil.

Esta base se amplio despues con los ocho escenarios restantes, la cronologia de
eras y la galeria comparativa. Siguen fuera la economia, monedas, compras,
personalizacion y decisiones de construccion.

## Recursos necesarios antes de programar la escena

1. Fotografia de referencia clara de Alfie.
2. Hoja de personaje con vista frontal, lateral y tres cuartos.
3. Poses iniciales: de pie, tumbado, durmiendo y celebrando.
4. Paleta de color y reglas de proporcion del personaje.
5. Boceto del rincon completo y del encuadre inicial.
6. Lista de objetos con estilo visual consistente.

La hoja de personaje sera la referencia principal para evitar que Alfie parezca
un perro diferente en cada animacion.

## Identidad visual aprobada

La primera hoja de personaje fue aprobada como **Alfie v1**. Se conserva en
`assets/world/alfie-character-sheet-v1.png` y sera la referencia para todas las
poses, escenas y animaciones posteriores.

Rasgos que deben mantenerse:

- Pelaje rizado de color albaricoque y caramelo.
- Orejas largas, estrechas, caidas y muy rizadas.
- Ojos marron oscuro expresivos, sin proporcion exagerada.
- Nariz grande de color marron muy oscuro.
- Hocico relativamente fino y silueta reconocible de caniche.
- Proporciones elegantes y expresion adorable, pero no infantil.
- Ilustracion 2D calida, limpia y suavemente texturizada.

La fotografia privada utilizada como referencia no forma parte del repositorio.

## Prototipo funcional de Era I

La rama `codex/desarrollo` incluye una primera version jugable del rincon:

- El modulo `js/world.js` recibe proyectos y sesiones desde la aplicacion.
- El progreso se calcula al vuelo sumando `durationSeconds` por proyecto.
- Canvas dibuja el cuarto, la iluminacion y los objetos de los doce hitos.
- Alfie utiliza una ilustracion PNG independiente con respiracion suave.
- Al cruzar un hito aparece una celebracion breve, respetando la preferencia
  del sistema para reducir movimiento.
- El selector del mundo sigue el proyecto del plan de sesion cuando este cambia,
  pero tambien permite explorar otro proyecto sin modificar el plan.

No se ha cambiado el formato de proyectos ni sesiones. Por eso esta capa visual
puede probarse con datos locales y retirarse sin afectar al historial existente.

## Civilizacion de Alfie: eras I a IX

La progresion `progression-v1` continua con estas escalas:

| Era | Nombre | Horas | Territorio | Idea visual |
| --- | --- | ---: | --- | --- |
| I | El Refugio | 0–5 | El rincon | Un comienzo humilde que se llena de recuerdos |
| II | El Campamento | 5–20 | El patio | Tiendas, empalizada, fuego y primeros pobladores |
| III | La Aldea | 20–50 | El jardin | Casas, cultivos, molino y caminos compartidos |
| IV | La Villa | 50–100 | La casa | Mercado, gran salon y calles mas activas |
| V | La Fortaleza | 100–200 | La finca | Murallas, torres, estandartes y un gran bastion |
| VI | Los Navegantes | 200–350 | La costa | Puerto, faro, barcos y comercio maritimo |
| VII | La Industria | 350–600 | Alfie City | Ferrocarril, fabricas, parques y vida urbana |
| VIII | El Imperio | 600–1.000 | El reino de Alfie | Palacio, gran avenida, catedral y plataforma espacial |
| IX | La Era Estelar | 1.000+ | El universo de Alfie | Bases orbitales, constelaciones y nuevos planetas |

La inspiracion esta en la sensacion de avanzar por edades historicas de los
juegos de estrategia, sin copiar edificios, interfaz ni arte de una franquicia.
Cada paso debe cambiar la escala de la civilizacion: refugio, asentamiento,
aldea, villa, fortaleza, expansion maritima, industria, imperio y espacio.

La cronologia situada bajo el diorama muestra las nueve eras. Las alcanzadas se
pueden pulsar para visitar el pasado del proyecto y las futuras permanecen
bloqueadas. El nombre, el territorio y el lema visibles sobre la escena ayudan
a entender inmediatamente en que momento de la historia se encuentra Alfie.

El catalogo contiene grandes recompensas hasta las 1.600 horas. A partir de ese
punto, cada bloque adicional de 25 minutos sigue dejando una estrella. Por tanto,
un proyecto nunca queda sin una siguiente huella visual.

El codigo del mundo se divide en tres responsabilidades:

- `worldCatalog.js`: eras, umbrales y nombres de recompensas.
- `worldScenes.js`: funciones de Canvas que dibujan cada diorama.
- `world.js`: proyectos, sesiones, progreso, navegacion y celebraciones.

La aplicacion permite recorrer todas las eras ya alcanzadas con la cronologia y
los controles de anterior y siguiente. La escena actual sigue siendo la
predeterminada y explorar una era anterior no cambia las horas ni el proyecto
seleccionado.

Cada bloque completo de 25 minutos incrementa el contador de huellas y añade un
detalle ambiental determinista: flores, luces o estrellas segun la era. Los hitos
grandes muestran una celebracion breve y revelan el nombre de la recompensa.

La galeria `dev/world-preview.html` renderiza las nueve eras con el mismo motor.
Sirve para comparar la continuidad visual y revisar cambios sin crear sesiones de
prueba ni modificar datos de usuario.

## Comparacion entre proyectos

La seccion `Tus mundos` convierte cada proyecto en una miniatura del diorama que
le corresponde. Las miniaturas se ordenan de mayor a menor tiempo e incluyen:

- Nombre y horas acumuladas.
- Era actual del proyecto.
- Escenario real construido con sus recompensas.
- Porcentaje relativo frente al proyecto con mas horas.

La barra relativa no modifica la progresion: solo facilita la comparacion visual.
El proyecto con mas dedicacion representa el 100 % y los demas muestran su
proporcion. Pulsar una miniatura selecciona ese proyecto en el escenario principal.

## Modo compacto de concentracion

Los ajustes permiten sustituir temporalmente la aplicacion completa por un panel
lateral de 370 px. El panel conserva los controles imprescindibles:

- Proyecto y tarea sincronizados con el formulario principal.
- Tiempo restante y estado de la sesion.
- Iniciar, pausar, continuar, finalizar y guardar o reiniciar.

La preferencia se guarda dentro de los ajustes del usuario en `localStorage` y
forma parte de las copias de seguridad JSON. La concentracion admite valores de
1 a 420 minutos; los descansos mantienen sus limites de 60 y 90 minutos.
