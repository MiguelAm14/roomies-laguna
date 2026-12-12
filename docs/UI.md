# UI — Hospedaje y roomies (estilo "volante limpio")

Cómo se ve y se comporta la interfaz. Todo el CSS y JSX del frontend sigue este archivo.
Diseño final (lienzo): https://claude.ai/artifact/FCXHoTDWi2tpzE7oWGD4d4. Páginas **Escritorio**, **Celular** (incluye estados y variantes del detalle) y **Componentes** (Encabezado, Tarjeta, Contacto, Pie).
Exploración de estilos (historial): https://claude.ai/artifact/UbN5vPv6sgWEfPTncxsNe8.
Páginas, rutas y niveles: `docs/REQUISITOS_PROYECTO_FINAL.md` (sección 0.1). Datos: `docs/API.md`.

> El lienzo es para que el equipo vea el diseño (pide iniciar sesión en claude.ai). **El agente se guía por este archivo**, que tiene todo lo necesario para programar las pantallas.

---

## 1. Idea en una frase

Los avisos se ven como **volantes pegados en la facultad**: blanco, tinta negra y azul, precio con **marcatexto amarillo** y bordes gruesos. Todo es plano y sencillo; el único detalle llamativo son las **tiras para arrancar el WhatsApp** en el detalle del aviso.

Principios:

- **Sencillo de programar:** casi todo se resuelve con `border`, `background` y `font-weight`. Nada de sombras, degradados ni animaciones.
- **Texto primero:** en el listado las tarjetas son de **puro texto**. Las fotos solo se ven al abrir el aviso.
- **Un solo elemento especial:** las tiras de contacto. No inventar más adornos.
- **Funciona en celular** desde el principio (ver sección 6).

---

## 2. Tokens

Definirlos una sola vez en `frontend/src/index.css` y usar siempre las variables.

```css
@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&display=swap");

:root {
  /* Colores */
  --blanco: #FFFFFF;      /* fondo de todo */
  --tinta: #17181C;       /* texto principal y bordes */
  --azul: #1E3A8A;        /* títulos de avisos, enlaces, botón principal, chip activo */
  --amarillo: #F5E64A;    /* marcatexto: precio, logo, botón Buscar */
  --gris-borde: #9AA3B2;  /* bordes de inputs, líneas punteadas de las tiras */
  --gris-texto: #4B5563;  /* texto secundario (notas, "Publicado por…") */
  --gris-fondo: #DDE2EA;  /* espacio de foto mientras carga */
  --rojo: #B42318;        /* solo mensajes de error */

  /* Tipografía */
  --fuente: "Bricolage Grotesque", system-ui, sans-serif;

  /* Bordes y medidas */
  --borde: 2px solid var(--tinta);
  --ancho-max: 1180px;
}

* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: var(--fuente);
  color: var(--tinta);
  background: var(--blanco);
}
a { color: var(--azul); }
:focus-visible { outline: 3px solid var(--azul); outline-offset: 2px; }
```

### Archivos de estilos

- `src/index.css`: tokens, `body`, enlaces, foco y clases comunes (`.contenedor`, `.boton`, `.boton-principal`, `.boton-secundario`, `.boton-buscar`, `.boton-peligro`, `.campo`, `.error-campo`, `.etiqueta-rentado`).
- Un `.css` por componente o página con el mismo nombre, importado en su `.jsx`: `TarjetaAviso.jsx` → `import "./TarjetaAviso.css"`.
- Clases en español, minúsculas y con guiones, empezando por el nombre del componente: `.tarjeta-aviso`, `.tarjeta-precio`, `.contacto-tiras`.
- La versión de celular va al final de cada archivo: `@media (max-width: 767px) { … }`.

### Colores: cuándo usar cada uno

| Color | Se usa para | No usar para |
|---|---|---|
| Tinta `#17181C` | Texto normal, todos los bordes | Fondos grandes |
| Azul `#1E3A8A` | Títulos de avisos, tipo/colonia, enlaces, botón principal, chip activo | Texto largo |
| Amarillo `#F5E64A` | Fondo del precio, "laguna" del logo, botón Buscar | Texto (no se lee) ni fondos grandes |
| Grises | Bordes de inputs, notas secundarias, espacio de foto | Títulos |
| Rojo `#B42318` | Solo mensajes de error | Botones o decoración |

### Tipografía

Una sola familia: **Bricolage Grotesque** (400 normal, 600 seminegrita, 800 negrita).

| Elemento | Escritorio | Celular | Peso |
|---|---|---|---|
| Título de página (h1) | 40px | 30px | 800 |
| Título del detalle (h1) | 48px | 32px | 800 |
| Subtítulos (h2) | 22px | 19–20px | 600 |
| Título de tarjeta | 24px | 22px | 800, azul |
| Precio | 24px (tarjeta), 32px (detalle) | 21px / 26px | 800, fondo amarillo |
| Texto normal | 16–17px | 16px | 400 |
| Tipo y colonia, notas | 13–15px | 13–14px | 400 |

- `line-height`: 1.1 en títulos, 1.6 en listas y párrafos.
- Textos largos con `max-width: 640px`.
- **Sentence case** siempre ("Publicar aviso", no "Publicar Aviso"). Nada en MAYÚSCULAS.

### Espaciado y forma

- Espacios en múltiplos de 4: `8, 12, 16, 20, 24, 32, 40px`.
- Contenedor: `max-width: var(--ancho-max); margin: 0 auto; padding: 0 32px` (16px en celular).
- **Bordes rectos:** `border-radius: 0` en todo. Bordes de 2px color tinta.
- **Sin sombras, sin degradados, sin transparencias decorativas.**

---

## 3. Componentes

Cada uno en `src/components/`, un archivo por componente.

### `Encabezado`

```
┌──────────────────────────────────────────────────────────────────────────┐
│ roomies[laguna]   Buscar  Mis avisos  Guardados     Entrar  [Publicar aviso] │
└──────────────────────────────────────────────────────────────────────────┘  ← borde inferior 2px
```

- Logo: "roomies" en 800 + "laguna" con fondo amarillo. Lleva a `/`.
- Enlace de la página actual: subrayado grueso (`text-decoration-thickness: 2px; text-underline-offset: 6px`).
- Sin sesión: "Entrar". Con sesión: nombre del usuario y "Salir". Admin: además "Usuarios".
- "Mis avisos" y "Guardados" (nivel 3) solo aparecen con sesión.
- "Publicar aviso": botón principal (azul). Sin sesión lleva a `/login`.
- Celular: logo + botón de menú (44×44, borde 2px, ícono de 3 líneas, `aria-label="Abrir menú"`); el menú se abre debajo como lista.

### Botones

| Tipo | Estilo | Ejemplos |
|---|---|---|
| Principal | Fondo azul, texto blanco, 600 | Publicar aviso, Entrar para ver el WhatsApp, Guardar cambios |
| Buscar | Fondo amarillo, borde 2px tinta, texto tinta 800 | Buscar |
| Secundario | Fondo blanco, borde 2px tinta | Marcar como rentado, Cancelar, Hacer admin |
| Peligro | Fondo blanco, borde 2px y texto rojo | Eliminar aviso (solo admin) |

- Padding `12px 18px`, alto mínimo **44px**.
- Hover: solo cambia el fondo (azul más oscuro `#142A66`, amarillo más oscuro `#E8D832`, gris claro `#F1F3F6` en secundarios). Sin transiciones.
- Usar siempre `<button>` o `<a>`/`<Link>` reales, nunca `div` con `onClick`.

### Campos de formulario

- `<label>` arriba del campo (13px), siempre presente.
- Input/select: `font: inherit; font-size: 16px; padding: 10px 12px; border: 1.5px solid var(--gris-borde); border-radius: 0`.
- Error: borde rojo y mensaje debajo en 14px rojo ("Escribe una renta mayor a 0").
- Selector de municipio: primera opción **"Toda La Laguna"** y después los 5 municipios: Torreón, Gómez Palacio, Lerdo, Matamoros y Francisco I. Madero.
- El campo de colonia se etiqueta **"Colonia o localidad"** (sirve para ejidos y localidades como El Coyote).

### `BuscadorSugerencias` (campo "¿Qué buscas?")

```
¿Qué buscas?
[ tecno                         ]
┌───────────────────────────────┐  ← borde 2px tinta, pegado al campo
│ Tecnológico          Torreón  │  ← 44px de alto; colonia en tinta, municipio en gris 14px
│ Tecnológico de La…  Gómez P.  │
└───────────────────────────────┘
```

- Aparece al escribir **3 letras o más**; antes no se pide nada. Espera ~300 ms desde la última tecla (`setTimeout` en un `useEffect`, limpiándolo en el return).
- Máximo 6 opciones. Municipios primero, con la palabra "Municipio" en gris a la derecha.
- Cada opción es un `<button>` de ancho completo; hover y opción activa con fondo `#F1F3F6`. Flechas ↑/↓ para moverse, Enter elige, Esc cierra.
- Sin coincidencias: no se muestra la lista (el usuario puede buscar igual con "Buscar").
- La búsqueda ignora acentos: "torreon" sugiere "Torreón". Lo que se muestra siempre es el nombre oficial con acento.

### `Chip` (características)

- Botón con borde 2px, padding `8px 14px`, 15px.
- Inactivo: fondo blanco, texto tinta. **Activo:** fondo azul, texto blanco (`aria-pressed="true"`).
- En formularios (Publicar) se usan igual, como selección múltiple.
- Celular: fila con scroll horizontal (`overflow-x: auto; white-space: nowrap`).
- Ojo: el chip **"Amueblado"** no es una etiqueta; en la URL se manda como `amueblado=true`. Los demás chips van en `etiquetas=`.

### `TarjetaAviso` (listado, guardados, mis avisos)

Siempre de **puro texto**. Toda la tarjeta es un `<Link>` al detalle.

```
┌──────────────────────────────────┐  ← borde 2px tinta
│ Cuarto en Tecnológico, Torreón        (13px azul)
│ Cuarto amueblado cerca              (24px 800 azul)
│ del ITL
│ ▓$2,800 al mes▓                     (24px 800, fondo amarillo)
│ ✓ Ideal para estudiantes            (15px, line-height 1.6)
│ ✓ Cerca de universidad
│ ✓ Internet incluido
│ [cámara] 3 fotos                    (14px azul; solo si tiene fotos)
└──────────────────────────────────┘
```

- Padding `18px 20px 20px`.
- Texto de la primera línea: `{tipo} en {colonia}, {municipio}` (ej. "Departamento en El Coyote, Matamoros").
- Precio con formato `$2,800 al mes` (usar `toLocaleString("es-MX")`).
- Etiquetas como lista `<ul>` sin viñetas, cada una con "✓ ".
- **Rentado:** en *Mis avisos* y *Guardados*, etiqueta "Rentado" (fondo tinta, texto blanco, 13px) arriba del título y el precio tachado.
- Hover: el título se subraya. Nada más.
- (Nivel 3) Con sesión, en el detalle hay un botón secundario "Guardar" / "Quitar de guardados".
- **Acciones debajo de la tarjeta** (fuera del enlace, separadas por borde 2px): en *Mis avisos* "Marcar como rentado" + "Editar" (o "Marcar como disponible" si está rentado); en *Guardados* "Quitar de guardados".

Cuadrícula del listado:

```css
.avisos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 28px;
  align-items: start; /* cada tarjeta conserva su altura, como volantes */
}
```

### `Galeria` (solo en el detalle, nivel 3)

- Solo aparece si el aviso tiene fotos. **Sin fotos no se muestra nada en su lugar.**
- Foto grande `aspect-ratio: 3 / 2; object-fit: cover; border: var(--borde)`, máx. 640px de ancho.
- Debajo, miniaturas en 3 columnas (`<button>` con `aria-label="Ver foto 2"`); la seleccionada con borde azul de 3px.
- Mientras carga: fondo `--gris-fondo`.

### `ContactoTiras` (el elemento especial)

```
┌──────────────────────────────────┐  ← borde 2px tinta
│ ¿Te interesa?                  (20px 800)
│ Entra con tu cuenta y arranca una tira
│ para escribirle por WhatsApp.
├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤  ← línea punteada 2px gris
│ 8 │ 8 │ 8 │ 8 │ 8 │ 8 │        ← 6 tiras, texto vertical
│ 7 │ 7 │ 7 │ 7 │ 7 │ 7 │
│ … │ … │ … │ … │ … │ … │
├──────────────────────────────────┤
│   [ Entrar para ver el WhatsApp ]  (botón principal, ancho completo)
└──────────────────────────────────┘
```

- Tiras: `display: grid; grid-template-columns: repeat(6, minmax(0, 1fr))`, separadas por línea punteada 2px gris; texto con `writing-mode: vertical-rl; transform: rotate(180deg)`, alto 110–120px.
- **Sin sesión:** tiras en gris con el número oculto (`87• ••• ••••`) y botón "Entrar para ver el WhatsApp" → `/login`.
- **Con sesión:** se pide `GET /avisos/:id/contacto`; las tiras muestran el número en azul y cada una es un enlace a `https://wa.me/52{telefono}?text=…`. El botón cambia a "Escribir por WhatsApp".
- Si el usuario es el dueño del aviso, en lugar de este recuadro se muestran sus acciones: "Marcar como rentado" / "Marcar como disponible" y (nivel 3) "Editar".

### Estados de carga, error y vacío

| Estado | Qué se muestra |
|---|---|
| Cargando | Texto "Cargando avisos…" (no spinners animados) |
| Error | Recuadro con borde rojo 2px: "No pudimos cargar los avisos. Revisa tu conexión e intenta de nuevo." + botón secundario "Reintentar" |
| Vacío (listado) | "No hay avisos con esos filtros." + botón secundario "Quitar filtros" |
| Vacío (Mis avisos) | "Todavía no publicas ningún aviso." + botón principal "Publicar aviso" |
| Vacío (Guardados) | "Aún no guardas avisos. Usa \"Guardar\" en los que te interesen." + enlace "Buscar cuartos" |

Cómo se ven: lienzo, página Celular ("Listado: cargando / error / sin resultados").

### `Pie`

Borde superior 2px. Texto 14px: "roomies laguna, para Torreón, Gómez Palacio, Lerdo, Matamoros y Francisco I. Madero".

---

## 4. Pantallas

### Inicio `/` y Listado `/avisos`

Comparten diseño. Inicio muestra el título grande y los avisos más recientes; el listado muestra los resultados de los filtros (que viven en la URL).

```
[Encabezado]
Cuartos y roomies en La Laguna                         ← h1 40px 800
┌─────────────────────────────────────────────────────────────┐
│ ¿Qué buscas? [________]  Municipio [Toda La ▾]  Tipo [Todos ▾]  Renta máx. [____]  [Buscar] │
└─────────────────────────────────────────────────────────────┘
[Ideal para estudiantes] [Internet incluido] [Pet friendly] [Solo mujeres] …   ← chips
6 avisos en La Laguna                          Ordenar por: más coincidencias
┌─────────┐ ┌─────────┐ ┌─────────┐
│ Tarjeta │ │ Tarjeta │ │ Tarjeta │
└─────────┘ └─────────┘ └─────────┘
[Pie]
```

- **Tipo:** selector con "Todos los tipos" y los 4 de `TIPOS`, entre Municipio y Renta máx. (en el lienzo no aparece, pero va).
- **Ordenar por:** `<select>` con "Más recientes" (`recientes`), "Menor precio" (`precio_asc`), "Mayor precio" (`precio_desc`) y "Más coincidencias" (`relevancia`). Esta última solo aparece si hay chips activos, y en ese caso es la opción por defecto.
- **Contador:** "1 aviso" / "6 avisos" + "en La Laguna" o "en {municipio}".
- **Inicio:** pide `GET /avisos` y muestra los 6 primeros (los más recientes), con el enlace "Ver todos los avisos" a `/avisos`.
- Al pulsar "Buscar", los filtros se escriben en la URL; el listado vuelve a pedir los avisos cada vez que la URL cambia.

### Detalle `/avisos/:id`

```
[Encabezado]
Volver a los resultados
┌──────────────────────────────────────┐   ┌───────────────────┐
│ Cuarto en Tecnológico, Torreón         │   │ ContactoTiras     │
│ Cuarto amueblado cerca del ITL  (48px) │   │                   │
│ ▓$2,800 al mes▓                        │   │                   │
│ Publicado por Ana López hace 3 días    │   └───────────────────┘
│ [Galería, si tiene fotos]              │   (Eliminar aviso: solo admin)
│ ✓ Ideal para estudiantes …   (18px)    │
│ Sobre el lugar                         │
│ Descripción…                           │
└──────────────────────────────────────┘
```

Dos columnas con `display: flex; flex-wrap: wrap; gap: 48px`: contenido `flex: 999 1 560px`, contacto `flex: 1 1 320px; max-width: 400px`. Si el aviso está rentado: etiqueta "Rentado" arriba del título y el recuadro de contacto dice "Este lugar ya se rentó.".

### Publicar `/avisos/nuevo` (y Editar, nivel 3)

```
Publicar aviso                                      ← h1
┌ Formulario, una columna, max-width 640px ─────────┐
│ Título              [__________________________]  │
│ Tipo [Cuarto ▾]          Municipio [Torreón ▾]     │
│ Colonia o localidad [__________________________]  │
│ Renta al mes        [$______]   [ ] Amueblado      │
│ Características     [chip] [chip] [chip] …        │
│ Descripción         [__________________________]  │
│ WhatsApp (10 dígitos) [__________]                 │
│ Fotos (opcional, hasta 3)  [Elegir fotos]  ← nivel 3│
│ [Publicar aviso]  Cancelar                         │
└────────────────────────────────────────────────────┘
```

Validación en el cliente antes de enviar; errores debajo de cada campo. Al publicar: ir al detalle del aviso nuevo.

Editar (nivel 3) usa la misma página: título "Editar aviso", campos ya llenos y botón "Guardar cambios"; al guardar vuelve al detalle.

### Mis avisos `/mis-avisos` y Guardados `/guardados`

Misma cuadrícula de `TarjetaAviso` con sus acciones debajo (ver `TarjetaAviso`). *Mis avisos* lleva arriba a la derecha el botón "Publicar aviso".

### Usuarios `/admin/usuarios` (solo admin)

Escritorio: una `<table>` con columnas Nombre, Correo, Rol y acción; rol "Admin" como etiqueta azul. Celular: lista apilada (nombre y rol, correo debajo, botón). Botón secundario "Hacer admin" / "Quitar admin"; la fila del propio admin dice "Tu cuenta" y no tiene botón.

### Login `/login` y Registro `/registro`

Formulario centrado de una columna, `max-width: 420px`, dentro de un recuadro con borde 2px. Enlace para cambiar entre uno y otro ("¿No tienes cuenta? Regístrate").

### 404

"No encontramos esta página." + enlace "Ir a los avisos".

---

## 5. Textos de la interfaz

- Español de México, tuteo, frases cortas. Sentence case.
- Los botones dicen lo que hacen, con verbo: "Publicar aviso", "Buscar", "Guardar", "Marcar como rentado", "Entrar para ver el WhatsApp". Nunca "Enviar" o "Aceptar" a secas.
- La misma acción se llama igual en todos lados: si el botón dice "Publicar aviso", el mensaje después dice "Aviso publicado".
- Errores: qué pasó y cómo arreglarlo, sin disculpas ni "Error:". Ej. "Ese correo ya tiene cuenta. Entra con tu contraseña."
- Sin "por favor", sin signos de admiración, sin "exitosamente".
- Moneda: `$2,800 al mes`. Fechas relativas: "hace 3 días". Ambas salen de `src/utils/formato.js`: `formatoRenta(2800)` con `toLocaleString("es-MX")` y `haceCuanto(fecha)` con `Intl.RelativeTimeFormat("es-MX")`.

---

## 6. Celular

Un solo punto de quiebre: **768px**.

| En celular (< 768px) | Cómo |
|---|---|
| Encabezado | Logo + botón de menú; los enlaces van en el menú desplegable |
| Contenedor | `padding: 0 16px` |
| Buscador | Campos apilados; municipio y tipo en una fila de 2 columnas; renta máx. debajo; botón Buscar a lo ancho |
| Chips | Una fila con scroll horizontal |
| Tarjetas | Una columna (la cuadrícula `auto-fill` lo hace sola) |
| Detalle | Una columna, en este orden: título → precio → **ContactoTiras** → galería → características → descripción |
| Toques | Todo lo clicable mide al menos 44×44px |

Usar unidades `px`/`rem` y `flex-wrap`; nada de anchos fijos mayores a 390px.

---

## 7. Accesibilidad mínima

- Cada input con su `<label>`. Botones solo de ícono con `aria-label`.
- Foco visible en todo (`:focus-visible`, ya definido en los tokens).
- Contraste: texto sobre blanco en tinta o azul; nunca texto amarillo ni gris claro para información importante. (Las tiras grises sin sesión son decorativas: el botón de abajo dice qué hacer.)
- Imágenes de avisos con `alt` descriptivo: "Foto 1 de Cuarto amueblado cerca del ITL".
- Chips con `aria-pressed`.

---

## 8. Lo que NO se hace

Para que no parezca "generado por IA" y para mantenerlo simple:

- ❌ Sombras (`box-shadow`), degradados, `border-radius`, transparencias decorativas.
- ❌ Animaciones de entrada, efectos al pasar el mouse sobre cada tarjeta, spinners decorativos.
- ❌ Fotos o ilustraciones en las tarjetas del listado. Imágenes genéricas o de relleno.
- ❌ Volantes chuecos, cinta adhesiva, fondo de pared (se probó y se descartó).
- ❌ Emojis en la interfaz. Íconos solo como SVG de línea simple (cámara, menú) y el "✓" de las listas.
- ❌ Etiquetas en MAYÚSCULAS, textos tipo "Descubre tu hogar ideal", palabras infladas.
- ❌ Librerías de UI o de estilos (Tailwind, MUI, Bootstrap, styled-components).
- ❌ Más colores que los de la sección 2.
