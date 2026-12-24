# BancoXYZ

[![CI](https://github.com/HEVERHD/banco-xyz/actions/workflows/ci.yml/badge.svg)](https://github.com/HEVERHD/banco-xyz/actions/workflows/ci.yml)

App móvil bancaria hecha con React Native y Expo (SDK 58) para la prueba técnica BancoXYZ.

- Login con correo y contraseña, y sesión guardada en el dispositivo.
- Saldo actual, que se puede ocultar, y últimas transferencias en la página inicial.
- Transferencias inmediatas o programadas para una fecha futura, confirmadas con huella,
  rostro o PIN, y con un comprobante que se puede compartir.
- Listado de transferencias con filtros por destinatario, valor y fecha.

## Capturas

| Login | Inicio | Transferir | Comprobante | Listado |
| --- | --- | --- | --- | --- |
| <img src="docs/screenshots/login.png" alt="Pantalla de login" width="160"> | <img src="docs/screenshots/inicio.png" alt="Saldo y últimas transferencias" width="160"> | <img src="docs/screenshots/transferir.png" alt="Formulario de transferencia" width="160"> | <img src="docs/screenshots/comprobante.png" alt="Comprobante de la transferencia" width="160"> | <img src="docs/screenshots/listado.png" alt="Listado con filtros" width="160"> |

## Requisitos

- Node.js 22.13 o superior de la rama 22, o 24.3 o superior de la rama 24.
- Android: Android Studio con un emulador, o un teléfono con depuración USB.
- iOS: macOS con Xcode.

## Instalación

```bash
npm ci --ignore-scripts
```

Usa npm: el proyecto fija sus versiones en `package-lock.json`. `--ignore-scripts` evita
ejecutar scripts de instalación de terceros; la app no los necesita.

## Ejecución

```bash
npm run android   # compila la app y la abre en Android
npm run ios       # lo mismo en iOS (solo macOS)
```

La primera compilación tarda varios minutos. Después basta con `npm start`, salvo que cambien
las dependencias nativas.

### Cuenta de prueba

| Correo | Contraseña |
| --- | --- |
| `cliente@bancoxyz.test` | `demo1234` |

Para transferir sirve cualquier documento con formato de CPF o CNPJ. Estos tienen nombre asignado:

| Documento | Destinatario |
| --- | --- |
| `11111111111` | Ana Ejemplo |
| `22222222222` | Bruno Ejemplo |
| `33333333000133` | Tienda Ejemplo Ltda |

Todos los datos son ficticios.

## Tests

```bash
npm test                 # todos los tests
npm run test:coverage    # con reporte de cobertura
npm run typecheck        # verificación de tipos
```

## API

La documentación recibida describe los endpoints, pero no la URL de un servidor. Por eso la app
usa por defecto una API simulada en memoria (`src/services/api/mock.ts`) con los mismos
endpoints y códigos de estado.

Para usar un servidor real, copia `.env.example` como `.env.local` y define su URL:

```bash
EXPO_PUBLIC_API_URL=https://...
```

Comportamiento de la API simulada:

- Las transferencias programadas aparecen en el listado, pero descuentan saldo al llegar su fecha.
- Rechaza con 400 los valores no positivos o superiores al saldo, las fechas pasadas y los
  documentos con formato inválido.
- Los datos vuelven al estado inicial al reiniciar la app.

## Estructura

```
src/
  app/          rutas de Expo Router; (app)/ requiere sesión
  components/   componentes reutilizables
  features/     lógica por funcionalidad: auth, balance, transfers
  services/api/ cliente HTTP y API simulada
  utils/        fechas, moneda y documentos
  __tests__/    tests unitarios y de pantallas
```

## Decisiones

- **Sesión:** el token se guarda cifrado con `expo-secure-store`. Si la API responde 401, la
  sesión se cierra y se vuelve al login.
- **Estado:** la sesión vive en un store de Zustand, para que las peticiones lean el token y
  puedan cerrarla fuera de React. Saldo y listado no se guardan ahí: se consultan a la API cada
  vez que se abre la pantalla.
- **Adaptadores:** `adaptTransfer` traduce cada transferencia del listado al modelo de la app, para
  que los nombres de la API (como `payeer`) no lleguen a sus pantallas. `toPayload` hace lo inverso
  con el formulario: lo convierte en el cuerpo que pide la API.
- **Valores:** el formulario trabaja en centavos enteros para no perder precisión.
- **Confirmación:** antes de transferir se muestran los datos. Si la API no responde, la app pide
  revisar el listado antes de repetir, porque la transferencia pudo haberse hecho.
- **Biometría:** antes de enviar se pide la huella, el rostro o el PIN del teléfono. Si no tiene
  ningún bloqueo configurado, basta con el diálogo. Es una barrera local: en un producto real, el
  servidor también tendría que autorizar la operación.
- **Compartir el comprobante:** se envía como texto y con el CPF parcialmente oculto, porque sale de
  la app. El CNPJ va completo: es un dato público de la empresa.
- **Moneda y documentos:** la documentación no los especifica; se usan reales (BRL) y CPF o CNPJ.

## Uso de IA

Usé Claude Code como apoyo durante el desarrollo: escribió buena parte del código, de los tests y
de esta documentación. Yo definí el alcance y las funciones adicionales, y probé la app en un
teléfono Android.

- **Por qué en los tests:** ayuda a cubrir casos fáciles de olvidar, como un 401 que llega tarde o
  una sesión guardada corrupta. Además, el resultado se puede comprobar: al romper el código a
  propósito, el test debe fallar.
- **Lo que no detectó:** con todos los tests en verde, la app se quedaba cargando después del login.
  El error apareció al usarla en el teléfono. La causa y la solución están comentadas en
  `src/features/auth/useAuthorizedQuery.ts`.

## Limitaciones

- La app está pensada para Android e iOS. En web no hay selector de fecha y la sesión no se
  conserva al recargar.
- La API no devuelve un identificador por transferencia, así que no hay vista de detalle.
