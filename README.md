# Vaultix — Frontend

Applicazione Angular 21 per il progetto Vaultix. Autenticazione via AWS Cognito (Amplify), internazionalizzazione con Transloco, stile con Tailwind CSS 4.

## Prototipo UI/UX

Il prototipo di riferimento per l'implementazione dell'interfaccia è disponibile su Claude Docs:

**https://claude.ai/artifact/Jnce8R34iwMedYUfoSrht2?sk=O0nzbZQfSfsGWbe0aF4p8w#page-dcb81aee8d83**

Prima di implementare qualsiasi schermata o componente, consultare il prototipo per allineare la UI al design definito.

---

## Stack

| Libreria | Versione | Ruolo |
|---|---|---|
| Angular | 21 | Framework principale |
| Tailwind CSS | 4 | Stile utility-first |
| `@lucide/angular` | latest | Icone SVG |
| `@jsverse/transloco` | 8 | i18n |
| `aws-amplify` | 6 | Auth via AWS Cognito |
| `orval` | 8 | Generazione client API da swagger.yaml |
| Vitest | 4 | Unit test (runner: `ng test`) |

---

## Avvio

```bash
npm install
cp .env.example .env   # compilare con i valori Cognito
npm start              # gen:env + ng serve su http://localhost:4200
```

Il comando `npm start` esegue prima `scripts/generate-env.sh` per generare i file di environment dal `.env`, poi avvia `ng serve`.

```bash
npm run build    # build di produzione in dist/
npm run gen:api  # sync swagger.yaml dal BE + rigenera core/api/
npm test         # unit test con Vitest
```

### Variabili d'ambiente richieste (`.env`)

| Variabile | Descrizione |
|---|---|
| `COGNITO_USER_POOL_ID` | ID del Cognito User Pool |
| `COGNITO_CLIENT_ID` | Client ID dell'app Cognito |
| `COGNITO_REGION` | Regione AWS (es. `eu-north-1`) |
| `COGNITO_DOMAIN` | Dominio hosted UI Cognito (può essere vuoto) |
| `API_BASE_URL` | URL backend in produzione (vuoto in locale — usa il proxy) |
| `APP_URL` | URL del frontend (es. `http://localhost:4200`) |

---

## Struttura

```
src/
├── app/
│   ├── core/
│   │   ├── api/             # generato da Orval — non modificare a mano
│   │   │   ├── auth/        # authControllerSync, me, profile, telegram
│   │   │   ├── invoices/    # invoicesControllerFindAll, getUrl, scan, getOcr
│   │   │   ├── mail-boxes/  # mailBoxControllerCreate, findAll, remove, addFilter, removeFilter
│   │   │   ├── sync/        # syncControllerSync, status
│   │   │   └── vaultixAPI.schemas.ts  # tipi TypeScript — fonte di verità
│   │   ├── guards/          # auth-guard (protegge route private), public-guard (redirect se loggato)
│   │   ├── interceptors/    # auth-interceptor — aggiunge JWT, gestisce 401 + refresh
│   │   ├── models/          # AuthUser, AuthTokens, CognitoError
│   │   ├── services/        # auth, mail-box, invoices, toast — logica applicativa con Signals
│   │   └── utils/
│   │       ├── icons.ts         # registro centralizzato icone Lucide
│   │       ├── amplify.config.ts  # configurazione Cognito + remember me
│   │       └── cognito-errors.ts  # mapping errori Cognito → chiavi i18n
│   ├── shared/
│   │   └── components/
│   │       ├── button/          # <app-button> — mai <button> nativo nei template feature
│   │       ├── input/           # <app-input> — input testo/email/password/number
│   │       ├── icon/            # <app-icon> — wrapper icone Lucide
│   │       ├── app-logo/        # <app-logo> — logo riusabile
│   │       ├── modal/           # <app-modal> — dialog con confirm/cancel
│   │       ├── dropdown-menu/   # <app-dropdown-menu> — menu contestuale
│   │       ├── mail-box-card/   # <app-mail-box-card> — card casella IMAP
│   │       ├── pdf-viewer/      # <app-pdf-viewer> — visualizzatore PDF con pdf.js
│   │       ├── toast-container/ # <app-toast-container> — notifiche toast
│   │       ├── info-tooltip/    # <app-info-tooltip> — tooltip con immagine
│   │       └── tooltip/         # <app-tooltip> — tooltip semplice
│   ├── features/
│   │   ├── auth/pages/      # login, register, confirm-email, forgot-password, reset-password
│   │   ├── home/            # pagina home (placeholder)
│   │   ├── invoices/        # lista fatture + invoice-detail (PDF viewer + OCR)
│   │   ├── settings/        # tab profile (Telegram, notifiche) + configuration (caselle IMAP)
│   │   │   └── pages/
│   │   │       ├── profile/          # profilo utente, Telegram QR, notifiche
│   │   │       ├── configuration/    # gestione caselle IMAP
│   │   │       └── mail-box-detail/  # dettaglio casella + filtri sender
│   │   └── shell/           # layout principale: sidebar + topbar + router-outlet
│   ├── store/
│   └── environments/        # generati da scripts/generate-env.sh — non committare
├── public/
│   └── i18n/                # it.json, en.json
api/
└── swagger.yaml             # spec OpenAPI — sincronizzata dal BE con npm run gen:api
```

---

## Colori — token semantici Tailwind

I colori sono definiti nel blocco `@theme` di `src/styles.css`. **Non usare mai valori hex inline nei template.**

| Token | Uso tipico |
|---|---|
| `brand` | Bottoni primari, focus border |
| `brand-hover` | Hover bottoni primari |
| `primary` | Testo principale |
| `secondary` | Testo secondario, label |
| `muted` | Testo disabilitato, elementi inattivi |
| `surface` | Sfondo pagina |
| `border` | Bordo card |
| `border-input` | Bordo input |
| `danger` | Errori |
| `danger-subtle` | Sfondo banner errore |
| `success` | Validazione ok |

```html
<!-- corretto -->
<p class="text-primary">...</p>
<button class="bg-brand hover:bg-brand-hover">...</button>

<!-- non fare -->
<p class="text-[#141821]">...</p>
```

---

## Icone

Le icone usano `@lucide/angular` tramite un sistema centralizzato a tre livelli:

**1. Registro** — `core/utils/icons.ts` esporta le icone con nome breve:
```typescript
export { LucideEye as Eye } from '@lucide/angular';
```

**2. Wrapper** — `Icon` in `shared/components/icon/icon.ts` le espone come proprietà statiche:
```typescript
static readonly Eye = Icons.Eye;
```

**3. Uso nei componenti** — importare solo `Icon`, mai `@lucide/angular` direttamente:
```typescript
readonly Icon = Icon;
```
```html
<app-icon [icon]="Icon.Eye" [size]="20" [strokeWidth]="1.5" />
<app-icon [icon]="Icon.Home" class="text-secondary" />
```

Per aggiungere una nuova icona: registrarla in `icons.ts`, aggiungerla come statica in `Icon`, usarla nel template.

---

## Generazione client API — Orval

Il progetto usa **Orval** per generare automaticamente servizi Angular e tipi TypeScript a partire dallo `swagger.yaml` del backend.

### Quando usarlo

Ogni volta che il BE aggiunge o modifica un endpoint:

```bash
npm run gen:api
```

Questo comando:
1. Copia `../vaultix-be/api/swagger.yaml` → `./api/swagger.yaml`
2. Rigenera `src/app/core/api/` tramite Orval

### Struttura generata

```
src/app/core/api/
├── auth/auth.service.ts       # metodi tipizzati per ogni endpoint /auth/*
├── <tag>/<tag>.service.ts     # un file per ogni tag Swagger del BE
├── vaultixAPI.schemas.ts      # tutti i tipi (DTO, Entity) — fonte di verità
└── index.ts
```

> Non modificare i file in `core/api/` — vengono sovrascritti ad ogni `gen:api`.

### Come usarli

I servizi generati si iniettano nei servizi applicativi (`core/services/`), non nei componenti direttamente:

```typescript
// core/services/mio-servizio.ts
import { MioApiService } from '@core/api/mio-tag/mio-tag.service';
import type { MioDto } from '@core/api/vaultixAPI.schemas';

@Injectable({ providedIn: 'root' })
export class MioServizio {
  private readonly api = inject(MioApiService);

  getData(): Observable<MioDto> {
    return this.api.mioControllerGet();
  }
}
```

---

## Proxy API

Il dev server è configurato per proxare `/api` verso `http://localhost:3000` tramite `proxy.conf.json`.

---

## Environments

I file `src/app/environments/environment*.ts` sono generati da `scripts/generate-env.sh` leggendo il `.env`. Non vanno scritti a mano né committati — vanno in `.gitignore`.
