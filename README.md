# Vaultix — Frontend

Applicazione Angular 21 per il progetto Vaultix. Autenticazione via AWS Cognito (Amplify), internazionalizzazione con Transloco, stile con Tailwind CSS 4.

---

## Stack

| Libreria | Versione | Ruolo |
|---|---|---|
| Angular | 21 | Framework principale |
| Tailwind CSS | 4 | Stile utility-first |
| `@lucide/angular` | latest | Icone SVG |
| `@jsverse/transloco` | 8 | i18n |
| `aws-amplify` | 6 | Auth via AWS Cognito |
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
│   │   ├── guards/          # auth-guard, public-guard
│   │   ├── interceptors/    # auth-interceptor (JWT)
│   │   ├── models/          # interfacce TypeScript
│   │   ├── services/        # auth, transloco-loader
│   │   └── utils/
│   │       ├── icons.ts     # registro centralizzato icone Lucide
│   │       └── ...
│   ├── shared/
│   │   ├── components/
│   │   │   ├── button/      # <app-button> — bottone riusabile (mai <button> nativo)
│   │   │   ├── input/       # <app-input> — input testo/email/password
│   │   │   ├── icon/        # <app-icon> — wrapper icone Lucide
│   │   │   └── app-logo/    # <app-logo> — logo riusabile
│   │   └── directives/
│   ├── features/
│   │   ├── auth/
│   │   │   └── pages/       # login, register, confirm-email, forgot-password, reset-password
│   │   └── home/
│   ├── store/
│   └── environments/        # generati da script
├── public/
│   └── i18n/                # it.json, en.json
api/
└── swagger.yaml             # spec OpenAPI — fonte di verità per gli endpoint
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

## Proxy API

Il dev server è configurato per proxare `/api` verso `http://localhost:3000` tramite `proxy.conf.json`.

---

## Environments

I file `src/app/environments/environment*.ts` sono generati da `scripts/generate-env.sh` leggendo il `.env`. Non vanno scritti a mano né committati — vanno in `.gitignore`.
