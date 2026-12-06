# Agenda24/7 · prompturi pentru generare video

Câte un prompt complet pentru fiecare dintre cele 20 de cadre din `storyboard.md`. Fiecare se lipește ca atare în orice tool text-to-video (Veo, Kling, Runway, Sora, Seedance etc.); stilul e deja inclus în fiecare.

## Setări (la toate)

- **Format:** vertical 9:16, 1080p dacă tool-ul permite
- **Durată:** 5 s (în montaj păstrăm cele mai bune 3 s)
- **Audio:** fără sunet sau mut; vocea și muzica le punem noi
- **Variante:** câte 2 pe cadru, alegem una
- **Seed fix**, dacă tool-ul are opțiunea, ca să semene cadrele între ele
- **Negative prompt**, dacă tool-ul are câmp separat:
  ```text
  text, letters, numbers, words, subtitles, logo, watermark, UI labels, distorted hands, extra fingers, blurry, low quality, flicker, cartoon outline
  ```

**Fără text în imagine:** AI-ul strică literele. Cadrele #2, 4, 6, 13, 15, 18, 19, 20 se generează ca fundal „curat”, iar textul (apeluri pierdute, numele, calendarul, notificarea, logo-ul, butonul) îl punem noi peste, în montaj.

## Pasul 0 · Imaginea-cheie a telefonului (text-to-image)

O generăm prima și o folosim ca **imagine de start / referință** la cadrele cu telefon (#3, 5, 6, 14, 15, 17), ca telefonul să fie același peste tot.

```text
Hyperreal 3D product render of a modern white smartphone with thin bezels, standing slightly angled
in a clean white studio, its screen dark with a single glowing teal (#3CC8B4) sound wave line
across the middle, soft white key light, subtle blue rim light, glossy reflections, shallow depth of
field, vertical 9:16. No text, no logos, no icons on the screen.
```

---

## A · Durerea

**#1 · 0:00–0:03 · „Cada vez que no contestas el teléfono…”**
```text
Extreme macro shot of a dentist's blue nitrile-gloved hands holding a dental drill above a patient's
open mouth, in the blurred background a white smartphone on the counter vibrates and its screen lights
up, the focus racks from the drill to the ringing phone. Hyperreal 3D CGI, glossy clean materials,
soft white clinical light with a teal (#3CC8B4) glow from the phone, shallow depth of field,
tense mood, vertical 9:16. No text, no letters, no logos.
```

**#2 · 0:03–0:06 · „…ese paciente le marca a otro consultorio.”** *(fundal; listele de apeluri pierdute le punem noi)*
```text
Top-down close-up of a white smartphone lying face up on a dark surface, its blank screen pulses with
a red glow three times, each pulse stronger and spreading red light across the surface, slow push-in.
Hyperreal 3D CGI, glossy materials, moody dark background, vertical 9:16. The screen shows only
abstract red light: no text, no numbers, no icons, no logos.
```

## B · Vocea reală

**#3 · 0:06–0:09 · Ximena: „Consultorio Dental Sonrisa, habla Ximena…”** *(start: imaginea-cheie)*
```text
Close-up of a white smartphone lying on a dark wooden reception desk at night, the screen lights up
with a pulsing teal (#3CC8B4) sound wave that moves like a voice speaking, blue light spills
softly onto the desk, camera slowly pushes in. Hyperreal 3D CGI, glossy materials, dark calm
atmosphere, shallow depth of field, vertical 9:16. No text, no letters, no logos.
```

## C · Dezvăluirea

**#4 · 0:09–0:12 · „Esa llamada no la contestó una persona.”** *(textul „No es una persona.” îl punem noi)*
```text
A glowing teal (#3CC8B4) sound wave line floats in the center of a deep dark background,
it moves energetically, then calms down and slowly flattens into a thin, still, glowing horizontal
line, leaving generous empty space above and below. Minimal, elegant, hyperreal 3D CGI light,
subtle particles, vertical 9:16. No text, no letters, no logos.
```

**#5 · 0:12–0:15 · „La contestó Ximena, recepcionista con IA.”** *(start: imaginea-cheie)*
```text
A white smartphone floating in the air in a clean white studio, slowly rotating, its screen glowing
with a pulsing teal (#3CC8B4) sound wave, soft reflections on the glossy body, the camera
orbits smoothly around it. Premium hyperreal 3D product shot, soft white key light, blue rim light,
shallow depth of field, vertical 9:16. No text, no letters, no logos.
```

**#6 · 0:15–0:18 · „Y el nombre se lo eliges tú.”** *(start: imaginea-cheie; numele care se rotesc le punem noi)*
```text
Front-facing close-up of a white smartphone screen in a clean white studio, in the upper part of the
screen a blank glowing rounded label strip spins vertically fast like a slot machine reel, motion
blur, then it slows down and stops with a soft bounce, teal (#3CC8B4) accents, gentle camera
push-in. Hyperreal 3D CGI, glossy materials, vertical 9:16. The label is blank: no text, no letters.
```

## D · Ce face Ximena

**#7 · 0:18–0:21 · „Resuelve dudas, precios y horarios,”**
```text
A glossy white 3D tooth floating in the center of a clean white studio, three soft teal
(#3CC8B4) 3D icons orbit around it: a question mark, a price tag and a clock, they spin quickly and
catch the light, the camera orbits around the tooth. Hyperreal 3D CGI, glossy clean materials, soft
studio light, shallow depth of field, playful satisfying motion, vertical 9:16. No text, no numbers.
```

**#8 · 0:21–0:24 · „solo con la información de tu consultorio.”**
```text
Three floating teal (#3CC8B4) 3D icons orbiting a glossy white tooth pop one by one and morph
into glowing blue checkmark shapes with a satisfying elastic bounce, small sparkles, clean white
studio background, camera slowly pulls back. Hyperreal 3D CGI, glossy materials, soft light,
vertical 9:16. No text, no letters, no numbers.
```

**#9 · 0:24–0:27 · „Pregunta el motivo y detecta urgencias.”**
```text
Glossy white, teal and red spheres drop into a transparent glass funnel machine and get sorted
into three separate glowing tracks, the single red sphere is diverted onto its own illuminated fast
lane and shoots ahead of the others with a motion trail, side tracking camera. Hyperreal 3D CGI,
satisfying kinetic sorting motion, clean white studio, soft light, vertical 9:16. No text, no labels.
```

**#10 · 0:27–0:30 · „¿Solo llamó para preguntar precios?”**
```text
A glossy teal (#3CC8B4) 3D price tag hanging from a thin string, swinging back and forth
hesitantly above a clean white surface, slowly twisting, soft shadow beneath it, gentle camera drift.
Hyperreal 3D CGI, glossy materials, soft studio light, minimal composition, vertical 9:16.
The tag is blank: no text, no numbers, no symbols.
```

**#11 · 0:30–0:33 · „Ximena le propone un horario para venir.”**
```text
A friendly stylized 3D animated young Mexican woman in casual clothes holding a smartphone to her ear,
her doubtful expression turns into a relieved warm smile and she gives a thumbs up with her free hand,
soft blue glow from the phone on her face, medium close-up, slight camera push-in. Stylized hyperreal
3D character animation, soft studio light, clean light background, vertical 9:16. No text.
```

**#12 · 0:33–0:36 · „Busca un espacio libre en tu Google Calendar,”**
```text
A 3D calendar grid made of white glossy square tiles seen from a low angle, the camera glides smoothly
over the rows, one empty slot lights up with a teal (#3CC8B4) glow, inviting. Hyperreal 3D CGI,
glossy clean materials, soft white studio light, shallow depth of field, vertical 9:16.
Tiles are blank: no text, no numbers.
```

**#13 · 0:36–0:39 · „y aparta la cita.”** *(cardul cu programarea îl punem noi)*
```text
Top-down view of a minimal white 3D calendar grid, a glossy teal (#3CC8B4) tile flies in from
above and drops perfectly into the glowing empty slot with a satisfying click and a soft ripple of
light, camera settles. Hyperreal 3D CGI, glossy materials, soft studio light, vertical 9:16.
No text, no numbers, no letters.
```

**#14 · 0:39–0:42 · „Al instante te llega a tu celular,”** *(start: imaginea-cheie)*
```text
A white smartphone lying on a stainless steel dental instrument tray next to dental mirrors and
probes, the phone lights up and vibrates, a teal (#3CC8B4) glow spreads across the metal tray,
the camera tilts down toward the phone screen. Hyperreal 3D CGI, glossy metal reflections, soft
clinical light, shallow depth of field, vertical 9:16. No text, no logos.
```

**#15 · 0:42–0:45 · „con nombre, teléfono, motivo y hora.”** *(start: imaginea-cheie; textul notificării îl punem noi)*
```text
Top-down extreme close-up of a white smartphone screen, a blank white rounded notification card with
a teal (#3CC8B4) accent stripe slides down from the top of the screen with a soft bounce and
stays, the camera slowly pushes in toward the card, leaving its surface clean and readable for an
overlay. Hyperreal 3D CGI, glossy screen, soft light, vertical 9:16. The card is blank: no text.
```

## E · 24/7 + CTA

**#16 · 0:45–0:48 · „De día, de noche o en domingo:”**
```text
Time-lapse of an empty modern dental clinic reception, daylight through the large window quickly
turns into golden sunset and then deep blue night, shadows sweep across the room, a smartphone on
the reception desk lights up with a teal (#3CC8B4) glow several times. Hyperreal 3D CGI,
clean minimal interior, static camera, vertical 9:16. No text, no signs, no logos.
```

**#17 · 0:48–0:51 · „ninguna llamada se queda sin contestar.”** *(start: imaginea-cheie)*
```text
An empty modern dental clinic at night, dark and calm, the only light comes from a white smartphone
on the reception desk glowing with a pulsing teal (#3CC8B4) sound wave, soft blue light on the
dental chair in the background, slow push-in toward the phone. Hyperreal 3D CGI, cinematic night
mood, shallow depth of field, vertical 9:16. No text, no logos.
```

**#18 · 0:51–0:54 · „Agenda veinticuatro siete.”** *(logo-ul Agenda24/7 îl punem noi)*
```text
A glowing teal (#3CC8B4) sound wave on a clean white background curls inward and condenses
into a small glossy rounded square badge in the center, with a soft light burst when it forms, then
holds still, leaving empty space below it. Hyperreal 3D CGI, minimal, elegant, soft shadow,
vertical 9:16. The badge is blank: no text, no letters, no logo.
```

**#19 · 0:54–0:57 · „Pruébalo tú mismo: habla con Ximena ahora, gratis.”** *(textul butonului și adresa le punem noi)*
```text
A large glossy teal (#3CC8B4) rounded rectangle button floating in the center of a clean white
studio, gently breathing and pulsing with soft light, subtle reflections, slow camera push-in, lots of
empty space above and below. Hyperreal 3D CGI, premium minimal look, soft shadow, vertical 9:16.
The button is blank: no text, no letters, no icons.
```

**#20 · 0:57–1:00 · „Toca el botón.”**
```text
A stylized 3D index finger enters from the bottom of the frame and presses a large glossy teal
(#3CC8B4) rounded button floating in a clean white studio, the button sinks with a satisfying click
and releases a ripple of soft blue light across the background. Hyperreal 3D CGI, glossy materials,
soft studio light, vertical 9:16. The button is blank: no text, no letters, no icons.
```
