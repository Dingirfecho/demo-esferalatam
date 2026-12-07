# Demo interactiva · Embudo de reclutamiento · Esfera Latam

**Abrir `index.html`** (o activar GitHub Pages: Settings → Pages → Branch `main` / root).

- **Recorrido** (1:30 min, animado): pedido → perfil y rúbrica → publicación → captura → candidato único → puntaje → seguimiento y terna → cierre.
- **Simulador E2E** (interactivo de verdad): pedido escrito, dictado o subido; ficha y rúbrica editables; aviso editable; **subida de CVs (PDF, DOCX, TXT)** con extracción de nombre, documento, correo, ciudad, años y aspiración; candidato único, puntaje con tu rúbrica, tablero con CV resaltado, correos con 'Abrir en mi correo', descarga de base (CSV) e informe de terna. Todo se lee en el navegador, sin enviar archivos a ningún servidor.
- **CVs de prueba**: carpeta `cvs-ejemplo/` (6 archivos ficticios). Las librerías para leer PDF y DOCX están en `vendor/`.
- Para subir PDFs hay que abrir la página por URL (GitHub Pages o un servidor local), no como archivo suelto.
- Pestañas: Candidato único (validador de cédula), Puntaje (en vivo), El número (horas recuperadas), Arquitectura, Hoja de ruta.

Todo con datos ficticios, sin conexiones reales. URL params: `?tab=sim`, `?s=3` (escena), `?pause=1`.

El flujo técnico del orquestador (prototipo) sigue en `workflows/` y la guía en `GUION.md`.

---

# demo-esferalatam

Demo de AI-Q para **Esfera Latam** (firma de reclutamiento y gestión de talento, Bogotá). Muestra la solución **Embudo de Reclutamiento** adaptada a una búsqueda de headhunting en Colombia. Todos los datos son ficticios.

## Qué hace

Un solo flujo en el orquestador con tres entradas:

1. **Postulación** (a mano con 5 ejemplos, o por webhook POST): valida el documento de identidad, detecta duplicados entre portales, calcula un puntaje de coincidencia con la vacante (0 a 100, con el detalle por criterio), guarda todo en una tabla y manda al consultor un resumen ordenado por puntaje, con botones para preseleccionar o descartar.
2. **Avance de etapa** (link del mail): Postulado → Preseleccionado → Entrevista → Terna al cliente → Contratado. Cada paso se registra con su fecha y avisa por mail.
3. **Vigilancia diaria 08:00**: avisa las tareas vencidas según los días máximos por etapa y el estado del embudo.

El puntaje ordena la revisión; la decisión es siempre del consultor.

## Datos de la demo

| Candidato | Resultado esperado |
|---|---|
| Laura Marcela Gómez Prieto (Computrabajo) | 100/100, para revisar |
| Sofía Vargas Mejía (LinkedIn) | 90/100, para revisar (aspiración sobre el tope) |
| Andrés Felipe Cardona Ruiz (LinkedIn) | 65/100, para revisar (Medellín, fuera de la ciudad de la vacante) |
| Andrés Felipe Cardona Ruiz (Elempleo) | Descartado: postulación duplicada (mismo documento, escrito distinto) |
| Julián Torres (Magneto) | Descartado: documento de identidad no válido |

Vacante de ejemplo: Gerente Comercial, cliente retail (confidencial), Bogotá, tope salarial de $9.000.000 COP.

## Dónde está

- Flujo en n8n: `Esfera Latam - Embudo de reclutamiento (demo)` (ID `BDcNKhSB8TlPuueS`), proyecto personal de Federico.
- Tabla de datos: `esferalatam_candidatos_demo`.
- Definición del flujo: [`workflows/esferalatam-embudo.sdk.ts`](workflows/esferalatam-embudo.sdk.ts) (código del SDK de n8n; no se importa desde la interfaz, sirve de respaldo y documentación).
- Guion de la demo: [`GUION.md`](GUION.md).

## Antes de presentar

- El flujo está **inactivo**. Los botones de los mails solo funcionan con el flujo activo.
- La corrida a mano guarda los 5 ejemplos en la tabla. Una segunda corrida los descarta como duplicados: antes de repetir la demo hay que vaciar la tabla.
- Los mails salen de la cuenta Gmail ya conectada en n8n hacia el buzón configurado en los nodos `Configuración`.

## Qué es de ejemplo y qué falta con un cliente real

- La conexión a Computrabajo, Magneto, Elempleo y LinkedIn (hoy son postulaciones de ejemplo).
- La lectura de CV en PDF con LLM (hoy el puntaje se calcula sobre un texto de CV).
- El sistema de gestión de selección del cliente y el correo al candidato.
- Vacante, criterios, tope salarial y plazos por etapa: se acuerdan con Esfera Latam.
- No hay cifras de desempeño: se miden en un piloto (horas por búsqueda, días en etapa, tareas vencidas).
