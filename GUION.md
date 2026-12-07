# Walkthrough · Demo Esfera Latam (20 min)

Para: Federico Andino · Reunión con Gabriel Calderon Rendon (Esfera Latam, Bogotá)
Página: `index.html` (abrir en pantalla completa; si usás GitHub Pages, la URL del repo).
Datos ficticios. Decir "orquestador" y "LLM"; no nombrar herramientas ni modelos. No hablar de precio en la demo: si preguntan, "lo definimos después del diagnóstico, con el alcance cerrado".

## Antes de entrar (2 min)
- Abrí la página y probá una vez el Simulador y volvé a **Reiniciar**.
- Dejá la pestaña **Recorrido** al inicio (`?tab=tour`). Espacio = pausa, ← → = escenas.
- Ten a mano 3 preguntas para el diagnóstico (abajo).

## 1. Diagnóstico exprés (3 min) · sin pantalla
Preguntas a Gabriel, anotá las respuestas, las vas a usar en "El número":
1. ¿Cuántas búsquedas activas tienen por mes y cuántas postulaciones recibe cada una?
2. ¿Por qué portales entran (Computrabajo, Elempleo, LinkedIn, Magneto, otros) y cuáles usan hoy para publicar?
3. ¿Dónde se les va más tiempo: copiar postulaciones, ordenar CVs, avisar a candidatos o armar la terna para el cliente?

Frase puente: "Te muestro una búsqueda completa, de punta a punta, con datos inventados. La idea es que veas dónde trabaja el sistema y dónde decide tu equipo."

## 2. Recorrido animado (5 min) · pestaña Recorrido
Dejalo correr, pausá cuando haga falta.

| Escena | Qué decir | Qué señalar |
|---|---|---|
| §01 Pedido | "El cliente pide como hoy, por correo. El LLM arma la ficha." | Ficha con cargo, ciudad, tope y criterios. |
| §02 Perfil y rúbrica | "El LLM propone; el consultor aprueba antes de buscar." | Chip **Aprobado**: nada sale sin revisión. |
| §03 Publicación | "Cada canal por la vía que permite. LinkedIn queda como tarea asistida de unos minutos." | Honesto: no se promete publicar solo donde no se puede. |
| §04 Captura | "Entran de varias vías a una base única, con su origen." | El doc llega distinto: 79.456.123 y 79456123. |
| §05 Candidato único | "Mismo documento, una persona. El inválido se descarta con motivo." | 6 registros → 4 candidatos. |
| §06 Evaluación | "El puntaje ordena la revisión; no decide." | Umbral 70 y motivos del puntaje. |
| §07 Seguimiento | "Un click por etapa; se arma la terna para el cliente." | Botón Preseleccionar y la tabla de terna. |
| §08 Cierre | "Se cierra la búsqueda, se retiran avisos y la vigilancia avisa lo vencido." | Aclarar: las cifras cuentan pasos de la simulación, no resultados medidos. |

## 3. Simulador: que lo maneje Gabriel (6 min) · pestaña Simulador E2E
Ofrecele el mouse (o compartí control). Guialo:
1. Que Gabriel **dicte (🎤) o escriba su propio pedido** (o usá un ejemplo) → **Que el LLM arme la ficha** → quitá algún criterio con × si querés → **Aprobar perfil y rúbrica**. Los puntajes salen de su pedido.
2. **Publicar** (canales automáticos) y **Marcar publicado** en LinkedIn. Comentario: "esto es lo que hace una persona en 5 minutos".
3. **Dejar correr 3 días** → **Que el orquestador normalice, unifique y puntúe**. Señalá el duplicado de Andrés y el documento inválido de Julián.
4. En el tablero: **Preseleccionar** a Laura y Sofía, mirá el correo que saldría; **A entrevista**; **A terna**.
5. **+3 días y vigilancia 08:00**: aparecen tareas vencidas en rojo (Camilo y Andrés siguen sin tocar).
6. **Descartar** a Andrés (65, vive en Medellín) para mostrar la respuesta cortés.
7. **Cliente elige** → búsqueda cerrada, avisos retirados.

Mensaje clave: "Cada avance y cada descarte lo decidió tu equipo. El sistema preparó, ordenó y avisó."

## 4. El número (2 min) · pestaña El número
Cargá lo que respondió Gabriel en el diagnóstico (búsquedas por mes, postulaciones, minutos manuales, costo hora). Leé el resultado como orden de magnitud: "supuestos tuyos, no promesa; lo medimos en el diagnóstico".

## 5. Cierre (2 min) · pestaña Hoja de ruta
- Fase 0 de diagnóstico (2 semanas) → mide y fija alcance.
- 13 semanas por fases; cada una termina con algo que el equipo ya usa.
- Propuesta: **piloto acotado con 1 o 2 búsquedas reales**, medido contra la línea de base.
- Cierre: "Si te sirve, te mando mañana una propuesta de 1 página con el alcance del piloto. ¿Agendamos 15 minutos para revisarla esta semana?"

Debajo de cada pestaña hay un panel **Cómo se ejecuta**: nodo por nodo, con los datos que cargó. Arriba, **Abrir escenario ↗** lleva al escenario en el orquestador (necesita tu sesión abierta). El dictado funciona en Chrome con el micrófono permitido.

## Pestañas de reserva (si preguntan)
- **Candidato único**: "¿qué pasa si la cédula viene mal?" → probá "A12-345" y "12345".
- **Puntaje**: "¿cómo puntúa?" → mové años, ciudad y salario; mostrá que es una rúbrica aprobada por ellos.
- **Arquitectura**: "¿dónde van mis datos?" → base única con acceso del equipo; todo evento queda registrado.

## Objeciones frecuentes
- **"¿Funciona con nuestros portales?"** Cada portal entra por la vía que permite (integración, correo o tarea asistida). Lo confirmamos portal por portal en el diagnóstico.
- **"¿La IA decide a quién contratar?"** No. Ordena y propone; decide el consultor en cada paso.
- **"¿Es mucho?"** Si el alcance asusta, se achica el alcance: arrancamos con una búsqueda.
- **"¿Y los datos de candidatos?"** Solo en la base única, con acceso del equipo y registro de eventos.
- **"¿Esto ya está construido?"** Hoy mostramos la simulación y un prototipo probado con datos de ejemplo; la conexión con sus portales y correo es el proyecto.

## Checklist de cierre
- [ ] Anotar respuestas del diagnóstico (volumen, portales, cuello de botella).
- [ ] Acordar la búsqueda piloto candidata.
- [ ] Enviar propuesta de 1 página en 24 hs, con vigencia de 15 días.
- [ ] Registrar en el CRM con fecha de próxima acción.
