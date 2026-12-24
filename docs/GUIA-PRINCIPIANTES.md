# Guía para principiantes

> Para alguien que está aprendiendo informática. **No hace falta saber React, ni
> git, ni TypeScript.** Solo hay que seguir los pasos y copiar los comandos.
>
> Si algo no funciona, al final hay una sección de **problemas comunes** y un
> **glosario** con las palabras raras.

**Índice**

1. [Qué es cada cosa](#1-qué-es-cada-cosa)
2. [Instalación (solo la primera vez)](#2-instalación-solo-la-primera-vez)
3. [Ver la web en tu computador](#3-ver-la-web-en-tu-computador)
4. [Añadir una canción con el editor](#4-añadir-una-canción-con-el-editor)
5. [Publicarla para que la vea todo el mundo](#5-publicarla-para-que-la-vea-todo-el-mundo)
6. [Problemas comunes](#6-problemas-comunes)
7. [Glosario](#7-glosario)

---

## 1. Qué es cada cosa

Hay **dos versiones** de la misma web. Es importante no confundirlas:

| | Web publicada | Servidor de desarrollo |
|---|---|---|
| **Dirección** | `https://wachin.github.io/strings-of-heaven/` | `http://127.0.0.1:5173/` |
| **Quién la ve** | Todo el mundo, desde cualquier celular | **Solo tú**, en tu computador |
| **Para qué sirve** | Es la web de verdad | Es tu taller para probar |
| **Cuándo se actualiza** | Cuando alguien publica los cambios | Al instante, mientras escribes código |
| **Necesita tener algo encendido** | No, vive en internet | **Sí**, un programa corriendo |

### ¿Qué es eso del "servidor de desarrollo"?

Cuando programas una web, el navegador no puede abrir el archivo directamente,
porque la web está partida en muchos archivos que se piden unos a otros. Hace
falta un programa que **se los vaya sirviendo** al navegador. Ese programa es el
**servidor de desarrollo**.

Piénsalo como un mesero: tú (el navegador) pides la página, y el mesero (el
servidor) te va trayendo los archivos. Además, el mesero está pendiente de la
cocina: **si cambias el código, te trae la versión nueva sin que tengas que hacer
nada** (eso se llama *recarga automática*).

El servidor de desarrollo **solo funciona mientras ese programa está encendido**.
Si lo cierras, la dirección `http://127.0.0.1:5173/` deja de responder.

### ¿Por qué el servidor se apagaba solo?

Si te dijeron «el servidor se cayó», fue por esto:

Cada vez que un asistente de IA ejecuta un comando, ese comando corre dentro de
una **caja temporal aislada**. La caja se crea al empezar el comando y **se
destruye al terminar**. Es como un salón de clases que se vacía y se apaga
después de cada clase: cualquier cosa que hayas dejado encendida dentro, se
apaga también.

Entonces, si el asistente enciende el servidor dentro de su caja, ese servidor
muere cuando la caja se destruye. **No es un error del proyecto**: es cómo
funcionan esas cajas.

**La solución es simple: enciéndelo tú**, en tu propia terminal. Ahí el servidor
vive hasta que tú lo apagues o cierres la ventana.

---

## 2. Instalación (solo la primera vez)

Abre una **terminal** (la aplicación negra donde se escriben comandos) y escribe
estos comandos **uno por uno**, esperando a que cada uno termine.

Primero, entra en la carpeta del proyecto:

```bash
cd ~/AndroidD1/strings-of-heaven
```

> `cd` significa *change directory* (cambiar de carpeta). Si tu proyecto está en
> otra ruta, escribe la tuya. Puedes comprobar dónde estás con `pwd`.

Instala las piezas que necesita la web (tarda un rato):

```bash
npm install
cd web && npm install
cd ..
```

Instala la pieza que necesita el editor de canciones:

```bash
pip install -r tools/song-editor/requirements.txt
```

Si no dio errores, ya está. **Esto no hay que repetirlo cada vez.**

---

## 3. Ver la web en tu computador

Este es el comando que buscabas:

```bash
cd web && npm run dev
```

Vas a ver algo así:

```
  VITE v5.4.21  ready in 279 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.28:5173/
```

Ahora abre tu navegador y entra a:

### 👉 http://127.0.0.1:5173/

**Muy importante: no cierres la terminal.** Mientras esa ventana esté abierta y
mostrando ese texto, el servidor está encendido. Si la cierras, la web deja de
funcionar.

Para **apagarlo**, vuelve a la terminal y pulsa:

```
Ctrl + C
```

> `Ctrl + C` es la forma universal de decirle a un programa en la terminal
> «detente». No rompe nada.

### Si te sale «el puerto ya está en uso»

Significa que ya había un servidor encendido. Búscalo y mátalo así:

```bash
lsof -ti:5173 | xargs kill
```

Y vuelve a empezar con `cd web && npm run dev`.

---

## 4. Añadir una canción con el editor

El editor es un programa de escritorio (una ventana normal, con botones) que
guarda las canciones en un archivo dentro del proyecto.

### 4.1 Abrirlo

En una terminal (puede ser otra ventana distinta a la del servidor):

```bash
cd ~/AndroidD1/strings-of-heaven
python tools/song-editor/main.py
```

Se abre una ventana con un formulario parecido al de la web.

### 4.2 Rellenar la canción

Arriba a la izquierda está la lista **Published catalog** (lo que ya está
publicado). Para empezar una canción nueva pulsa **＋ New song**.

Luego rellena los campos:

| Campo | Qué poner |
|---|---|
| **Title** | El título de la canción |
| **Artist** | Quién la canta o la escribió |
| **Content type** | Normalmente `Chords` |
| **Difficulty** | Qué tan difícil te parece |
| **Capo** | Poner el capo de la guitarra. **0 = sin capo** |
| **Key (sounding)** | La tonalidad real. Si no la sabes, déjalo vacío |
| **Tuning** | Normalmente `Standard` |
| **BPM** | La velocidad. Si no la sabes, deja **0** |
| **Time signature** | Normalmente `4/4` |
| **Performance notes** | Consejos para tocarla (opcional) |

### 4.3 Escribir la letra con los acordes

En el recuadro grande **Song body** va la letra. Hay **4 reglas**:

1. Las secciones van entre corchetes: `[Verse 1]`, `[Chorus]`, `[Bridge]`
2. Los acordes van **solos en su propia línea**, encima de la línea de letra
3. Cada acorde va **alineado encima de la sílaba** donde cambia
4. Deja una **línea en blanco** entre secciones

Ejemplo (cópialo y pégalo para probar):

```
[Verse 1]
G               Em
Como el ciervo busca por las aguas,
      C      G         C    D
así clama mi alma por ti Señor.

[Chorus]
D           G        Em
Mi alma tiene sed de ti,
      C        G       C     D
solo tu puedes satisfacer.
```

### 4.4 Comprobar que quedó bien

A la derecha verás dos ayudas:

- **Live preview**: cómo se verá la canción, con los acordes en color ámbar.
- **Chords found (N)**: la lista de acordes que el programa detectó.

Si un acorde **no** aparece en esa lista, casi siempre es porque lo escribiste en
la misma línea que la letra. Muévelo a su propia línea.

Abajo del todo, un mensaje te dice si está todo correcto:

- `✓ Ready to save` → puedes guardar
- `✗ ...` → falta algo (por ejemplo, el título)

### 4.5 Guardar

Pulsa **Save JSON** (o `Ctrl + S`).

El archivo se guarda en:

```
shared/data/catalog/<nombre-de-la-canción>.json
```

Arriba, en **Target file**, puedes ver exactamente dónde se va a guardar.

> ✅ **Si tienes la web abierta** (`cd web && npm run dev`), en cuanto guardas la
> canción la página se recarga sola y aparece en `/songs`, en el grupo
> **Published catalog**, con la etiqueta verde **Catalog**. No hace falta
> reiniciar el servidor.

### 4.6 Aprovechar las canciones antiguas

Si quieres revisar una de las **288 canciones** que ya existían, pulsa
**Import from Catalogo/\*.txt…**

Se abre un archivo de texto, el programa lo lee y **rellena el formulario por
ti**: título, artista, tonalidad y la letra con acordes. Tú lo revisas, lo
corriges si hace falta, y lo guardas con **Save JSON**.

> A veces el programa avisa en la barra de abajo de algo que no pudo adivinar
> (por ejemplo, «No key found»). No es un error: solo te pide que lo revises tú.

---

## 5. Publicarla para que la vea todo el mundo

Guardar el archivo **no** publica la canción. Solo la deja lista en tu
computador. Para que aparezca en la web y en los celulares hay que **publicar**.

### Si sabes usar git (3 comandos)

```bash
cd ~/AndroidD1/strings-of-heaven
git add shared/data/catalog/
git commit -m "catalog: add <título de la canción>"
git push
```

Qué hace cada uno, en palabras simples:

- `git add` → aparta los archivos nuevos para incluirlos
- `git commit -m "..."` → toma una «foto» de esos cambios, con un mensaje
- `git push` → sube esa foto a GitHub

### Si no sabes usar git

No pasa nada. Guarda las canciones con el editor y **avísale a la persona que
administra el proyecto** para que las publique. Las canciones quedan guardadas
en `shared/data/catalog/` y no se pierden.

### Qué pasa después de publicar

GitHub hace lo siguiente **solo**, en más o menos un minuto:

1. Comprueba que el código no tenga errores
2. Ejecuta los tests
3. Construye la web (`Build web app`)
4. La publica en `https://wachin.github.io/strings-of-heaven/`

Puedes verlo en la pestaña **Actions** del repositorio en GitHub. Si los dos
recuadros salen en **verde**, todo fue bien.

**Dónde se ve la canción publicada:** entra a `/songs` (o **Songs** en el menú).
Aparece en el grupo **Published catalog**, con la etiqueta verde **Catalog**.
Esas canciones se ven **en todos los dispositivos** y en el navegador **no** tienen
botones Edit ni Delete (son de todo el mundo). Para corregir una, ábrela en el
editor de escritorio, guarda los cambios y vuelve a publicar.

> ⚠️ Justo después de publicar, es normal que durante **uno o dos minutos** falten
> archivos y la página se vea rara. Espera y recarga con `Ctrl + Shift + R`.

---

## 6. Problemas comunes

| Lo que ves | Qué significa | Qué hacer |
|---|---|---|
| `http://127.0.0.1:5173/` no abre nada | El servidor no está encendido | Ejecuta `cd web && npm run dev` y **deja la terminal abierta** |
| `npm: command not found` | No está instalado Node.js | Pide que instalen Node.js 20 o superior |
| `python: command not found` | No está instalado Python | Pide que instalen Python 3 |
| `ModuleNotFoundError: No module named 'PyQt6'` | Falta la pieza del editor | `pip install -r tools/song-editor/requirements.txt` |
| «esbuild was not found» al abrir el editor | Faltan las piezas de la web | `npm install` y luego `cd web && npm install` |
| El editor abre pero la vista previa está vacía | El campo **Song body** está vacío | Escribe la letra con acordes |
| Un acorde no aparece en «Chords found» | Está mezclado con la letra | Ponlo solo en su propia línea, encima |
| `Address already in use` | Ya hay un servidor encendido | `lsof -ti:5173 \| xargs kill` |
| Publiqué y no veo la canción | Todavía está publicando, o falta el `git push` | Espera 1–2 minutos y recarga con `Ctrl + Shift + R` |
| En el celular no aparece una canción que sí veo en el PC | Esa canción solo está en tu navegador, no publicada | Publícala con el editor + `git push` |

---

## 7. Glosario

| Palabra | Qué significa |
|---|---|
| **Terminal** | La ventana donde se escriben comandos en vez de hacer clic |
| **Comando** | Una instrucción escrita, como `cd web && npm run dev` |
| **`cd`** | *Change directory*: moverse a otra carpeta |
| **`&&`** | «Y luego»: ejecuta lo de la izquierda, y si sale bien, lo de la derecha |
| **`npm`** | El programa que instala y ejecuta las herramientas de JavaScript |
| **`pip`** | Lo mismo que `npm`, pero para Python |
| **Servidor** | Un programa que entrega páginas web a quien las pide |
| **Servidor de desarrollo** | Tu servidor privado, solo para probar en tu computador |
| **Puerto** | El «número de puerta» de un servidor. El nuestro es el `5173` |
| **`127.0.0.1`** | «Esta misma computadora». También se escribe `localhost` |
| **Repositorio** | La carpeta del proyecto, con todo su historial de cambios |
| **git** | El programa que guarda el historial y sube los cambios a GitHub |
| **commit** | Una «foto» de los cambios, con un mensaje que los describe |
| **push** | Subir tus commits a GitHub |
| **build** | Construir la versión final de la web, lista para publicar |
| **deploy** | Publicar esa versión para que la vea todo el mundo |
| **JSON** | Un formato de archivo de texto para guardar datos ordenados |
| **catálogo** | El conjunto de canciones publicadas en `shared/data/catalog/` |

---

**Atajos que conviene memorizar:**

```bash
# Ver la web en tu computador (deja la terminal abierta)
cd web && npm run dev

# Apagar el servidor
Ctrl + C

# Abrir el editor de canciones
python tools/song-editor/main.py

# Publicar las canciones nuevas
git add shared/data/catalog/
git commit -m "catalog: add <canción>"
git push
```
