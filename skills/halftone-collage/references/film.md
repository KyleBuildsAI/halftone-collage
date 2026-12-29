# Making a film

Use this when the user wants a moving sequence in the Halftone Collage style. Deliver the requested movie when rendering is available. If asked only for instructions, a storyboard or prompts, leave the shots unrendered.

## Decide what stays in place

Pick an idea that works in one sentence. Draw an imaginary line through the frame. What different things can take turns occupying it? A wet coffee ring, a bicycle wheel and a tunnel mouth can put three places on one circle. A ribbon of tape, a river and a bicycle lane can share a bend.

Keep the physical event different in each shot. A wheel rolls, coffee spills and sunlight crosses a tunnel. Match the center and scale of the curve at the instant of a cut. If an image has to stretch, change the camera framing or make a better plate.

When given a reference film, inspect it visually. Record the first and last frames, cut times, repeated shapes, first type, longest hold and how the final mark resolves. Use those observations to direct original scenes, words and sound. Keep reference footage out of the export.

## Budget the time

Set aside the ending first. Reserve enough quiet screen time for the actual title to be read twice. Choose the number of prints from the remaining duration and the user's pace. At a relaxed pace, allow four to six seconds per hero image, including at least three seconds where the whole idea is legible. Reduce the number of hero shots if needed. Revisit a detail for a quicker beat only after the viewer knows the full print.

An example for **First Train**, a 20-second loop at 30 fps:

| Time | Frames | Picture and movement | Sound |
| --- | --- | --- | --- |
| 0-5 s | 0-149 | A round station clock. Its last tick releases a bird. | Two dry ticks |
| 5-10 s | 150-299 | Match the clock to the rim of a cup. One black coffee ring spreads. | A cup touches a saucer |
| 10-15 s | 300-449 | The ring becomes a tunnel mouth as a train emerges. | The rhythm opens up |
| 15-20 s | 450-599 | Return to the clock. Set the title in the clear paper and let it breathe. | One resolved chord |

For a longer film, build an arc. In *The sound of morning* the first pictures wake up one by one. The street becomes a rhythm section. A few familiar curves return close up, then the opening horizon carries the credit. The change in pace comes from what moves inside the frame.

## Prepare the plates

Write a separate full prompt for each still using the shared print brief. Set a common landscape ratio for the group. For a 16:9 export from a 3:2 print, protect the middle 84% of the height or leave true blank paper at the sides for a wider field. Mark the contact point, foreground layer, hinge, direction of motion and safe crop for each shot. Inspect real output before assuming those coordinates. Use the original images for existing work.

To build a match cut, measure three things on the source image: the horizontal center of a curve, its highest point and its radius. For a circular rim of radius `r` in source pixels and a desired screen radius `R`, set the camera scale to `R/r`. The top of each rim can now land on the same screen coordinate. For a less exact contour, align two points and the tangent, then check a view of the outgoing and incoming frames together.

## Animate and export

- Compose a small silent proof. Keep dots, pulp and sharp edges intact. Separate the moving ink or physical object from the paper. Put a hand on its axle, throw a punched chip on a gravity arc or let a beam rake across a record. Give each motion a cause and a rest.
- Use straight cuts when the geometry matches. A transition earns its place when a physical action motivates it. Add type in the renderer, after generating the prints. Check the words on a phone.
- Follow the requested audio treatment. For an original score, leave rests for small real-world sounds. Align contacts to observed transients. Listen to the quietest passage, loudest passage and ending. A silent film should contain no sound.
- Use a renderer available in the user's environment. For web delivery, a practical default is a 1920 x 1080 H.264 MP4 with square pixels, yuv420p, fast-start metadata and AAC if it has sound. Preserve a higher-resolution master when requested. Export a poster from a clearly readable frame.
- Count frames against duration times frame rate, check the cut points, decode through the last frame, and play the delivered file. For a loop, examine the join. Save the film and source prompts together. State any missing tool or unverified playback environment accurately.
