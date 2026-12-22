# Carlo.Mes Inventario 1.0

Postazione Surface 3:2 con scanner USB HID. Dalla home o dallo standby della pagina, scansionare direttamente una confezione oppure un QR progetto. Configurare lo scanner con suffisso Invio o Tab.

## Avvio

1. Nel progetto Supabase eseguire `supabase/inventario.sql` nell’SQL Editor. La tabella usa Row Level Security e Realtime. Ogni utente accede esclusivamente al proprio inventario.
2. In Authentication → Users → Add user → Create new user creare un utente con email e password, confermandone l’email. Usare questo utente sul Surface.
3. In GitHub Settings → Pages scegliere Deploy from a branch, branch predefinito e cartella / (root).
4. Nell’ingranaggio del Surface importare il TXT precedente a catalogo vuoto. Le preferenze si sincronizzano con Salva impostazioni.

## Progetti

Il lettore riconosce direttamente il contenuto JSON del progetto. Il prelievo aggiorna insieme scorte e avanzamento.

Esempio di contenuto QR:

```json
{"tipo":"progetto","nome":"Prova motori","articoli":[{"nome":"Motorino giallo","qta":2}]}
```

Per un articolo già in catalogo si può indicare il suo campo id. Ciascun aggiornamento verifica la revisione sul server per evitare sovrascritture concorrenti. Servono Internet e una sessione Supabase attiva.
