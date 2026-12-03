# Project Architecture Rules

- Keep room media controls and playback UI client-side unless the user explicitly requests an external service integration; this preserves the user's separately managed backend.
- Keep room presence, seats, chat, and demo gift state in browser storage with same-origin tab updates; never imply this is cross-device or a real voice service.