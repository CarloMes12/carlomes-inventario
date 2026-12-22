# Carlo.Mes Inventario 1.0

Postazione Surface 3:2 con scanner USB HID e regia iPad. Aprire la pagina principale sul Surface e il collegamento Regia iPad sul tablet.

## Avvio

1. Nel progetto Supabase eseguire `supabase/inventario.sql` nell’SQL Editor. La tabella usa Row Level Security e Realtime. Ogni utente accede esclusivamente al proprio inventario.
2. In Authentication → Users → Add user → Create new user creare un utente con email e password, confermandone l’email. Usare lo stesso utente su entrambi i dispositivi.
3. In GitHub Settings → Pages scegliere Deploy from a branch, branch predefinito e cartella / (root).
4. Nell’ingranaggio del Surface importare il TXT precedente a catalogo vuoto. Le preferenze si sincronizzano con Salva impostazioni.

## Progetti

La regia accetta uno screenshot QR da Foto o File. I progetti restano in attesa anche con il Surface spento. In Prepara progetto aprire il primo in coda, oppure scansionare un QR con lo scanner USB configurato con Invio finale. Il prelievo aggiorna insieme scorte e avanzamento.

Esempio di contenuto QR:

```json
{"tipo":"progetto","nome":"Prova motori","articoli":[{"nome":"Motorino giallo","qta":2}]}
```

Per un articolo già in catalogo si può indicare il suo campo id. Ciascun aggiornamento verifica la revisione sul server per evitare sovrascritture concorrenti. Servono Internet e una sessione Supabase attiva.
