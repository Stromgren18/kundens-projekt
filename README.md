# Kundens Projekt

Jag ska bygga en projektportal där mina kunder kan lägga in saker de vill ha gjorda under projektets gång. 

Kunder ska få en kod och på startsidan ska de ange sin kod för att komma till sitt projekt. Där inne kan de lägga till saker de vill ha fixade. Det ska gå att bifoga bilder också. Admins ska sedan kunna utföra uppdragen och sedan gå in i portalen och markera om det är hanterat. Kunder ska alltså kunna skapa ärenden med rubrik samt innehåll. Dessutom ska dom kunna bocka i en ruta där det står om dom vill bli informerad när uppdraget är utfört. Om dom bockar i rutan så ska dom behöva fylla i sin mail. 

Tanken är som sagt att varje kund får en projekod att logga in med på startsidan för att undvika massa inlogg. Endast vi som admins ska ha ett inlogg på sidan.

Hemsidan ska vara i samma färgkombinationer som denna sida https://frilansnorr.se/ .

Bygg första versionen UTAN Lovable Cloud och börja med projektkoder, kundernas ärenden och bilduppladdning. Lovable Cloud får ALDRIG aktiveras i detta projekt.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b4789082-8994-4237-8aaa-4b42f2bf00c9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Automatisk Supabase-kontroll via GitHub

`.github/workflows/supabase-keep-alive.yml` gör tre lätta databasförfrågningar varje dag kl. 07:23 UTC. Portalen behöver inte publiceras för att detta ska fungera. Ingen data ändras och inga kunduppgifter returneras eller skrivs i körningsloggen. Lovable Cloud används inte.

### Aktivera

1. Öppna projektets GitHub-repository. Filen måste finnas på repositoryts **default branch** för schemalagda körningar.
2. Gå till **Settings → Secrets and variables → Actions → New repository secret**.
3. Lägg till **SUPA_URL**: din Supabase-projektadress (`https://…supabase.co`, utan avslutande `/`).
4. Lägg till **SUPA_KEY**: projektets **publishable**-nyckel (`sb_publishable_…`) eller äldre **anon**-nyckel. Använd aldrig `service_role` eller `sb_secret_…`. Lovables hemligheter kopieras inte automatiskt till GitHub.
5. Gå till **Actions → Supabase keep-alive → Run workflow** och kontrollera att körningen blir grön. Aktivera Actions om GitHub ber om det.

Nycklarna finns i Supabase-projektets inställningar för API-nycklar. RLS ska vara kvar och får inte öppnas för att få kontrollen att fungera. Om projektet redan är pausat måste du först välja **Resume project** i Supabase.

### Begränsningar

- Supabase bedömer aktivitet över en vecka. Några databasförfrågningar per dag brukar räcka, men detta är **ingen garanti** mot pausning. En betald Supabase-plan undantas från automatisk inaktivitetspausning: https://supabase.com/docs/guides/platform/free-project-pausing.
- GitHub kan fördröja eller hoppa över schemalagda körningar. I **publika** repositories stängs schemalagda körningar automatiskt av efter 60 dagar utan repository-aktivitet; återaktivera via Actions vid behov: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows.
- Körningen använder GitHub Actions-minuter enligt ditt kontos villkor. Kontrollera Actions-fliken regelbundet och behåll aviseringar om misslyckade körningar.
