# Reconnaissance vocale

- `vosk.js` : vosk-browser 0.0.8, de Ciaran O'Reilly, licence Apache 2.0. https://github.com/ccoreilly/vosk-browser
- `fr.tar.gz` : modèle français vosk-model-small-fr-pguyot-0.3, de Paul Guyot, non modifié, licence CC BY-NC-SA 4.0 (usage non commercial). Détails et licence complète dans l'archive. https://github.com/pguyot/zamia-speech

Le son du micro est analysé sur l'appareil et n'est envoyé nulle part.

# Voix du chef (dossier `chef/`)

- `chef.bin` : voix Piper « upmc » (voix masculine), entraînée avec les données upmc-pierre de MaryTTS, poids rangés en 16 bits, licence CC BY-SA 4.0. https://github.com/marytts/upmc-pierre-data et https://github.com/rhasspy/piper
- `phon.js`, `phon.wasm`, `phon-data.bin` : piper-phonemize avec eSpeak NG, licence GPL 3.0. https://github.com/espeak-ng/espeak-ng
- `ort.js`, `ort-w.js`, `ort.wasm` : ONNX Runtime Web 1.20.1, licence MIT. https://github.com/microsoft/onnxruntime

La voix est fabriquée sur l'appareil : aucun texte n'est envoyé.
