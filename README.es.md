# 🌙 Libre Sleep

> **Rastreador de sueño y despertador real para Android, totalmente offline y centrado en la privacidad.**
> Código abierto, sin cuenta, sin anuncios, sin rastreadores… y sin permiso de `INTERNET`.

[![Licencia: GPL v3](https://img.shields.io/badge/Licencia-GPLv3-blue.svg)](LICENSE)
[![Plataforma: Android](https://img.shields.io/badge/Plataforma-Android-3ddc84.svg)](#requisitos)
[![Sin permiso de Internet](https://img.shields.io/badge/Red-ninguna-critical.svg)](#privacidad-y-seguridad)
[![Sin anuncios ni rastreadores](https://img.shields.io/badge/Anuncios%20y%20rastreadores-ninguno-success.svg)](#privacidad-y-seguridad)
[![Compatible con F-Droid](https://img.shields.io/badge/F--Droid-listo-1976d2.svg)](#f-droid)

**Idiomas:** [English](README.md) · **Español**

---

> ### 📲 Descargar el APK
>
> **[⬇️ Descargar `libre-sleep-v1.1.0-alpha-arm64.apk`](https://github.com/j7bananas/libre-sleep/releases/download/v1.1.0-alpha/libre-sleep-v1.1.0-alpha-arm64.apk)**
> · 20,2 MB · `arm64-v8a` · Android 7.0+ (API 24+)
>
> `SHA-256: 26fe855ecf3a640b86430764a221438f0b846417aa053a5ed48eb591862cf189`
>
> Esta alpha está firmada con una **clave de depuración** solo para pruebas: no es la firma de F-Droid ni de producción. Pasos de instalación: [docs/INSTALL.es.md](docs/INSTALL.es.md).

---

## Descripción general

**Libre Sleep** es una app Android de código abierto para **dormir mejor sin entregar tus datos**:

- **Alarmas reales** programadas como notificaciones locales del sistema, con repetición semanal, posposición y formato de 12 horas (AM/PM).
- **Seguimiento de la noche** con cronómetro real: al pulsar «Dormir ahora» se mide el tiempo dormido y, al terminar, la noche se guarda en el historial.
- **Siete paisajes sonoros** sintetizados en el propio dispositivo (ruido marrón, lluvia, ruido blanco, olas, viento, ventilador y arroyo), mezclables, con volumen y temporizador con fundido.
- **Historial e insights** calculados localmente: duración, calidad estimada, hipnograma aproximado, notas, factores y exportación a JSON/CSV.
- **Guía de bienvenida única** que señala cada función la primera vez y puede repetirse desde Ajustes.

> **Nota honesta:** esta versión **no usa sensores de sueño ni micrófono**. La duración es real (se mide con el reloj del teléfono), pero la calidad y las fases son **estimaciones a partir de esa duración** y se muestran como tales. No es un dispositivo médico ni un diagnóstico.

Libre Sleep está diseñada como una alternativa libre y privada a aplicaciones comerciales como *Sleep Cycle*:

- ❌ Sin cuenta, sin registro, sin nube.
- ❌ Sin anuncios, sin analíticas, sin rastreadores.
- ❌ Sin `android.permission.INTERNET`: la app es técnicamente incapaz de enviar datos a ningún sitio.
- ✅ Datos guardados solo en el almacenamiento privado de la app (`allowBackup="false"`).
- ✅ Software 100% libre bajo **GNU GPLv3**.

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
| Alarmas locales fiables | Sí | **Sí (notificaciones del sistema)** |
| Sonidos para dormir | Recursos descargados | **Sintetizados en el dispositivo** |
| Análisis con sensores | Sí | **No en esta versión (en hoja de ruta)** |
| Ventana de despertar inteligente | Sí | **No en esta versión (en hoja de ruta)** |

---

## Características

### Alarmas de verdad
- Alarmas semanales por día, con etiqueta y posposición configurable (sin posposición, 5, 9 o 10 minutos).
- Hora siempre en **formato de 12 horas con AM/PM**, incluida medianoche y mediodía.
- Programadas con `expo-notifications` como notificaciones locales: suenan aunque la app esté cerrada y **sin internet**.
- Acción **Posponer** desde la notificación del sistema.
- Aviso claro si Android deniega el permiso de notificaciones o retrasa alarmas por ahorro de energía extremo.

### Seguimiento de la noche
- Cronómetro real de la sesión, con opción de mantener la pantalla encendida.
- Nota y factores (cafeína, alcohol, ejercicio, estrés, pantalla, dolor, medicación, luz) que se guardan con la noche.
- Resumen al terminar con duración real y calidad/fases **marcadas como estimadas**.
- La sesión sobrevive a cerrar la app: al volver, el cronómetro continúa.

### Sonidos para dormir
- Siete bucles WAV sintetizados y empaquetados: **marrón, lluvia, blanco, olas, viento, ventilador y arroyo**.
- Mezcla de varios sonidos a la vez, control de volumen y temporizador de 15/30/60 minutos o sin límite.
- Fundido final antes de detenerse y reproducción en segundo plano.
- Todo se genera y reproduce en el dispositivo: no se descarga ni se transmite nada.

### Historial, datos e insights
- Historial **vacío para usuarios nuevos**: solo aparece lo que registres.
- Purga automática de noches con más de **182 días** (~6 meses), tratadas como caché.
- Filtros por calidad, hipnograma estimado, notas editables, eliminación con «Deshacer».
- Insights de 7 o 30 noches: duración media, constancia, mejor noche, fases estimadas y lectura rápida.
- Exportación a **JSON** y **CSV** mediante el menú de compartir del sistema.
- Datos de demostración opcionales desde Ajustes, con confirmación.

### Accesibilidad y diseño
- Tema Nocturne oscuro con tipografía **Fraunces + Manrope**, animaciones suaves y movimiento reducido opcional.
- Objetivos táctiles grandes, etiquetas para lectores de pantalla y textos que no se salen de su recuadro.
- Guía con foco (spotlight) que señala portada, Sueño, Alarmas, Sonidos, Datos y Ajustes, una sola vez y repetible.
- Un único formulario «¿Cómo quieres que te llamemos?» en la bienvenida y en Ajustes.

---

## Requisitos

- **Android 7.0 (API 24) o superior**, arquitectura `arm64-v8a` para el APK publicado.
- No se necesita conexión a internet en ningún momento.
- Permiso de **notificaciones** para que las alarmas suenen (Android 13+ lo pide la primera vez).
- Permiso de **alarmas exactas** recomendado para que el sistema no retrase la alarma.

> **iOS / iPhone:** F-Droid es una tienda **exclusiva de Android**; no existe F-Droid para iOS. Consulta [docs/INSTALL.es.md](docs/INSTALL.es.md#ios--iphone) para más detalles.

---

## Instalación

📖 **Guía completa paso a paso (recomendada):**
- 🇪🇸 [docs/INSTALL.es.md](docs/INSTALL.es.md) — Español
- 🇬🇧 [docs/INSTALL.md](docs/INSTALL.md) — English

### Resumen rápido

| Método | Para quién | Dónde |
|---|---|---|
| **GitHub Releases (APK)** | Quien quiera la última compilación ya | [Releases](../../releases) |
| **F-Droid** | La mayoría de usuarios, una vez publicado | Añadir el repositorio en F-Droid y buscar “Libre Sleep” |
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
├── design/v2/                # Prototipo visual aprobado (HTML/CSS/JS)
├── libresleep-expo/          # Aplicación Expo / React Native
│   ├── app/                  # Pantallas de Expo Router
│   ├── src/                  # Estado, audio, notificaciones, tema y UI
│   ├── assets/sounds/        # Los 7 bucles WAV sintetizados
│   └── app.json              # Configuración (sin permiso de INTERNET)
└── SHA256SUMS.txt            # Checksums de los APK publicados
```

---

## Privacidad y seguridad

Libre Sleep se construye alrededor de la **minimización de datos** y el **procesamiento exclusivamente local**:

1. **Sin capacidad de red.** No se declara `android.permission.INTERNET`, por lo que ni la app ni sus dependencias pueden abrir sockets.
2. **Sin micrófono ni sensores.** Esta versión no graba audio ni lee el acelerómetro; no hay datos biométricos que recoger.
3. **Datos en el almacenamiento privado de la app.** El estado se guarda con AsyncStorage dentro del sandbox de Android. La app no lo comparte con terceros.
4. **Sin extracción por copias de seguridad.** `android:allowBackup="false"` impide la extracción mediante `adb backup`.
5. **Sin cuentas ni servicios de terceros.** No hay login, analíticas, publicidad ni Google Play Services.
6. **Exportación bajo tu control.** JSON/CSV se generan solo cuando lo pides y se comparten mediante el menú del sistema.

> El cifrado en reposo con SQLCipher/Keystore está en la hoja de ruta; esta alpha guarda el estado en el almacenamiento privado de la app, protegido por el sandbox de Android.

---

## F-Droid

Libre Sleep es **compatible con F-Droid por diseño**: sin dependencias propietarias, sin Google Play Services, sin Firebase, sin anuncios ni rastreadores y sin binarios de código cerrado.

La inclusión en el repositorio oficial de F-Droid requiere una compilación reproducible desde el código fuente. La receta de metadatos está preparada en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#5-metadatos-de-f-droid) y se enviará a `fdroiddata` cuando se etiquete la primera versión estable.

> **Importante:** F-Droid compila desde el código y firma con **su propia clave**. Un APK de F-Droid y otro de GitHub Releases pueden tener **firmas distintas**: desinstala uno antes de cambiar al otro.

---

## Hoja de ruta

- [x] Prototipo de interfaz y dirección visual Nocturne
- [x] Port completo a Expo / React Native con datos persistentes
- [x] Alarmas locales semanales con posposición y formato 12 h
- [x] Seguimiento de duración real y resumen de la noche
- [x] Siete sonidos sintetizados, mezcla, volumen y temporizador
- [x] Historial, notas, filtros, insights y exportación JSON/CSV
- [x] Guía de bienvenida única y repetible
- [x] Purga automática del historial a los 182 días
- [x] APK alpha publicado en GitHub Releases con SHA-256
- [ ] Pipeline de sensores (acelerómetro/micrófono) y clasificador de fases real
- [ ] Ventana de despertar inteligente en sueño ligero
- [ ] Cifrado en reposo con SQLCipher + Android Keystore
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

Libre Sleep **no es un dispositivo médico** y no diagnostica ni trata ninguna afección. La duración se mide con el reloj del dispositivo; la calidad y las fases son estimaciones derivadas de esa duración. Si tienes dudas sobre tu sueño o tu salud, consulta a un profesional cualificado.

---

<p align="center">Hecho con 💙 para gente con sueño que valora su privacidad.</p>
