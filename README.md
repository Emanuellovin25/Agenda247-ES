# Agenda24/7 ES · site de prezentare pentru Spania

Aceeași pagină statică (HTML/CSS/JS, fără build) ca `Agenda247` (Mexic), adaptată pentru clinicile dentare din Spania: spaniolă de Spania (castellano), cu tutuire către dentist („tú”), vocabularul lor (clínica, móvil, gabinete, hueco, coger el teléfono, flemón, mutuas, Bizum, centralita), prețuri în euro, numere de 9 cifre și problemele lor tipice (auxiliara care e în gabinete și nu poate răspunde, închis la prânz în horario partido, poduri și august, pacienți care nu se prezintă).

## Rulare locală

```bash
npx serve -l 4173 .
```

## Ce diferă față de versiunea Mexic

- `index.html`: toate textele, machetele (numere `612 ··· 381`, 60 €, 290 €), `lang="es-ES"`, schema `areaServed: España`.
- `formulario.html`: tú în loc de usted; telefon de 9 cifre (acceptă +34/0034); CIF/NIF în loc de RFC; DNI/NIE și justificante de domicilio în loc de INE și constancia fiscal; operatori spanioli; centralita; Bizum și financiación; mutuas (Sanitas, Adeslas, DKV, Asisa); zilele doctorilor L M X J V S D; program implicit L–V 9:00–20:00.
- `demo.html`: textele și ora în `es-ES`.
- Numărul de WhatsApp/telefon e același: +34 663 291 101 (`site-config.js`).

## De făcut înainte de lansare

- **Asistenta se numește Sofía** pe tot site-ul, în video și în voce (vocea ElevenLabs „Sofia – Natural Conversations”, accent peninsular). **Agentul vocal din demo** (`/api/ximena-token`) e însă tot agentul „Ximena” mexican din VOICE AI: până se face agentul Sofía, demo-ul răspunde cu alt nume și alt accent decât spune pagina. Când există, se schimbă rewrite-ul din `vercel.json`.
- **Videoul** e refăcut pentru Spania: textele și cadrele (60 €, móvil, hueco, clínica), vocea Sofia (accent peninsular), citită legat dintr-o singură generare. Proiectul e în `video/` (vezi `video/README.md`).
- **Fotografia din „Llamadas perdidas”** e nouă: dentist și pacientă într-o clínica cu vedere spre o stradă din Madrid, generată cu AI (`assets/img/photo-es-clinica*.jpg`).
- **Cerințele pentru un număr spaniol** (DNI/NIE, justificante de domicilio, CIF) trebuie confirmate cu furnizorul de telefonie.
- Domeniul canonic, `og:url`, `share.jpg`, prețul și emailul din `site-config.js`, la fel ca la versiunea Mexic.
