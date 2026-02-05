# FastGo Client (Frontend)

Questo repository contiene il client web per la piattaforma FastGo. L'applicazione offre interfacce diversificate e cruscotti specifici per i quattro ruoli del sistema: **User, Shopkeeper, Rider**.

## Stack Tecnologico

Il progetto è costruito utilizzando le seguenti tecnologie principali:

* **Core:** [React 18](https://reactjs.org/) con [TypeScript](https://www.typescriptlang.org/)
* **Build Tool:** [Vite](https://vitejs.dev/) (per uno sviluppo veloce e build ottimizzate)
* **Styling & UI:**
    * [Tailwind CSS](https://tailwindcss.com/) (Utility-first CSS)
    * [Shadcn UI](https://ui.shadcn.com/) (Componenti riutilizzabili basati su Radix UI)
    * [Lucide React](https://lucide.dev/) (Icone)
* **Routing:** [React Router DOM](https://reactrouter.com/)
* **Mappe:** [Leaflet](https://leafletjs.com/) e [React-Leaflet](https://react-leaflet.js.org/) (per selezione indirizzi e tracking)
* **Blockchain Integration:** Visualizzazione di Badge NFT e dettagli Web3.
* **Validazione:** [Zod](https://zod.dev/)

## Struttura del Progetto

```text
src/
├── assets/             # Immagini statiche (Loghi, icone ruoli)
├── components/
│   └── ui/             # Componenti base di Shadcn (Button, Card, Dialog, ecc.)
├── context/            # React Context (Gestione Autenticazione e rotte protette)
├── hooks/              # Custom Hooks (es. use-toast, use-mobile)
├── lib/                # Utility e configurazione API (Axios/Fetch)
├── pages/              # Pagine dell'applicazione divise per ruolo
│   ├── common/         # Login, Signup, Homepage, Navbar
│   └── Dashboard/
│       ├── Admin/      # Pannello Amministratore
│       ├── Rider/      # Gestione consegne e Blockchain Badge
│       ├── Shop/       # Gestione ordini e menu del ristorante
│       └── User/       # Flusso ordine cliente (Lista ristoranti, Checkout)
├── App.tsx             # Configurazione principale delle rotte
└── main.tsx            # Entry point