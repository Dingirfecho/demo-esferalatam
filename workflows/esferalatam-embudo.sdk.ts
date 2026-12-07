import { workflow, node, trigger, sticky, newCredential, expr } from '@n8n/workflow-sdk';

const TABLA = { __rl: true, mode: 'id', value: 'EhMcV10cIjuHA0Xz', cachedResultName: 'esferalatam_candidatos_demo' };
const GMAIL = { id: 'VKnDg05r31fgfA6q', name: 'franciscoandino008@gmail.com' };

const manual = trigger({
  type: 'n8n-nodes-base.manualTrigger',
  version: 1,
  config: { name: 'Ejecutar a mano (demo)', position: [0, 0] },
});

const ejemplo = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Postulaciones de ejemplo',
    position: [224, 0],
    parameters: {
      jsCode: `// DEMO: cinco postulaciones que llegan de distintos portales. Los datos son ficticios.
// Con Esfera Latam se reemplaza por la conexion a Computrabajo, Magneto, Elempleo y LinkedIn, o por el formulario de postulacion.
return [{ json: { postulaciones: [
  { nombre: 'Laura Marcela Gomez Prieto', cedula: '1.020.345.678', email: 'laura.gomez@correo.co', fuente: 'Computrabajo', experiencia: 6, ciudad: 'Bogota', salario: 8500000, cv: 'Jefe de ventas en retail, gestion comercial de equipos de 12 personas, cumplimiento de metas.' },
  { nombre: 'Andres Felipe Cardona Ruiz', cedula: '79.456.123', email: 'andres.cardona@correo.co', fuente: 'LinkedIn', experiencia: 4, ciudad: 'Medellin', salario: 7000000, cv: 'Ejecutivo comercial en retail, ventas y cumplimiento de metas.' },
  { nombre: 'Andres Felipe Cardona Ruiz', cedula: '79456123', email: 'andres.cardona@correo.co', fuente: 'Elempleo', experiencia: 4, ciudad: 'Medellin', salario: 7000000, cv: 'Ejecutivo comercial en retail, ventas y cumplimiento de metas.' },
  { nombre: 'Julian Torres', cedula: 'A12-345', email: 'julian.torres@correo.co', fuente: 'Magneto', experiencia: 1, ciudad: 'Cali', salario: 15000000, cv: 'Recien egresado, busco mi primera oportunidad.' },
  { nombre: 'Sofia Vargas Mejia', cedula: '52.789.456', email: 'sofia.vargas@correo.co', fuente: 'LinkedIn', experiencia: 8, ciudad: 'Bogota', salario: 9500000, cv: 'Directora comercial, gestion comercial, equipos, retail, metas.' }
] } }];`,
    },
  },
  output: [{ postulaciones: [] }],
});

const webhookPost = trigger({
  type: 'n8n-nodes-base.webhook',
  version: 2.2,
  config: {
    name: 'Postulacion recibida (webhook)',
    position: [224, 192],
    parameters: { httpMethod: 'POST', path: 'esferalatam-postulacion-demo', options: {} },
  },
});

const config = node({
  type: 'n8n-nodes-base.set',
  version: 3.4,
  config: {
    name: 'Configuracion',
    position: [448, 96],
    parameters: {
      mode: 'manual',
      includeOtherFields: true,
      assignments: {
        assignments: [
          { id: 'e-c1', name: 'mailRRHH', type: 'string', value: 'franciscoandino@ai-q.fit' },
          { id: 'e-c2', name: 'empresa', type: 'string', value: 'Esfera Latam (demo)' },
          { id: 'e-c3', name: 'urlEtapa', type: 'string', value: 'https://fedeandino.app.n8n.cloud/webhook/esferalatam-etapa-demo' },
        ],
      },
      options: {},
    },
  },
  output: [{ mailRRHH: 'x', empresa: 'x', urlEtapa: 'x', postulaciones: [] }],
});

const leerRegistrados = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Leer candidatos ya registrados',
    position: [672, 96],
    alwaysOutputData: true,
    parameters: { resource: 'row', operation: 'get', dataTableId: TABLA, returnAll: true },
  },
  output: [{ id: 1 }],
});

const validar = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Validar, deduplicar y puntuar',
    position: [896, 96],
    parameters: {
      jsCode: `const base = $('Configuracion').first().json;
const existentes = $input.all().map((i) => i.json).filter((r) => r && r.cedula);
const lista = base.postulaciones || (base.body ? [base.body] : []);
// DEMO: la vacante y sus criterios estan aca. Con Esfera Latam salen del pedido del cliente o de su sistema de seleccion.
const VACANTE = { nombre: 'Gerente Comercial - cliente retail (confidencial)', palabras: ['ventas', 'gestion comercial', 'equipos', 'retail', 'metas'], ciudades: ['Bogota'], salarioMax: 9000000 };
const sinTilde = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
const limpiar = (r) => String(r || '').split('.').join('').split(' ').join('').split('-').join('').toUpperCase();
// La cedula colombiana no lleva digito verificador: se controla que sea numerica y de 6 a 10 cifras.
const docValido = (r) => { const c = limpiar(r); return c.length >= 6 && c.length <= 10 && c.split('').every((x) => x >= '0' && x <= '9'); };
const ahora = $now.setZone('America/Bogota');
const vistos = {};
return lista.map((p, k) => {
  const ced = limpiar(p.cedula);
  const valido = docValido(p.cedula);
  const dupTabla = existentes.some((e) => e.cedula === ced && e.vacante === VACANTE.nombre);
  const dupLote = !!vistos[ced];
  if (valido) vistos[ced] = true;
  const cv = sinTilde(p.cv);
  const hits = VACANTE.palabras.filter((w) => cv.indexOf(w) >= 0);
  const ptsPalabras = Math.min(40, hits.length * 10);
  const exp = Number(p.experiencia) || 0;
  const ptsExp = exp >= 5 ? 25 : (exp >= 2 ? 15 : (exp >= 1 ? 8 : 0));
  const ptsCiudad = VACANTE.ciudades.indexOf(sinTilde(p.ciudad).replace(/^./, (c) => c.toUpperCase())) >= 0 ? 15 : 0;
  const salario = Number(p.salario) || 0;
  const ptsSalario = salario === 0 ? 10 : (salario <= VACANTE.salarioMax ? 20 : (salario <= VACANTE.salarioMax * 1.2 ? 10 : 0));
  const puntaje = ptsPalabras + ptsExp + ptsCiudad + ptsSalario;
  const detalle = 'Palabras clave ' + ptsPalabras + '/40 (' + (hits.length ? hits.join(', ') : 'ninguna') + ') / experiencia ' + ptsExp + '/25 / ciudad ' + ptsCiudad + '/15 / salario ' + ptsSalario + '/20';
  let etapa = 'Postulado';
  let estado = puntaje < 40 ? 'Pendiente de revision - coincidencia baja' : 'Pendiente de revision';
  if (!valido) { etapa = 'Descartado'; estado = 'Descartado: el documento de identidad no es valido'; }
  else if (dupTabla || dupLote) { etapa = 'Descartado'; estado = 'Descartado: postulacion duplicada'; }
  return { json: { candidato_id: 'ESF-' + $execution.id + '-' + (k + 1), fecha_postulacion: ahora.toFormat('dd/MM/yyyy HH:mm'), vacante: VACANTE.nombre, nombre: p.nombre, cedula: valido ? ced : String(p.cedula || ''), email: p.email || '', fuente: p.fuente || '', experiencia_anios: exp, ciudad: p.ciudad || '', pretension_salario: salario, puntaje, detalle_puntaje: detalle, etapa, fecha_etapa: ahora.toFormat('dd/MM/yyyy'), estado } };
});`,
    },
  },
  output: [{ candidato_id: 'x', nombre: 'x', cedula: 'x', etapa: 'Postulado', puntaje: 80 }],
});

const guardar = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Guardar candidatos en la tabla',
    position: [1120, 96],
    parameters: {
      resource: 'row',
      operation: 'insert',
      dataTableId: TABLA,
      columns: {
        mappingMode: 'defineBelow',
        value: {
          candidato_id: expr('{{ $json.candidato_id }}'),
          fecha_postulacion: expr('{{ $json.fecha_postulacion }}'),
          vacante: expr('{{ $json.vacante }}'),
          nombre: expr('{{ $json.nombre }}'),
          cedula: expr('{{ $json.cedula }}'),
          email: expr('{{ $json.email }}'),
          fuente: expr('{{ $json.fuente }}'),
          experiencia_anios: expr('{{ $json.experiencia_anios }}'),
          ciudad: expr('{{ $json.ciudad }}'),
          pretension_salario: expr('{{ $json.pretension_salario }}'),
          puntaje: expr('{{ $json.puntaje }}'),
          detalle_puntaje: expr('{{ $json.detalle_puntaje }}'),
          etapa: expr('{{ $json.etapa }}'),
          fecha_etapa: expr('{{ $json.fecha_etapa }}'),
          estado: expr('{{ $json.estado }}'),
        },
        schema: [
          { id: 'candidato_id', displayName: 'candidato_id', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'fecha_postulacion', displayName: 'fecha_postulacion', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'vacante', displayName: 'vacante', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'nombre', displayName: 'nombre', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'cedula', displayName: 'cedula', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'email', displayName: 'email', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'fuente', displayName: 'fuente', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'experiencia_anios', displayName: 'experiencia_anios', required: false, defaultMatch: false, display: true, type: 'number', canBeUsedToMatch: true },
          { id: 'ciudad', displayName: 'ciudad', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'pretension_salario', displayName: 'pretension_salario', required: false, defaultMatch: false, display: true, type: 'number', canBeUsedToMatch: true },
          { id: 'puntaje', displayName: 'puntaje', required: false, defaultMatch: false, display: true, type: 'number', canBeUsedToMatch: true },
          { id: 'detalle_puntaje', displayName: 'detalle_puntaje', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'etapa', displayName: 'etapa', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'fecha_etapa', displayName: 'fecha_etapa', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'estado', displayName: 'estado', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
        ],
      },
      options: {},
    },
  },
  output: [{ id: 1 }],
});

const armarResumen = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Armar resumen para RR.HH.',
    position: [1344, 96],
    parameters: {
      jsCode: `const cfg = $('Configuracion').first().json;
const filas = $('Validar, deduplicar y puntuar').all().map((i) => i.json);
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const m = (n) => '$' + String(Number(n)).replace(/([0-9])(?=([0-9]{3})+$)/g, '$1.') + ' COP';
const ahora = $now.setZone('America/Bogota').toFormat('dd/MM/yyyy HH:mm');
const validas = filas.filter((x) => x.etapa === 'Postulado').sort((a, b) => b.puntaje - a.puntaje);
const descartadas = filas.filter((x) => x.etapa === 'Descartado');
const boton = (u, txt, c) => '<a href="' + esc(u) + '" style="display:inline-block;background:' + c + ';color:#fff;text-decoration:none;padding:6px 14px;border-radius:4px;margin-right:8px;font-size:13px;">' + txt + '</a>';
let h = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#333;">';
h += '<p><b>' + filas.length + ' postulaciones recibidas</b> para ' + esc(filas[0] ? filas[0].vacante : '') + ': ' + validas.length + ' para revisar, ' + descartadas.length + ' descartada' + (descartadas.length === 1 ? '' : 's') + ' automaticamente.</p>';
validas.forEach((x) => {
  const color = x.puntaje >= 70 ? '#1e7e34' : (x.puntaje >= 40 ? '#b9770e' : '#777');
  const base = cfg.urlEtapa + '?id=' + encodeURIComponent(x.candidato_id) + '&e=';
  h += '<div style="border-left:4px solid ' + color + ';padding:6px 14px;margin:14px 0;"><p style="margin:0 0 4px;"><b>' + esc(x.nombre) + '</b> - CC ' + esc(x.cedula) + ' - ' + esc(x.fuente) + '</p>';
  h += '<p style="margin:0 0 4px;">Puntaje de coincidencia: <b style="color:' + color + ';">' + x.puntaje + '/100</b> - ' + x.experiencia_anios + ' anos de experiencia - ' + esc(x.ciudad) + ' - aspiracion ' + m(x.pretension_salario) + '</p>';
  h += '<p style="margin:0 0 8px;color:#777;font-size:12px;">' + esc(x.detalle_puntaje) + '</p>';
  h += '<p style="margin:0;">' + boton(base + 'avanzar', 'Preseleccionar', '#1e7e34') + boton(base + 'descartar', 'Descartar', '#c0392b') + '</p></div>';
});
if (descartadas.length) {
  h += '<p><b>Descartadas automaticamente:</b></p><ul>';
  descartadas.forEach((x) => { h += '<li>' + esc(x.nombre) + ' (' + esc(x.fuente) + '): ' + esc(x.estado) + '</li>'; });
  h += '</ul>';
}
h += '<p style="color:#777;font-size:12px;">El puntaje es una ayuda para ordenar la revision, no una decision: la seleccion la hace el consultor de Esfera Latam. Los botones solo funcionan con el workflow activo.</p>';
h += '<p style="color:#9e9e9e;font-size:12px;">Corrida ' + esc($execution.id) + ' - ' + ahora + ' - Embudo de reclutamiento - ' + esc(cfg.empresa) + ' - datos de ejemplo</p></div>';
return [{ json: { para: cfg.mailRRHH, asunto: '[Esfera Latam demo] ' + validas.length + ' candidato' + (validas.length === 1 ? '' : 's') + ' para revisar' + (descartadas.length ? ' - ' + descartadas.length + ' descartado' + (descartadas.length === 1 ? '' : 's') : ''), html: h } }];`,
    },
  },
  output: [{ para: 'x', asunto: 'x', html: 'x' }],
});

const enviarResumen = node({
  type: 'n8n-nodes-base.gmail',
  version: 2.2,
  config: {
    name: 'Enviar resumen a RR.HH.',
    position: [1568, 96],
    parameters: {
      sendTo: expr('{{ $json.para }}'),
      subject: expr('{{ $json.asunto }}'),
      message: expr('{{ $json.html }}'),
      options: { appendAttribution: false },
    },
    credentials: { gmailOAuth2: GMAIL },
  },
  output: [{ id: 'x' }],
});

const webhookEtapa = trigger({
  type: 'n8n-nodes-base.webhook',
  version: 2.2,
  config: {
    name: 'Decision del consultor (link del mail)',
    position: [0, 512],
    parameters: { httpMethod: 'GET', path: 'esferalatam-etapa-demo', responseMode: 'responseNode', options: {} },
  },
});

const configEtapas = node({
  type: 'n8n-nodes-base.set',
  version: 3.4,
  config: {
    name: 'Configuracion (etapas)',
    position: [224, 512],
    parameters: {
      mode: 'manual',
      includeOtherFields: true,
      assignments: {
        assignments: [
          { id: 'e-e1', name: 'mailRRHH', type: 'string', value: 'franciscoandino@ai-q.fit' },
          { id: 'e-e2', name: 'empresa', type: 'string', value: 'Esfera Latam (demo)' },
          { id: 'e-e3', name: 'urlEtapa', type: 'string', value: 'https://fedeandino.app.n8n.cloud/webhook/esferalatam-etapa-demo' },
        ],
      },
      options: {},
    },
  },
  output: [{ mailRRHH: 'x', empresa: 'x', urlEtapa: 'x', query: { id: 'x', e: 'avanzar' } }],
});

const buscar = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Buscar al candidato',
    position: [448, 512],
    alwaysOutputData: true,
    parameters: {
      resource: 'row',
      operation: 'get',
      dataTableId: TABLA,
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'candidato_id', condition: 'eq', keyValue: expr('{{ $json.query.id }}') }] },
      limit: 1,
    },
  },
  output: [{ id: 1 }],
});

const decidir = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Decidir el paso',
    position: [672, 512],
    parameters: {
      jsCode: `const cfg = $('Configuracion (etapas)').first().json;
const q = cfg.query || {};
const fila = $input.all().map((i) => i.json).find((r) => r && r.candidato_id);
// Etapas de una busqueda de headhunting: la terna es lo que se presenta al cliente.
const SIG = { 'Postulado': 'Preseleccionado', 'Preseleccionado': 'Entrevista', 'Entrevista': 'Terna al cliente', 'Terna al cliente': 'Contratado' };
const esc2 = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pagina = (t, x, c) => '<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:60px auto;padding:24px;border-left:6px solid ' + c + ';"><h2 style="margin-top:0;">' + t + '</h2><p>' + x + '</p></div>';
if (!fila) return [{ json: { cambio: false, pagina: pagina('No encontramos al candidato', 'El link no corresponde a ningun candidato registrado.', '#c0392b') } }];
if (fila.etapa === 'Contratado' || fila.etapa === 'Descartado') return [{ json: { cambio: false, pagina: pagina('Este proceso ya esta cerrado', esc2(fila.nombre) + ' figura como ' + fila.etapa.toLowerCase() + '.', '#b9770e') } }];
if (q.e !== 'avanzar' && q.e !== 'descartar') return [{ json: { cambio: false, pagina: pagina('Accion no valida', 'El link no trae una accion valida.', '#c0392b') } }];
const descarta = q.e === 'descartar';
const nueva = descarta ? 'Descartado' : SIG[fila.etapa];
const estado = descarta ? 'Descartado por el consultor' : (nueva === 'Contratado' ? 'Contratado: cerrar la busqueda y pasar al onboarding' : 'En curso');
return [{ json: { cambio: true, candidato_id: fila.candidato_id, nombre: fila.nombre, cedula: fila.cedula, vacante: fila.vacante, etapaAnterior: fila.etapa, nuevaEtapa: nueva, siguiente: SIG[nueva] || '', estado, fecha_etapa: $now.setZone('America/Bogota').toFormat('dd/MM/yyyy'), pagina: pagina('Candidato: ' + nueva, esc2(fila.nombre) + ' paso de ' + fila.etapa + ' a ' + nueva + '. Se aviso al consultor.', descarta ? '#c0392b' : '#1e7e34') } }];`,
    },
  },
  output: [{ cambio: true, candidato_id: 'x', nombre: 'x', nuevaEtapa: 'Entrevista', estado: 'En curso', fecha_etapa: '01/01/2026', pagina: 'x' }],
});

const hayPaso = node({
  type: 'n8n-nodes-base.if',
  version: 2.2,
  config: {
    name: 'Hay un paso nuevo?',
    position: [896, 512],
    parameters: {
      conditions: {
        options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 1 },
        conditions: [{ leftValue: expr('{{ $json.cambio }}'), operator: { type: 'boolean', operation: 'true', singleValue: true } }],
        combinator: 'and',
      },
      looseTypeValidation: true,
      options: {},
    },
  },
});

const actualizar = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Actualizar etapa en la tabla',
    position: [1120, 416],
    parameters: {
      resource: 'row',
      operation: 'update',
      dataTableId: TABLA,
      matchType: 'allConditions',
      filters: { conditions: [{ keyName: 'candidato_id', condition: 'eq', keyValue: expr('{{ $json.candidato_id }}') }] },
      columns: {
        mappingMode: 'defineBelow',
        value: {
          etapa: expr('{{ $json.nuevaEtapa }}'),
          fecha_etapa: expr('{{ $json.fecha_etapa }}'),
          estado: expr('{{ $json.estado }}'),
        },
        schema: [
          { id: 'etapa', displayName: 'etapa', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'fecha_etapa', displayName: 'fecha_etapa', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'estado', displayName: 'estado', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
        ],
      },
      options: {},
    },
  },
  output: [{ id: 1 }],
});

const armarAviso = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Armar aviso del paso',
    position: [1344, 416],
    parameters: {
      jsCode: `const cfg = $('Configuracion (etapas)').first().json;
const x = $('Decidir el paso').first().json;
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const boton = (u, txt, c) => '<a href="' + esc(u) + '" style="display:inline-block;background:' + c + ';color:#fff;text-decoration:none;padding:6px 14px;border-radius:4px;margin-right:8px;font-size:13px;">' + txt + '</a>';
const base = cfg.urlEtapa + '?id=' + encodeURIComponent(x.candidato_id) + '&e=';
const descartado = x.nuevaEtapa === 'Descartado';
const contratado = x.nuevaEtapa === 'Contratado';
const color = descartado ? '#c0392b' : '#1e7e34';
let cuerpo = '<p><b>' + esc(x.nombre) + '</b> - CC ' + esc(x.cedula) + ' - ' + esc(x.vacante) + '</p><p>Paso de <b>' + esc(x.etapaAnterior) + '</b> a <b style="color:' + color + ';">' + esc(x.nuevaEtapa) + '</b>.</p>';
if (contratado) cuerpo += '<p>Siguiente paso: cerrar la busqueda y pasar sus datos al alta de personal del cliente.</p>';
else if (!descartado) cuerpo += '<p>' + boton(base + 'avanzar', 'Avanzar a ' + esc(x.siguiente), '#1e7e34') + boton(base + 'descartar', 'Descartar', '#c0392b') + '</p>';
cuerpo += '<p style="color:#9e9e9e;font-size:12px;">' + esc(x.candidato_id) + ' - ' + esc(cfg.empresa) + ' - Embudo de reclutamiento</p>';
return [{ json: { para: cfg.mailRRHH, asunto: '[Esfera Latam demo] ' + x.nombre + ': ' + x.nuevaEtapa, html: '<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#333;"><div style="border-left:4px solid ' + color + ';padding:6px 14px;">' + cuerpo + '</div></div>' } }];`,
    },
  },
  output: [{ para: 'x', asunto: 'x', html: 'x' }],
});

const enviarAviso = node({
  type: 'n8n-nodes-base.gmail',
  version: 2.2,
  config: {
    name: 'Enviar aviso del paso',
    position: [1568, 416],
    parameters: {
      sendTo: expr('{{ $json.para }}'),
      subject: expr('{{ $json.asunto }}'),
      message: expr('{{ $json.html }}'),
      options: { appendAttribution: false },
    },
    credentials: { gmailOAuth2: GMAIL },
  },
  output: [{ id: 'x' }],
});

const responderOk = node({
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {
    name: 'Responder (paso registrado)',
    position: [1792, 416],
    parameters: {
      respondWith: 'text',
      responseBody: expr('{{ $("Decidir el paso").first().json.pagina }}'),
      options: { responseCode: 200, responseHeaders: { entries: [{ name: 'Content-Type', value: 'text/html; charset=utf-8' }] } },
    },
  },
});

const responderSin = node({
  type: 'n8n-nodes-base.respondToWebhook',
  version: 1.5,
  config: {
    name: 'Responder (sin cambios)',
    position: [1120, 608],
    parameters: {
      respondWith: 'text',
      responseBody: expr('{{ $("Decidir el paso").first().json.pagina }}'),
      options: { responseCode: 200, responseHeaders: { entries: [{ name: 'Content-Type', value: 'text/html; charset=utf-8' }] } },
    },
  },
});

const vigilancia = trigger({
  type: 'n8n-nodes-base.scheduleTrigger',
  version: 1.3,
  config: {
    name: 'Vigilancia diaria',
    position: [0, 832],
    parameters: { rule: { interval: [{ triggerAtHour: 8 }] } },
  },
});

const configVig = node({
  type: 'n8n-nodes-base.set',
  version: 3.4,
  config: {
    name: 'Configuracion (vigilancia)',
    position: [224, 832],
    parameters: {
      mode: 'manual',
      includeOtherFields: true,
      assignments: {
        assignments: [
          { id: 'e-v1', name: 'mailRRHH', type: 'string', value: 'franciscoandino@ai-q.fit' },
          { id: 'e-v2', name: 'empresa', type: 'string', value: 'Esfera Latam (demo)' },
        ],
      },
      options: {},
    },
  },
  output: [{ mailRRHH: 'x', empresa: 'x' }],
});

const leerTodos = node({
  type: 'n8n-nodes-base.dataTable',
  version: 1.1,
  config: {
    name: 'Leer candidatos',
    position: [448, 832],
    parameters: { resource: 'row', operation: 'get', dataTableId: TABLA, returnAll: true },
  },
  output: [{ id: 1 }],
});

const vencidas = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Buscar tareas vencidas',
    position: [672, 832],
    parameters: {
      jsCode: `const cfg = $('Configuracion (vigilancia)').first().json;
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Dias maximos que un candidato puede quedar en cada etapa antes de contarse como tarea vencida. Se acuerda con Esfera Latam.
const SLA = { 'Postulado': 2, 'Preseleccionado': 3, 'Entrevista': 5, 'Terna al cliente': 5 };
const aFecha = (s) => { const p = String(s).slice(0, 10).split('/'); return Date.UTC(Number(p[2]), Number(p[1]) - 1, Number(p[0])); };
const h = $now.setZone('America/Bogota');
const hoy = Date.UTC(h.year, h.month - 1, h.day);
const filas = $input.all().map((i) => i.json).filter((x) => x.candidato_id);
const porEtapa = {};
const vencidas = [];
filas.forEach((x) => {
  porEtapa[x.etapa] = (porEtapa[x.etapa] || 0) + 1;
  if (SLA[x.etapa] == null) return;
  const dias = Math.round((hoy - aFecha(x.fecha_etapa)) / 86400000);
  if (dias > SLA[x.etapa]) vencidas.push({ x, dias, max: SLA[x.etapa] });
});
if (!vencidas.length) return [];
let html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#333;"><p><b>' + vencidas.length + ' tarea' + (vencidas.length === 1 ? '' : 's') + ' vencida' + (vencidas.length === 1 ? '' : 's') + ' en las busquedas abiertas</b></p>';
vencidas.forEach((v) => { html += '<div style="border-left:4px solid #b9770e;padding:4px 12px;margin:10px 0;"><b>' + esc(v.x.nombre) + '</b> - ' + esc(v.x.vacante) + '<br>Lleva ' + v.dias + ' dias en <b>' + esc(v.x.etapa) + '</b> (maximo acordado: ' + v.max + ').</div>'; });
html += '<p style="margin-top:14px;"><b>Estado del embudo:</b> ' + Object.keys(porEtapa).map((k) => esc(k) + ' ' + porEtapa[k]).join(' - ') + '</p>';
html += '<p style="color:#9e9e9e;font-size:12px;">' + esc(cfg.empresa) + ' - vigilancia diaria</p></div>';
return [{ json: { para: cfg.mailRRHH, asunto: '[Esfera Latam demo] ' + vencidas.length + ' tarea' + (vencidas.length === 1 ? '' : 's') + ' vencida' + (vencidas.length === 1 ? '' : 's'), html } }];`,
    },
  },
  output: [{ para: 'x', asunto: 'x', html: 'x' }],
});

const enviarVencidas = node({
  type: 'n8n-nodes-base.gmail',
  version: 2.2,
  config: {
    name: 'Enviar tareas vencidas',
    position: [896, 832],
    parameters: {
      sendTo: expr('{{ $json.para }}'),
      subject: expr('{{ $json.asunto }}'),
      message: expr('{{ $json.html }}'),
      options: { appendAttribution: false },
    },
    credentials: { gmailOAuth2: GMAIL },
  },
  output: [{ id: 'x' }],
});

const nota = sticky(
  '## Embudo de reclutamiento - demo para Esfera Latam\nTres entradas en un workflow. 1) Postulacion (webhook POST o a mano con cinco ejemplos): valida el documento, detecta duplicados, calcula un puntaje de coincidencia con la vacante, guarda todo en la tabla y manda al consultor el resumen con botones. 2) Avance de etapa (link del mail): Postulado, Preseleccionado, Entrevista, Terna al cliente y Contratado. 3) Vigilancia diaria 08:00: tareas vencidas por dias en etapa. El puntaje ordena la revision; decide el consultor. Vacante, criterios y plazos son de ejemplo, con datos ficticios.',
  [],
  { color: 4, width: 608, height: 240, position: [-448, 224] },
);

export default workflow('esferalatam-embudo-demo', 'Esfera Latam - Embudo de reclutamiento (demo)')
  .add(manual)
  .to(ejemplo)
  .to(config)
  .to(leerRegistrados)
  .to(validar)
  .to(guardar)
  .to(armarResumen)
  .to(enviarResumen)
  .add(webhookPost)
  .to(config)
  .add(webhookEtapa)
  .to(configEtapas)
  .to(buscar)
  .to(decidir)
  .to(hayPaso.onTrue(actualizar.to(armarAviso.to(enviarAviso.to(responderOk)))).onFalse(responderSin))
  .add(vigilancia)
  .to(configVig)
  .to(leerTodos)
  .to(vencidas)
  .to(enviarVencidas)
  .add(nota);
