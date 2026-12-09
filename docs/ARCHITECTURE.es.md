# 🏗️ Arquitectura y diseño de seguridad — Libre Sleep

**Idiomas:** [English](ARCHITECTURE.md) · **Español**

Este documento describe la arquitectura objetivo de Libre Sleep: cómo se estructuran las capas, cómo se procesan los datos de sensores, cómo se garantiza la privacidad y cómo el proyecto se mantiene compatible con F-Droid.

> Estado actual: la app ya funciona como **alpha offline** (alarmas locales reales, seguimiento de duración, sonidos sintetizados e historial). El pipeline de sensores descrito aquí es el objetivo de diseño y se implementa de forma incremental. Consulta la hoja de ruta del README.

---

## 1. Principios de diseño

1. **Offline por construcción** — sin permiso `INTERNET`, sin librerías de red, sin telemetría.
2. **Almacenamiento local primero** — base de datos cifrada, sin nube, sin cuenta.
3. **Mínimos datos crudos** — el audio se procesa en RAM y se descarta; solo se guardan características derivadas.
4. **Mínimo privilegio** — permisos opcionales, todos los componentes `exported="false"`.
5. **Consciente de la batería** — batching por FIFO de hardware, sensores de bajo consumo, servicio en primer plano con ciclo de vida explícito del `wakeLock`.
6. **Auditable y reproducible** — GPLv3, sin SDKs propietarios, compilación desde el código.

---

## 2. Estructura de módulos (arquitectura nativa objetivo)

```
app/                         Módulo de integración, manifiesto, configuración de release
core/
  common/                    Corrutinas, dispatchers, utilidades de tiempo
  security/                  Keystore, bloqueo biométrico, verificación de firma
  database/                  Room + SQLCipher, DAOs, entidades, migraciones
  dsp/                       C++/JNI: FFT, ventanas, ruido procedural
  sensor/                    Colectores de acelerómetro y micrófono
feature/
  tracking/                  Servicio en primer plano, integrador de épocas, clasificador
  alarm/                     Planificador, receptor y reproductor de alarma inteligente
  noisegenerator/            Interfaz y motor de ruido blanco/rosa/marrón
  analytics/                 Hipnograma, tendencias, Índice de Calidad del Sueño
  settings/                  Preferencias, controles de privacidad
```

El prototipo actual en Expo/React Native respeta las mismas fronteras en JS/TS:

```
libresleep-expo/
  app/(tabs)/                Pantallas: inicio, sueño, alarmas, sonidos, estadísticas, historial
  src/                       Tema, componentes compartidos, contenedor Screen
  app.json                   Configuración Android (paquete app.libresleep, allowBackup=false, sin permisos)
```

---

## 3. Flujo de datos

```
Sensores                    Procesamiento (en el dispositivo)        Almacenamiento
────────                    ────────────────────────────────        ──────────────
Acelerómetro ─┐
              ├─► épocas de 30 s ─► extracción ─► clasificador ─► BD cifrada
Micrófono ────┘    (solo RAM)      (energía, bandas)  (Despierto/REM/
                                                     Ligero/Profundo)
                                  │
                                  └─► política de alarma ─► AlarmManager
```

### Actigrafía
- Muestreo por FIFO de hardware a 20–50 Hz.
- Magnitud vectorial `r(t) = sqrt(x² + y² + z²)`.
- Filtro pasa-altos (Butterworth de 2.º orden, ~0,5 Hz) para eliminar la gravedad.
- Índice de actividad por época de 30 s (suma ponderada estilo Cole–Kripke).

### Audio (efímero)
- PCM mono a 16 kHz en un **búfer circular en RAM**.
- Ventana de Hann + STFT + banco de filtros Mel (20–4000 Hz).
- Características: energías por banda, dBFS, periodicidad respiratoria, picos de ronquido/tos.
- El PCM crudo **nunca se escribe en disco**; los búferes se ponen a cero tras la extracción.

### Clasificador de fases
- Modelo en el dispositivo (TensorFlow Lite / ONNX Runtime, compilación FOSS) sobre las características de cada época.
- Salida: `Despierto`, `REM`, `Ligero`, `Profundo` con confianza.
- Sin inferencia en la nube.

### Alarma inteligente
- El usuario define la hora límite (p. ej. 07:00) y la ventana (p. ej. 30 min).
- Dentro de la ventana, se dispara en la primera transición a `Ligero`/`Despierto`.
- Respaldo a la hora límite para garantizar que la alarma suene.
- `AlarmManager.setAlarmClock()` para resistir Doze; `PendingIntent` inmutable.
- Volumen con crescendo sigmoide durante 1–5 minutos.

---

## 4. Modelo de seguridad y privacidad (OWASP MASVS)

| Área OWASP | Control |
|---|---|
| **MASVS-STORAGE** | Base de datos SQLCipher AES-256; clave envuelta por Android Keystore; `allowBackup=false`; sin escritura en almacenamiento externo. |
| **MASVS-CRYPTO** | AES-GCM con IV aleatorios de 96 bits; solo KDF modernas; sin criptografía casera. |
| **MASVS-AUTH** | `BiometricPrompt` opcional + `CryptoObject` para desbloquear historial/ajustes/exportación; autobloqueo al pasar a segundo plano. |
| **MASVS-NETWORK** | Sin permiso `INTERNET`; sin clientes HTTP configurados; sockets imposibles. |
| **MASVS-PLATFORM** | Todos los componentes `exported="false"`; PendingIntents inmutables; `FLAG_SECURE` en pantallas sensibles. |
| **MASVS-CODE** | R8 full mode; verificación SHA-256 de la firma contra el certificado oficial; sin carga de código dinámico. |
| **MASVS-RESILIENCE** | Detección de manipulación que avisa al usuario; la compilación de código abierto sigue siendo reproducible. |

### Anti-tampering (compatible con FOSS)
- Verificación en tiempo de ejecución del certificado de firma del APK (SHA-256) contra los valores esperados de los certificados oficial y de F-Droid.
- En caso de discrepancia: mostrar una advertencia y deshabilitar exportaciones sensibles; nunca fallar en silencio.
- **Ninguna ofuscación que rompa la reproducibilidad.** R8 se usa para tamaño/optimización, no para ocultar lógica a los auditores.

### Nota sobre control de acceso
Android ya aísla la app en su propio sandbox UID de Linux. Los “roles de administrador” en una app local monousuario se implementan como **barreras de privilegio locales**: reautenticación biométrica/PIN antes de operaciones destructivas o sensibles (borrar datos, exportar, cambiar la política de alarma). No hay superficie de administración remota ni servidor multiusuario.

---

## 5. Metadatos de F-Droid

`fdroiddata/metadata/app.libresleep.yml` (plantilla — se finaliza en la primera versión estable):

```yaml
Categories:
  - Health & Fitness
License: GPL-3.0-or-later
AuthorName: Libre Sleep contributors
SourceCode: https://github.com/j7bananas/libre-sleep
IssueTracker: https://github.com/j7bananas/libre-sleep/issues
Changelog: https://github.com/j7bananas/libre-sleep/releases

AutoName: Libre Sleep
Summary: Rastreador de sueño privado y offline con alarma inteligente
Description: |
  Libre Sleep rastrea tu sueño íntegramente en tu dispositivo usando el
  acelerómetro y el micrófono. Clasifica las fases del sueño, te despierta
  suavemente durante el sueño ligero, reproduce ruido blanco generado
  proceduralmente y muestra estadísticas históricas. Sin cuenta, sin anuncios,
  sin rastreadores y sin permiso de internet.

RepoType: git
Repo: https://github.com/j7bananas/libre-sleep.git

Builds:
  - versionName: 1.1.0
    versionCode: 2
    commit: v1.1.0-alpha
    subdir: libresleep-expo
    sudo:
      - apt-get update
      - apt-get install -y nodejs npm
    init: npm ci
    prebuild:
      - npx expo prebuild -p android --no-install
    gradle:
      - assembleRelease
    output: android/app/build/outputs/apk/release/app-release-unsigned.apk

AutoUpdateMode: Version
UpdateCheckMode: Tags
CurrentVersion: 1.1.0
CurrentVersionCode: 2
```

> La receta debe validarse con `fdroid build app.libresleep` antes de enviar un merge request a `fdroiddata`. F-Droid firma el APK resultante con su propia clave; documenta la diferencia de firma para los usuarios.

### Lista de comprobación para F-Droid

- [x] Archivo de licencia GPLv3 en la raíz.
- [x] Sin Google Play Services, Firebase, Crashlytics ni SDKs propietarios.
- [x] Sin anuncios, rastreo ni anti-características.
- [x] Sin permiso `INTERNET`.
- [x] Todas las dependencias desde Maven Central / registro público de npm.
- [x] Estructura de metadatos Fastlane en `fastlane/metadata/android/`.
- [ ] Compilación reproducible verificada con `fdroid build`.
- [ ] Merge request a `fdroiddata` enviado.

---

## 6. Objetivos de rendimiento y batería

| Métrica | Objetivo |
|---|---|
| Consumo nocturno (8 h) | < 8 % |
| Despertares de CPU | Lotes cada 30 s, no por muestra |
| Almacenamiento por noche | < 50 KB (solo características) |
| Arranque en frío | < 1,5 s |
| Tamaño del APK | < 20 MB (audio procedural, sin recursos pesados) |

---

## 7. Fuera de alcance

- Sin cuentas de usuario, sincronización en nube ni funciones sociales.
- Sin panel web con datos personales.
- Sin afirmaciones de diagnóstico médico.
- Sin versión iOS en el alcance actual.
- Sin reporte de fallos ni analíticas propietarias.

---

## 8. Release y reproducibilidad

1. Etiquetar `vX.Y.Z` en `main`.
2. Compilar en local con cadena de herramientas bloqueada (JDK 17, Node 20, Gradle fijado).
3. Publicar APK + `SHA256SUMS.txt` en GitHub Releases.
4. Verificar que `fdroid build` reproduce la misma compilación desde el código.
5. Enviar/actualizar los metadatos de `fdroiddata`.

Los secretos (keystores, `keystore.properties`, `.env`) **nunca** se suben; consulta `.gitignore`.
