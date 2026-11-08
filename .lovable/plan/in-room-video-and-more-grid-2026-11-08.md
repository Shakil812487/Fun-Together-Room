# In-room Video and More Grid

## Changes
- Replace the YouTube modal with an in-room video stage that does not blur or block the room.
- Keep room controls available while video is open; compact seat layouts and keep room messages in a scrollable area.
- Rework More into the requested Party Game and Tools sections, retaining working room actions.
- Keep playback and interaction state on the client; do not create or modify backend data.

## Technical details
- Refactor `RoomVideoPlayer` into an inline stage with URL/ID entry, validation, player controls, and close behavior.
- Connect the stage to the room page and apply a video-active seat/chat layout.
- Update More sheet tiles and action handling; unfinished tools remain clearly unavailable rather than pretending to work.
- Validate video open/close, URL entry, room controls, and the More sheet at desktop and mobile sizes.
