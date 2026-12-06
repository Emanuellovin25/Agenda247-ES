# Agenda24/7 · video explicativ (60 s, vertical 9:16)

20 cadre de câte 3 s. Începe cu durerea (pacienți pierduți), apoi se aude vocea reală a lui Ximena răspunzând la telefon, apoi naratorul (voce masculină, spaniolă mexicană, ca să nu se confunde cu Ximena) explică ce face ea. CTA: demo-ul de pe pagina web.

- **AI** = clip generat cu orice model text-to-video (Veo, Kling, Runway etc.); promptul e același. Generezi 4–5 s și tai la 3 s în montaj. Fără AI, aceste cadre se pot face și așa:
  - **3D LOCAL** (Three.js în Remotion, randat la noi): #5, 7, 8, 9, 10, 12
  - **STOCK** (clipuri gratuite de pe Pexels/Pixabay): #1, 3, 14, 16, 17
  - #11 (personajul) e singurul care chiar are nevoie de AI; altfel punem un clip stock cu o pacientă care zâmbește la telefon
- **LOCAL** = făcut de noi în HTML/CSS (text, UI, logo): #2, 4, 6, 13, 15, 18, 19, 20. AI-ul nu scrie corect textul pe ecrane

## Prompt de stil (se pune la începutul fiecărui prompt AI)

```text
Hyperreal 3D CGI explainer shot, macro lens, shallow depth of field, glossy clean materials,
soft white studio light with a teal (#3CC8B4) accent glow, minimal modern dental clinic,
fast smooth camera move, satisfying physical motion, vertical 9:16, 3 seconds of action.
No text, no letters, no numbers, no logos, screens show only abstract shapes and light.
```

Pentru consistență: mai întâi facem o imagine-cheie a telefonului „Ximena” (telefon alb cu undă de sunet albastră pe ecran) și o folosim ca imagine de referință / primul cadru la toate clipurile în care apare telefonul.

---

## A · Durerea (0:00–0:06)

| # | Timp | Imagine | Tip | Audio |
|---|---|---|---|---|
| 1 | 0:00–0:03 | Macro: mâini cu mănuși și freză; în spate un telefon sună neobservat | AI / STOCK | Narator: „Cada vez que no contestas el teléfono…” |
| 2 | 0:03–0:06 | Ecran de telefon: apeluri pierdute care se adună și se fac roșii; ultimul se transformă în „Llamando a otro consultorio…” | LOCAL | Narator: „…ese paciente le marca a otro consultorio.” |

Prompt #1:
```text
[stil] Extreme macro of a dentist's blue-gloved hands holding a dental drill over a patient,
in the blurred background a smartphone on the counter vibrates and lights up, rack focus
from the drill to the ringing phone, tense mood.
```

## B · Vocea reală (0:06–0:09)

| # | Timp | Imagine | Tip | Audio |
|---|---|---|---|---|
| 3 | 0:06–0:09 | Telefon pe birou noaptea, ecranul se aprinde; unda albastră pulsează pe vocea ei, cu subtitrare | AI / STOCK | **Ximena**: „Consultorio Dental Sonrisa, habla Ximena. ¿En qué le puedo ayudar?” |

Prompt #3:
```text
[stil] Close-up of a white smartphone lying on a dark wooden desk at night, the screen
lights up with a pulsing teal sound-wave glow, the phone vibrates and slides slightly,
camera slowly pushes in, moody blue ambient light.
```

## C · Dezvăluirea (0:09–0:18)

| # | Timp | Imagine | Tip | Narator |
|---|---|---|---|---|
| 4 | 0:09–0:12 | Unda se oprește; text mare care apare: **„No es una persona.”** | LOCAL | „Esa llamada no la contestó una persona.” |
| 5 | 0:12–0:15 | Telefonul plutește și se rotește, unda albastră pe ecran | 3D LOCAL | „La contestó Ximena, recepcionista con IA.” |
| 6 | 0:15–0:18 | Pe ecranul telefonului, eticheta cu numele se schimbă rapid ca un rulou de slot machine: Ximena → Lupita → Sofía → Mariana → se oprește pe un câmp gol cu cursor care clipește | LOCAL | „Y el nombre se lo eliges tú.” |

Prompt #5:
```text
[stil] A white smartphone floating and slowly rotating in a clean white studio, its screen
glowing with a pulsing teal sound wave, camera orbits around it, premium product shot.
```

## D · Ce face Ximena (0:18–0:45)

### Răspunde la întrebări

| # | Timp | Imagine | Tip | Narator |
|---|---|---|---|---|
| 7 | 0:18–0:21 | Iconițe 3D (semn de întrebare, etichetă de preț, ceas) se rotesc în jurul unui dinte lucios | 3D LOCAL | „Resuelve dudas, precios y horarios,” |
| 8 | 0:21–0:24 | Iconițele se transformă una câte una în bife albastre | 3D LOCAL | „solo con la información de tu consultorio.” |

Prompt #7:
```text
[stil] A glossy white 3D tooth floating in the center, three soft blue 3D icons orbit around it:
a question mark, a price tag and a clock, they spin quickly and catch the light, camera orbits the tooth.
```
Prompt #8:
```text
[stil] Three floating blue 3D icons around a glossy tooth pop one by one and morph into
glowing checkmark shapes with a satisfying bounce, clean white background.
```

### Califică

| # | Timp | Imagine | Tip | Narator |
|---|---|---|---|---|
| 9 | 0:24–0:27 | Bile colorate cad într-o pâlnie de sticlă și sunt sortate pe trei culoare; cea roșie (urgența) ia culoarul rapid | 3D LOCAL | „Pregunta el motivo y detecta urgencias.” |

Prompt #9:
```text
[stil] Glossy white, blue and red spheres drop into a transparent glass funnel machine and get
sorted into three glowing tracks, the red sphere shoots ahead on its own fast lane, side tracking camera.
```

### Încurajează programarea

| # | Timp | Imagine | Tip | Narator |
|---|---|---|---|---|
| 10 | 0:27–0:30 | O etichetă de preț 3D albastră care oscilează nehotărâtă | 3D LOCAL | „¿Solo llamó para preguntar precios?” |
| 11 | 0:30–0:33 | Pacientă 3D stilizată la telefon: din nehotărâtă zâmbește și dă thumbs up | AI | „Ximena le propone un horario para venir.” |

Prompt #10:
```text
[stil] A glossy teal 3D price tag floating and swinging hesitantly on a thin string
above a white surface, slowly spinning, soft shadow.
```
Prompt #11:
```text
[stil] A friendly stylized 3D young Mexican woman with a smartphone at her ear, her doubtful
face turns into a relieved smile and she gives a thumbs up, soft studio light.
```

### Programează

| # | Timp | Imagine | Tip | Narator |
|---|---|---|---|---|
| 12 | 0:33–0:36 | Grilă de calendar 3D din plăci; un slot gol se aprinde albastru | 3D LOCAL | „Busca un espacio libre en tu Google Calendar,” |
| 13 | 0:36–0:39 | Calendar tip Google: cardul „Limpieza · M. Ruiz · Martes 10:00” zboară în slot | LOCAL | „y aparta la cita.” |

Prompt #12:
```text
[stil] A 3D calendar grid made of white glossy tiles, camera glides over it, one empty tile
lights up with a teal glow and a new tile drops perfectly into the empty slot.
```

### Trimite notificare cu toate datele

| # | Timp | Imagine | Tip | Narator |
|---|---|---|---|---|
| 14 | 0:39–0:42 | Telefonul doctorului pe tava de instrumente se aprinde și vibrează | AI / STOCK | „Al instante te llega a tu celular,” |
| 15 | 0:42–0:45 | Prim-plan cu notificarea: **Nueva cita** · Limpieza · M. Ruiz · 55 1234 5678 · Martes 10:00 · Preguntó: precio de limpieza · Llegó por Google Maps | LOCAL | „con nombre, teléfono, motivo y hora.” |

Prompt #14:
```text
[stil] A smartphone lying on a stainless steel dental instrument tray lights up and vibrates,
a blue glow spreads across the tray, camera tilts down onto the phone screen, top-down finish.
```

## E · 24/7 + CTA (0:45–1:00)

| # | Timp | Imagine | Tip | Narator |
|---|---|---|---|---|
| 16 | 0:45–0:48 | Time-lapse: lumina din cabinet trece de la zi la noapte, telefonul se aprinde de mai multe ori | AI / STOCK | „De día, de noche o en domingo:” |
| 17 | 0:48–0:51 | Cabinet gol noaptea, doar telefonul strălucește cu unda albastră | AI / STOCK | „ninguna llamada se queda sin contestar.” |
| 18 | 0:51–0:54 | Unda de sunet se strânge și devine logo-ul Agenda24/7 | LOCAL | „Agenda veinticuatro siete.” |
| 19 | 0:54–0:57 | Card final: buton mare **„Habla con Ximena”** + adresa paginii demo | LOCAL | „Pruébalo tú mismo: habla con Ximena ahora, gratis.” |
| 20 | 0:57–1:00 | Același card; un deget animat apasă butonul, care pulsează; dedesubt, mic: „¿Te gustó? La configuramos con los datos de tu consultorio por WhatsApp.” | LOCAL | „Toca el botón.” |

Prompt #16:
```text
[stil] Time-lapse of an empty modern dental clinic reception, daylight through the window
quickly turns to sunset and night, a smartphone on the desk lights up with blue glow several times.
```
Prompt #17:
```text
[stil] Empty dental clinic at night, dark and calm, the only light is a smartphone on the
reception desk glowing with a pulsing teal sound wave, slow push-in.
```

---

## Text final pentru voce

Numerele sunt scrise în litere, ca să le citească bine orice TTS. Naratorul îi vorbește dentistului cu „tú”; Ximena le vorbește pacienților cu „usted”. Fiecare rând = un cadru de ~3 s.

```text
NARRADOR: Cada vez que no contestas el teléfono…
ese paciente le marca a otro consultorio.

XIMENA: Consultorio Dental Sonrisa, habla Ximena. ¿En qué le puedo ayudar?

NARRADOR: Esa llamada no la contestó una persona.
La contestó Ximena, recepcionista con IA.
Y el nombre se lo eliges tú.
Resuelve dudas, precios y horarios,
solo con la información de tu consultorio.
Pregunta el motivo y detecta urgencias.
¿Solo llamó para preguntar precios?
Ximena le propone un horario para venir.
Busca un espacio libre en tu Google Calendar,
y aparta la cita.
Al instante te llega a tu celular,
con nombre, teléfono, motivo y hora.
De día, de noche o en domingo:
ninguna llamada se queda sin contestar.
Agenda veinticuatro siete.
Pruébalo tú mismo: habla con Ximena ahora, gratis.
Toca el botón.
```

De verificat înainte de voce:
- „Consultorio Dental Sonrisa” e un nume inventat; se pune cel din demo-ul real.
- „Gratis” în CTA doar dacă demo-ul chiar e gratuit și fără cont.
- „Ninguna llamada se queda sin contestar” doar dacă Ximena poate răspunde și la mai multe apeluri deodată.
- „Toca el botón” presupune că video-ul rulează ca reclamă cu buton (Meta/TikTok) sau pe pagina de lângă buton. Pe YouTube sau WhatsApp: „Entra a agenda veinticuatro siete punto…” cu adresa.

## Producție (Remotion)

Tot video-ul e un proiect Remotion (React → MP4), în `video/`:

- câte o componentă pe cadru, 3 s = 90 de cadre la 30 fps, 1080×1920
- cadrele 3D LOCAL cu `@remotion/three`, un singur `ThreeCanvas` activ odată (altfel crapă WebGL la randare)
- cadrele LOCAL (notificare, calendar, rulou cu nume, logo, card final) ca HTML/CSS normal, cu fontul și culorile site-ului
- clipurile stock sau AI intră cu `<OffthreadVideo>`, iar audio-ul cu `<Audio>`: Ximena, naratorul, muzica
- duratele cadrelor se potrivesc după fișierele audio primite (`audioConfig.ts`)
- subtitrări arse în imagine, cuvânt cu cuvânt
- randare: `npx remotion render`

## Voce

Vocile le face clientul după textul de mai sus și le trimite ca fișiere.

- **Narator:** voce masculină es-MX, ideal un fișier pe rând (sau un singur fișier, pe care îl tăiem noi).
- **Ximena:** fraza de răspuns la telefon, cu vocea ei reală din demo.

## Ce lipsește

- Fișierele audio: narator + fraza lui Ximena.
- Adresa paginii demo, pentru cardul final.
- Alegerea pentru cadrele AI: le generezi tu cu un tool la alegere și mi le trimiți, sau le fac eu local (3D Three.js + stock).
