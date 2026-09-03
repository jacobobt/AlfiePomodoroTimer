# Precision de las sesiones

## Objetivo

El temporizador mide tiempo transcurrido, pero no puede saber si el usuario sigue
estudiando. Esta capa reduce el tiempo anotado por error sin vigilar el teclado,
otras pestanas ni la actividad del ordenador.

## Controles discretos

Solo se activan cuando la concentracion configurada supera una hora. Cada 45
minutos aparece una pregunta breve y suena una nota suave.

Si se responde `Sigo estudiando`, el siguiente control se programa 45 minutos
despues. Si se elige `Pausar aqui`, el contador vuelve al segundo exacto en que
aparecio la pregunta. La misma correccion se aplica automaticamente cuando pasan
dos minutos sin respuesta.

```text
sesion de 100 min
        -> control en el minuto 45
        -> control en el minuto 90
        -> final en el minuto 100
```

## Recuperacion local

Mientras existe una sesion activa, Alfie conserva en `localStorage`:

- Duracion total y tiempo restante.
- Fecha de inicio.
- Proyecto y tarea.
- Notas sin guardar.
- Momento del siguiente control.

La copia se actualiza aproximadamente una vez por segundo. Al volver a abrir la
pagina, la sesion se reconstruye en pausa. El intervalo en que la pagina estuvo
cerrada no se descuenta del reloj y, por tanto, no entra en las estadisticas.

El estado activo es transitorio: al guardar o reiniciar la sesion se elimina.
Las sesiones terminadas siguen usando el almacenamiento y la sincronizacion
habituales.

## Limites deliberados

La aplicacion no interpreta la ausencia de movimientos como falta de estudio.
El usuario puede estar leyendo, viendo una clase o trabajando sobre papel. Tampoco
se crean horarios ni notificaciones programadas. Cuando se olvida iniciar Alfie,
la sesion manual sigue siendo la fuente mas exacta para reconstruir ese tiempo.
