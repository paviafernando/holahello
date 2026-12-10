# Hola Hello 🦜

Juego familiar para aprender **inglés** (o **español**) jugando. Es parte del proyecto Juegos (índice: https://pf-juegos.vercel.app).

- **Camino de 15 unidades** (Hola, Animales, Colores, Números, Comida, Familia, Cuerpo, Ropa, Casa, Juguetes, Naturaleza, Acciones, Emociones, Reino mágico 👑 y Transportes), con 138 palabras y 45 frases. Cada unidad tiene lecciones, 🎤 Hablá, 📖 Frases y 👑 Desafío.
- **Ejercicios:** palabra nueva (dibujo + voz en los dos idiomas + "suena como" + tip de pronunciación), escuchar y tocar el dibujo, leer, cómo se dice, traducir, armar la palabra con letras, unir parejas, armar la frase, y **decirlo en voz alta con el micrófono**, que lo evalúa con estrellas y muestra lo que escuchó. Si el navegador no reconoce la voz, graba y te deja comparar tu voz con la del modelo.
- **Repetición espaciada:** las palabras flojas vuelven en el 🔁 Repaso; si te equivocás, el ejercicio se repite al final de la lección.
- **Ganas de seguir:** XP, monedas, racha de días 🔥, meta del día con cofre, combos, estrellas, álbum de figuritas (las doradas se ganan con práctica o en sobres sorpresa) y 13 logros.
- **3 niveles por jugador:** 🐣 Peque (5 años: dibujos y voz), ⭐ Grande (7 años: lectura y deletreo) y 🚀 Experto (adultos).
- **Bilingüe:** botón 🇦🇷 ES · 🇬🇧 EN · 🔁 Los dos, siempre a mano y también en medio de una lección. En Ajustes se elige qué se aprende (inglés o español) y las voces.
- **¿Quién juega?** con jugadores y animalitos; si juegan varios, van por turnos y al final hay podio.
- **Tele:** números del control en todos los botones (0 = acción principal, volver = atrás; teclas de color: rojo ES, verde EN, amarillo Los dos). Con el celu como mando (QR): copia los botones y usa el micrófono del celu.
- Modo princesa 👑, modo noche, sonidos y música apagables, pantalla completa, funciona sin internet.

Sitio estático, sin build (Vercel → Framework Preset: Other).

## Créditos
- Dibujos 3D: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) de Microsoft (MIT). `tools/fetch-img.js` los baja.
- Sonidos: SFX Kit de Wyzowl vía `@fastmotion/sfx` (CC0). Música del menú: la original del Piano mágico.
- Tipografías: Fredoka (OFL) y Luckiest Guy (Apache 2.0).
- Voz y reconocimiento del habla: los del navegador (elige automáticamente las voces más naturales).

## Botonera 🎛️
Todas las palabras de cada unidad como botones grandes: al tocar uno suena en inglés, en español o en los dos (se elige arriba). La tarjeta muestra el dibujo, la palabra en los dos idiomas, cómo suena, cómo se escribe (cada letra suena al tocarla y el botón 🔤 la deletrea), el tip de pronunciación, una frase de ejemplo (`js/examples.js`) y un 🎤 para practicar. Abajo están las frases de la unidad.

## Voces grabadas (ElevenLabs)
`.github/workflows/voz.yml` arma la lista (`tools/voz/build-lines.js`) y graba con `tools/voz/elevenlabs.py` palabras, ejemplos, frases, letras y consignas, con **una voz de mujer y una de hombre por idioma**, con entusiasmo. Los audios quedan en `voz/<idioma>/<f|m>/` y el juego los usa solos (si falta alguno, usa la voz del navegador). En Ajustes → Quién habla: 👩 Ella, 👨 Él o 👩👨 Los dos.
- Necesita el secret **`ELEVENLABS_API_KEY`** en este repo (Settings → Secrets and variables → Actions).
- Opcional: variables `VOICE_EN_F`, `VOICE_EN_M`, `VOICE_ES_F`, `VOICE_ES_M` (voice_id) para elegir las voces a mano; si no, elige solas voces alegres y cálidas.
- Solo graba lo nuevo o cambiado. Cada voz son ~10.000 caracteres (~20.000 en total la primera vez).

## Gramática 🎓
18 temas del inglés (`js/grammar.js`): pronombres, to be, a/an/the, plurales, presente simple, presente continuo, pasado regular e irregular, futuro (will / going to), can, preguntas, negativos, adjetivos, comparativos, preposiciones, posesivos, there is/are y this/that. Cada uno tiene explicación en castellano (y en inglés), tabla, ejemplos que se escuchan en los dos idiomas (normal y lento), "traducir", 🎤 para practicar la pronunciación y una práctica con estrellas y monedas.

## Mini-juegos 🕹️
- **Opuestos ↔️**: dibujito + palabra, encontrar el contrario (grande/chico, caliente/frío…), con su frase de ejemplo y "Ver todos".
- **Memoria 🧠**: unir dibujo con palabra; por turnos si juegan varios.
- **Burbujas 🫧**: escuchá la palabra y reventá la burbuja correcta antes de que se acabe el tiempo.
Récords por jugador; en la tele, cada opción tiene su número del control.
