# Project Architecture Rules

- Keep room media controls and playback UI client-side unless the user explicitly requests an external service integration; this preserves the user's separately managed backend.
- Keep room presence, seats, chat, and demo gift state behind the browser-only `room-session` adapter with same-origin tab updates; isolating persistence lets the user's own backend be connected later without implying cross-device sync or real voice service.