# 🌙 Libre Sleep

> **Rastreador de sueño y despertador inteligente para Android, totalmente offline y centrado en la privacidad.**
> Código abierto, sin cuenta, sin anuncios, sin rastreadores… y sin permiso de `INTERNET`.

[![Licencia: GPL v3](https://img.shields.io/badge/Licencia-GPLv3-blue.svg)](LICENSE)
[![Plataforma: Android](https://img.shields.io/badge/Plataforma-Android-3ddc84.svg)](#requisitos)
[![Sin permiso de Internet](https://img.shields.io/badge/Red-ninguna-critical.svg)](#privacidad-y-seguridad)
[![Sin anuncios ni rastreadores](https://img.shields.io/badge/Anuncios%20y%20rastreadores-ninguno-success.svg)](#privacidad-y-seguridad)
[![Compatible con F-Droid](https://img.shields.io/badge/F--Droid-listo-1976d2.svg)](#f-droid)

**Idiomas:** [English](README.md) · **Español**

---

> ### 📲 Descargar el APK del prototipo
>
> **[⬇️ Descargar `libre-sleep-v1.0.0-alpha-arm64.apk`](https://github.com/j7bananas/libre-sleep/releases/download/v1.0.0-alpha/libre-sleep-v1.0.0-alpha-arm64.apk)**
> · 14,6 MB · `arm64-v8a` · Android 7.0+ (API 24+)
>
> `SHA-256: fdf5796b2b1dac5dc351977db750293d75d2a1fbe5fcb5f4558157f3bd54054c`
>
> Esta alpha está firmada con una **clave de depuración** solo para pruebas: no es la firma de F-Droid ni de producción. Pasos de instalación: [docs/INSTALL.es.md](docs/INSTALL.es.md).

---

## Descripción general

**Libre Sleep** es una aplicación Android de código abierto que analiza tu sueño mediante **fusión de sensores en el dispositivo** (acelerómetro + micrófono), clasifica las fases del sueño, te despierta suavemente durante el **sueño ligero** dentro de una ventana de tiempo configurable y muestra estadísticas históricas de tu descanso.

Está diseñada como una alternativa libre y privada a aplicaciones comerciales como *Sleep Cycle*:

- ❌ Sin cuenta, sin registro, sin nube.
- ❌ Sin anuncios, sin analíticas, sin rastreadores.
- ❌ Sin `android.permission.INTERNET`: la app es técnicamente incapaz de enviar datos a ningún sitio.
- ✅ Todos los datos se guardan localmente y **cifrados** (SQLCipher / Android Keystore en la hoja de ruta nativa).
- ✅ Software 100% libre bajo **GNU GPLv3**.

> **Estado del proyecto — nota honesta:** el repositorio contiene actualmente el **prototipo de interfaz** (Expo / React Native) y la documentación completa de arquitectura. El pipeline nativo de sensores, la base de datos cifrada, el motor de alarma inteligente y la publicación en F-Droid están en la [hoja de ruta](#hoja-de-ruta). Da una estrella al repo para seguir el progreso.

---

## ¿Por qué Libre Sleep frente a Sleep Cycle?

| Capacidad | Sleep Cycle (comercial) | **Libre Sleep** |
|---|---|---|
| Precio | Suscripción / freemium | **Gratis para siempre** |
| Requiere cuenta | Sí | **No** |
| Funciona totalmente offline | Limitado | **Sí, por diseño** |
| Código fuente auditable | No | **Sí (GPLv3)** |
| Anuncios / rastreadores | Sí | **Ninguno** |
| Ubicación de los datos | Nube del proveedor | **Solo tu dispositivo** |
| Almacenamiento local cifrado | No confirmado | **Sí (SQLCipher + Keystore, planificado)** |
| Grabación de audio crudo | Posible | **Nunca se escribe en disco** |
| Ruido blanco | Recursos descargados | **Generado proceduralmente** |
| Ventana de despertar inteligente | Sí | **Sí (configurable)** |

---

## Características

### Rastreo del sueño
- Actigrafía basada en acelerómetro con batching por FIFO de hardware para bajo consumo.
- Análisis opcional de micrófono con **búferes efímeros en RAM**: el audio crudo nunca se persiste.
- Clasificador por fusión de sensores de fases **Despierto / REM / Ligero / Profundo** en épocas de 30 segundos.
- Detección de eventos de ronquido, tos y ruido ambiental (sin almacenar contenido de voz).

### Despertador inteligente
- Ventana de despertar configurable (por ejemplo, 06:30 – 07:00).
- Te despierta en la primera transición a **sueño ligero** dentro de la ventana.
- Respaldo obligatorio al llegar a la hora límite, para que nunca te quedes dormido.
- Volumen en crescendo gradual (curva sigmoide), sin sustos estresantes.

### Sonidos para dormir
- **Ruido blanco, rosa y marrón** generado proceduralmente en tiempo real (sin archivos de audio pesados).
- Temporizador con desvanecimiento gradual.
- Ambientes mezclables (lluvia, viento, chimenea) con recursos CC0.

### Estadísticas
- Hipnograma (gráfica de fases del sueño) de cada noche.
- Tendencias semanales y mensuales, eficiencia del sueño y un **Índice de Calidad del Sueño** propio.
- Todas las estadísticas se calculan en el dispositivo: no se sube nada.

### Accesibilidad y diseño
- Interfaz Jetpack Compose / React Native con tema AMOLED negro puro.
- Objetivos táctiles grandes, etiquetas para lectores de pantalla, tipografía dinámica y soporte de movimiento reducido.

---

## Requisitos

- **Android 7.0 (API 24) o superior.**
- No se necesita conexión a internet en ningún momento.
- Opcional: micrófono, sensor de actividad física y exención de optimización de batería para una mejor precisión.

> **iOS / iPhone:** F-Droid es una tienda **exclusiva de Android**; no existe F-Droid para iOS. Consulta [docs/INSTALL.es.md](docs/INSTALL.es.md#ios--iphone) para más detalles.

---

## Instalación

📖 **Guía completa paso a paso (recomendada):**
- 🇪🇸 [docs/INSTALL.es.md](docs/INSTALL.es.md) — Español
- 🇬🇧 [docs/INSTALL.md](docs/INSTALL.md) — English

### Resumen rápido

| Método | Para quién | Dónde |
|---|---|---|
| **F-Droid** | La mayoría de usuarios, una vez publicado | Añadir el repositorio en F-Droid y buscar “Libre Sleep” |
| **GitHub Releases (APK)** | Quien quiera la última compilación ya | [Releases](../../releases) |
| **Compilar desde el código** | Desarrolladores y mantenedores de F-Droid | `npx expo prebuild` + Gradle |
| **Vista de desarrollo** | Colaboradores | Expo Go / `npx expo start --android` |

### Inicio rápido para desarrolladores

```bash
git clone https://github.com/j7bananas/libre-sleep.git
cd libre-sleep/libresleep-expo
npm install
npx expo start --android   # requiere un dispositivo conectado por USB + Expo Go
```

Verifica tipos y lint antes de enviar un pull request:

```bash
npx tsc --noEmit
npx expo lint
```

---

## Estructura del repositorio

```
libre-sleep/
├── README.md                 # Descripción general en inglés
├── README.es.md              # Esta descripción en español
├── LICENSE                   # GNU GPLv3
├── docs/
│   ├── INSTALL.md            # Guía de instalación Android / F-Droid (EN)
│   ├── INSTALL.es.md         # Guía de instalación Android / F-Droid (ES)
│   └── ARCHITECTURE.md       # Diseño del sistema, seguridad y hoja de ruta
├── libresleep-expo/          # Aplicación Expo / React Native
│   ├── app/                  # Pantallas de Expo Router (pestañas)
│   ├── src/                  # Componentes de UI y tema compartidos
│   ├── assets/               # Iconos y pantallas de inicio
│   └── app.json              # Configuración (sin permiso de INTERNET)
├── libresleep-gui.html       # Prototipo de interfaz HTML autónomo
└── index.html                # Página de presentación del proyecto
```

---

## Privacidad y seguridad

Libre Sleep se construye alrededor de la **minimización de datos** y el **procesamiento exclusivamente local**:

1. **Sin capacidad de red.** No se declara `android.permission.INTERNET`, por lo que ni la app ni sus dependencias pueden abrir sockets.
2. **Sin audio crudo en disco.** Las muestras del micrófono viven en un búfer circular en RAM; solo se usan características derivadas (energía, bandas espectrales).
3. **Cifrado en reposo.** Los registros de sueño se guardan en una base de datos SQLCipher cuya clave está envuelta por el **Android Keystore** (TEE / StrongBox).
4. **Sin extracción por copias de seguridad.** `android:allowBackup="false"` impide la extracción mediante `adb backup`.
5. **Bloqueo biométrico opcional.** Las pantallas sensibles (historial, ajustes, exportación de datos) pueden exigir `BiometricPrompt`.
6. **Manifiesto endurecido.** Todos los componentes usan `android:exported="false"`; los PendingIntent son inmutables; las pantallas sensibles usan `FLAG_SECURE`.

El diseño apunta a **OWASP MASVS-L2** y al OWASP Mobile Top 10. Consulta [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## F-Droid

Libre Sleep es **compatible con F-Droid por diseño**: sin dependencias propietarias, sin Google Play Services, sin Firebase, sin anuncios ni rastreadores y sin binarios de código cerrado.

La inclusión en el repositorio oficial de F-Droid requiere una compilación reproducible desde el código fuente. La receta de metadatos está preparada en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#5-metadatos-de-f-droid) y se enviará a `fdroiddata` cuando se etiquete la primera versión estable.

> **Importante:** F-Droid compila desde el código y firma con **su propia clave**. Un APK de F-Droid y otro de GitHub Releases pueden tener **firmas distintas**: desinstala uno antes de cambiar al otro.

---

## Hoja de ruta

- [x] Prototipo de interfaz (Expo Router, navegación de 6 pestañas, tema oscuro)
- [x] Diseño de arquitectura y seguridad
- [ ] Servicio de rastreo en primer plano + pipeline de sensores
- [ ] Clasificador de fases del sueño en el dispositivo
- [ ] Integración de SQLCipher + Android Keystore
- [ ] Motor de alarma inteligente (`AlarmManager.setAlarmClock`)
- [ ] Interfaz del generador de ruido procedural
- [ ] Pantallas de hipnograma y estadísticas
- [x] APK del prototipo publicado en GitHub Releases con SHA-256 (firmado con clave de depuración)
- [ ] Compilación reproducible + firma de producción
- [ ] Envío de metadatos a F-Droid

---

## Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Abre un issue describiendo el cambio antes de pull requests grandes.
2. Mantén la app **offline**: nunca añadas permisos de red, analíticas ni SDKs de rastreo.
3. Ejecuta `npx tsc --noEmit` y `npx expo lint` antes de enviar.
4. Usa mensajes de commit claros y firma tu trabajo cuando sea posible.

---

## Licencia

Libre Sleep es software libre: puedes redistribuirlo y/o modificarlo bajo los términos de la **GNU General Public License v3.0 o posterior**, publicada por la Free Software Foundation.

Consulta [LICENSE](LICENSE) para el texto completo.

---

## Aviso legal

Libre Sleep **no es un dispositivo médico** y no diagnostica ni trata ninguna afección. Las estimaciones de fases del sueño son aproximaciones derivadas de sensores de consumo. Si tienes dudas sobre tu sueño o tu salud, consulta a un profesional cualificado.

---

<p align="center">Hecho con 💙 para gente con sueño que valora su privacidad.</p>
