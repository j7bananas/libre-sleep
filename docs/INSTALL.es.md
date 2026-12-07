# 📲 Guía de instalación — Libre Sleep (Android)

**Idiomas:** [English](INSTALL.md) · **Español**

Esta guía explica todas las formas de instalar **Libre Sleep** en Android, ordenadas de la más cómoda a la más técnica. Solo necesitas **una** de ellas.

---

## ⚠️ Primero: solo Android — no existe F-Droid para iPhone

- **F-Droid es una tienda de aplicaciones exclusiva de Android.** **No existe F-Droid para iOS/iPhone** y no existirá: Apple no permite tiendas de terceros ni la instalación de apps sin firmar como hace Android.
- Libre Sleep se desarrolla y distribuye actualmente **solo para Android**.
- En iPhone necesitarías la App Store, TestFlight o herramientas de instalación lateral como AltStore/SideStore, ninguna de las cuales está soportada por este proyecto hoy. No esperes una versión iOS a corto plazo.

> **Resumen:** F-Droid = Android. Si alguien te ofrece “F-Droid para iPhone”, es una estafa.

---

## Requisitos

| Elemento | Mínimo |
|---|---|
| Versión de Android | 8.0 (API 26) |
| Almacenamiento libre | ~50 MB |
| Internet | **No es necesario** para usar la app (solo para descargarla una vez) |
| Cuenta | Ninguna |
| Root | No hace falta |

---

## Método 1 — Instalar desde F-Droid (recomendado para la mayoría)

F-Droid es una tienda de aplicaciones Android libre y de código abierto que solo distribuye software FOSS. Libre Sleep está diseñada para publicarse allí.

> **Estado:** antes de la primera versión estable, Libre Sleep **todavía no está en el repositorio oficial de F-Droid**. Mientras tanto, usa el Método 2 (GitHub Releases). Los pasos siguientes son el procedimiento definitivo una vez publicada, y también funcionan con un **repositorio F-Droid autoalojado**.

### 1.1 Instalar el cliente F-Droid

1. En tu móvil Android, abre el navegador y ve a **https://f-droid.org**.
2. Pulsa **“Download F-Droid”** para descargar el APK oficial.
   - Opcionalmente, verifica la huella de firma del APK publicada en el sitio de F-Droid.
3. Android pedirá permitir instalaciones desde el navegador:
   - Ve a **Ajustes → Aplicaciones → Acceso especial → Instalar aplicaciones desconocidas** (la ruta cambia según el fabricante).
   - Selecciona tu navegador y activa **“Permitir desde esta fuente”**.
4. Abre el `F-Droid.apk` descargado y pulsa **Instalar**.
5. Abre F-Droid. En el primer inicio descarga e indexa el repositorio de apps: espera unos segundos.

> **Consejo:** también puedes instalar F-Droid desde otra tienda de confianza, pero el APK oficial de `f-droid.org` es la fuente recomendada.

### 1.2 Añadir el repositorio de Libre Sleep

**Si Libre Sleep está en el repositorio oficial de F-Droid** (tras la publicación):

1. Abre F-Droid → **Ajustes** (icono de engranaje) → **Repositorios**.
2. Comprueba que la entrada **“F-Droid”**, que apunta a `https://f-droid.org/repo`, esté activada.
3. No hace falta ningún repositorio adicional.

**Si usas un repositorio autoalojado** (por ejemplo, el servidor F-Droid propio del proyecto):

1. Abre F-Droid → **Ajustes** → **Repositorios** → **+** (Añadir repositorio).
2. Introduce la URL del repositorio, por ejemplo:
   ```
   https://TU-DOMINIO.example/fdroid/repo
   ```
3. Introduce la huella del repositorio si te la piden (publicada en la web del proyecto).
4. Pulsa **Añadir**, luego **Aceptar** y **Actualizar** para refrescar el índice.

### 1.3 Instalar Libre Sleep

1. En F-Droid, pulsa el icono de búsqueda y escribe **Libre Sleep**.
2. Abre la página de la app. Comprueba el nombre del desarrollador y el ID del paquete (`app.libresleep`).
3. Pulsa **Instalar**.
4. Espera la descarga e instalación. F-Droid verifica automáticamente la firma del APK.

### 1.4 Mantenerla actualizada

- F-Droid muestra la pestaña **Actualizaciones** cuando hay una versión nueva.
- Activa **Ajustes → Buscar actualizaciones automáticamente** si quieres comprobaciones en segundo plano (F-Droid sí necesita red para actualizar; Libre Sleep no).

> **Regla de firmas:** F-Droid firma las apps con su propia clave. Si antes instalaste el APK de GitHub, F-Droid se negará a actualizarlo. **Desinstala primero la versión de GitHub** (perderás los datos salvo que los hayas exportado).

---

## Método 2 — Instalar el APK desde GitHub Releases

Usa este método si quieres la última compilación antes de la publicación en F-Droid, o si prefieres GitHub.

### 2.1 Descargar el APK

1. Abre la página de **Releases** del proyecto:
   `https://github.com/j7bananas/libre-sleep/releases`
2. Elige la última versión.
3. Descarga el archivo llamado como `libresleep-vX.Y.Z.apk`.
4. Opcionalmente descarga `SHA256SUMS.txt` para verificar la integridad.

### 2.2 Verificar el checksum (recomendado)

En un ordenador (o en Termux en el móvil):

```bash
sha256sum libresleep-vX.Y.Z.apk
# Compara la salida con el valor de SHA256SUMS.txt
```

Si los hashes coinciden, el archivo no se corrompió ni se manipuló en tránsito.

### 2.3 Permitir la instalación desde el navegador/gestor de archivos

Android bloquea la instalación lateral por defecto:

1. **Ajustes → Aplicaciones → Acceso especial → Instalar aplicaciones desconocidas**.
2. Elige la app con la que abrirás el APK (Chrome, Archivos, etc.).
3. Activa **Permitir desde esta fuente**.

En algunos fabricantes la ruta es:
- Samsung: **Ajustes → Seguridad y privacidad → Instalar apps desconocidas**
- Xiaomi/MIUI: **Ajustes → Protección de la privacidad → Permisos especiales → Instalar apps desconocidas**
- Pixel/AOSP: **Ajustes → Aplicaciones → Acceso especial → Instalar apps desconocidas**

### 2.4 Instalar

1. Abre el APK descargado desde la notificación o el gestor de archivos.
2. Pulsa **Instalar**.
3. Si **Play Protect** muestra un aviso de desarrollador desconocido, pulsa **Más detalles → Instalar de todos modos**. Es normal en apps distribuidas fuera de Google Play; la verificación del checksum anterior es tu control de integridad.
4. Abre la app.

> **Regla de firmas:** las compilaciones de GitHub Releases y de F-Droid pueden usar claves distintas. Para cambiar entre ellas hay que desinstalar primero.

---

## Método 3 — Compilar el APK desde el código fuente

Para desarrolladores, revisores y mantenedores de F-Droid. Produce un APK que compilas y firmas tú mismo.

### 3.1 Requisitos previos

| Herramienta | Versión |
|---|---|
| Git | cualquiera reciente |
| Node.js | 20 LTS o superior |
| npm | incluido con Node |
| JDK | 17 |
| Android SDK | Platform 35 + Build-Tools |
| Expo CLI | vía `npx` (no hace falta instalación global) |

Configura la ruta del SDK:

```bash
export ANDROID_HOME="$HOME/Android/Sdk"
export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator"
```

### 3.2 Clonar e instalar dependencias

```bash
git clone https://github.com/j7bananas/libre-sleep.git
cd libre-sleep/libresleep-expo
npm ci        # o: npm install
```

### 3.3 Generar el proyecto Android nativo

Libre Sleep usa **generación nativa continua** de Expo: la carpeta `android/` se genera, nunca se edita a mano.

```bash
npx expo prebuild -p android --clean
```

### 3.4 Compilar un APK de release en local

**Compilación debug (la más rápida, para probar):**

```bash
cd android
./gradlew assembleDebug
# Salida: android/app/build/outputs/apk/debug/app-debug.apk
```

**Compilación release (requiere un keystore):**

1. Crea un keystore **fuera del repositorio** (nunca lo subas):

```bash
keytool -genkeypair -v \
  -keystore ~/libresleep-release.jks \
  -alias libresleep \
  -keyalg RSA -keysize 4096 -validity 10000
```

2. Configura la firma con variables de entorno o un archivo `keystore.properties` **ignorado por git**:

```properties
# android/keystore.properties  (NO SUBIR)
storeFile=/home/tu-usuario/libresleep-release.jks
storePassword=********
keyAlias=libresleep
keyPassword=********
```

3. Compila:

```bash
cd android
./gradlew assembleRelease
# Salida: android/app/build/outputs/apk/release/app-release.apk
```

4. Instala en un dispositivo conectado por USB:

```bash
adb install -r app/build/outputs/apk/release/app-release.apk
```

### 3.5 Opcional: compilación en la nube con EAS

Expo Application Services puede compilar en la nube:

```bash
npx eas-cli@latest build -p android --profile production
```

> Nota: EAS es un servicio en la nube, así que la **compilación** sí necesita internet. La app resultante sigue sin permiso de red. Para F-Droid, usa una compilación local reproducible.

---

## Método 4 — Vista previa de desarrollo (colaboradores)

Es la forma más rápida de ver y modificar la interfaz. Requiere un ordenador, un cable USB y **Expo Go** en el móvil.

### 4.1 Preparar el teléfono

1. Activa **Opciones de desarrollador**: Ajustes → Acerca del teléfono → pulsa **Número de compilación** 7 veces.
2. Activa **Depuración USB**: Ajustes → Sistema → Opciones de desarrollador → **Depuración USB**.
3. Conecta el teléfono por USB y acepta el aviso **“¿Permitir depuración USB?”**.
4. Instala **Expo Go** desde Google Play (o el APK oficial de expo.dev).

### 4.2 Verificar la conexión

```bash
adb devices
# Esperado: <serial>   device
```

Si aparece `unauthorized`, desbloquea el teléfono y acepta el aviso. Si no aparece nada, prueba `adb kill-server && adb devices` y revisa el cable USB.

### 4.3 Iniciar la app

```bash
cd libre-sleep/libresleep-expo
npm install
npx expo start --android
```

Expo compila el bundle JS y lo lanza en Expo Go en el teléfono. Cada vez que guardes un archivo, **Fast Refresh** actualizará la pantalla.

**Vista previa web (sin teléfono):**

```bash
npx expo start --web
```

> El modo desarrollo usa el bundler Metro a través de tu red local/USB. Es **solo para desarrollo**: la app de producción no tiene permiso de internet.

---

## Primer inicio: permisos y configuración

Libre Sleep solo pide lo que necesita, y puedes denegar los permisos opcionales.

| Permiso | Para qué | ¿Obligatorio? |
|---|---|---|
| **Notificaciones** | Notificación persistente del servicio en primer plano al rastrear | Sí para rastrear |
| **Micrófono** | Análisis opcional de sonido/ronquidos (nunca se guarda audio crudo) | Opcional |
| **Actividad física** | Mejor clasificación del movimiento | Opcional |
| **Alarmas y recordatorios** (Android 12+) | Hora exacta de la alarma inteligente | Sí para alarmas |
| **Exención de optimización de batería** | Evita que el sistema mate el rastreador por la noche | Recomendado |
| **Internet** | — | **Nunca se solicita** |

### Lista de comprobación recomendada en el primer inicio

1. Abre la app y completa la breve introducción.
2. Concede **Notificaciones** cuando te lo pida.
3. Permite **Micrófono** solo si quieres análisis asistido por audio.
4. Permite **Alarmas y recordatorios** para que la alarma inteligente se dispare con exactitud.
5. Exime la app de la optimización de batería:
   **Ajustes → Aplicaciones → Libre Sleep → Batería → Sin restricciones** (la ruta varía).
6. Programa una alarma de prueba para dentro de unos minutos y confirma que suena con la pantalla bloqueada.
7. Haz una noche de prueba y revisa el hipnograma por la mañana.

### Comprueba tú mismo la promesa de “sin internet”

- **Ajustes → Aplicaciones → Libre Sleep → Permisos**: no debe haber ninguna entrada de red/internet.
- **Ajustes → Aplicaciones → Libre Sleep → Datos móviles / Wi-Fi**: la app no debería aparecer o mostrar consumo cero.
- Opcionalmente usa un cortafuegos (por ejemplo, NetGuard) y confirma que Libre Sleep nunca solicita conexión.

---

## Desinstalar, cambiar de canal y copias de seguridad

- **Desinstalar:** mantén pulsado el icono → Información de la app → Desinstalar. Como `allowBackup=false`, Android no guardará una copia en la nube.
- **Cambiar GitHub ↔ F-Droid:** desinstala primero la versión actual (firmas distintas). Exporta los datos que te importen antes de desinstalar.
- **Copias de seguridad:** Libre Sleep **no** soporta `adb backup` ni la copia en la nube de Google a propósito. Usa la función de exportación cifrada propia de la app (cuando esté disponible) y guarda el archivo en un lugar seguro.

---

## Solución de problemas

| Problema | Solución |
|---|---|
| `Aplicación no instalada` | Firma distinta o descarga corrupta. Desinstala la versión anterior, vuelve a descargar y verifica el SHA-256. |
| `Hubo un problema al analizar el paquete` | El APK está incompleto. Descárgalo de nuevo con una conexión estable. |
| Play Protect bloquea la instalación | Es normal en apps de instalación lateral. Verifica el checksum y elige **Instalar de todos modos**. |
| F-Droid no muestra la app | Refresca los repositorios (Ajustes → Repositorios → Actualizar) y confirma la URL/huella del repo. |
| F-Droid no puede actualizar el APK de GitHub | Claves de firma distintas. Desinstala y vuelve a instalar desde F-Droid. |
| `adb: no devices found` | Activa la depuración USB, acepta el aviso, prueba otro cable/puerto, `adb kill-server`. |
| `npx expo start --android` no abre nada | Expo Go debe estar instalado; comprueba `adb devices`; prueba `npx expo start` y escanea el QR. |
| La alarma no suena por la noche | Concede permiso de alarmas exactas y exención de batería; prueba con la pantalla bloqueada. |
| El rastreo se detiene tras unas horas | Desactiva la optimización de batería para Libre Sleep y mantén la notificación en primer plano. |

---

## iOS / iPhone

**No existe F-Droid para iOS** y Libre Sleep no tiene actualmente una versión para iOS.

- F-Droid es una tienda FOSS exclusiva de Android.
- Las apps de iPhone deben venir de la App Store, TestFlight o instalación lateral empresarial/autofirmada (AltStore, SideStore, TrollStore en versiones concretas).
- Soportar iOS requeriría un proyecto nativo aparte, firma de desarrollador de Apple y un modelo de distribución distinto: fuera de alcance por ahora.

Si alguna vez existe una versión iOS, se documentará aquí con su propia guía de instalación.

---

<p align="center">¿Dudas? Abre un issue en GitHub.</p>
