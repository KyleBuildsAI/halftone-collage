---
name: halftone-collage
description: "Create or prompt for Frontier-style halftone editorial prints, covers, series and short films with cutout photography, fibrous paper and vivid spot inks. Use for this print-collage look, including motion sequences linked by one visual motif. A general image, UI or video request is insufficient."
---

# Halftone Collage

Make an idea legible in a single still, even as a thumbnail. The original Frontier illustrations used a common print brief followed by a different scene in each image. They were generated separately from text.

## Choose a format

When someone asks what to make or invokes this skill without a subject, suggest one specific print and one short film. Give a concrete action, a surprising substitution and a ready-to-use request. Tailor both to their subject if supplied. For a clear request, go straight to that format. Suggestions alone do not start generation.

**One image**

```text
$halftone-collage Make a landscape print of a whistling kettle. Let the steam form a crowing rooster. Use ultramarine paper and one red comb.
```

**A finished video**

```text
$halftone-collage Make a 20-second 1080p film about the first train of the day. Match the curve of a clock, a coffee cup and a tunnel. Hold each full print for four seconds. Return to the clock for the title "First Train". Use an original instrumental score.
```

For a video or animation, use the print method below to design each shot. Read [Making a film](references/film.md) to plan the match cuts, motion, sound and export. For a storyboard or prompt request, stop at that deliverable.

## Find the picture

1. Name the action in the user's idea. What passes, splits, vanishes, lines up, comes apart or changes direction? Translate the action into a physical event a photographer could catch. When the idea is abstract, consider a few different events privately and choose the clearest one. Keep a concrete scene the user already specified.
2. Give one object a surprising but readable role. In Eject, a relay runner passes a stick of RAM. The hands establish the sport. The memory replaces the baton. That substitution tells the story.
3. Describe the decisive instant. Locate the two or three largest shapes in the frame. Name what enters at an edge, what touches or aligns, and where the eye lands. Reserve empty space for a headline only when the surrounding design calls for it.
4. Treat each ink as information. Pick a paper color, a photographic ink and a strong accent carried by the action. Extra colors can distinguish sources. Keep values far enough apart for the shape to read without texture. Use arrows, contours, rules or a target only if they explain a specific relationship.

## Compose the prompt

For the original look, start with this exact paragraph, one space, then the scene. Adapt the format, publication, text and exclusions to the actual request. Remove any conflicting default instead of appending a contradiction. The engineering subject and the no-games clause belong to the original commission.

```text
Use case: stylized-concept. Art director's brief: a single original, landscape 3:2 cover illustration for one idea in an exceptionally well-designed independent engineering journal. Flat editorial photomontage, physical halftone photography carefully cut out and printed with vivid spot inks on fibrous paper. Confident cut silhouettes, dramatic scale, deliberate negative space, fine print grain, thin precise schematic marks, crisp focal point. Sophisticated, restrained, optically balanced full bleed art, striking when seen small. Every mark should advance this specific story. No glossy 3D, no isometric view, no games, no brains, robots or cyber doodles, no sci-fi lighting, no ornamental type, no board or mockup frame, no watermark. DO NOT add a title, body copy or captions.
```

Write the rest as one art director's brief. Include the concept in plain language, photographic subject and crop, action or transformation, the precise exception that makes it memorable, color placement, and likely mistakes to prevent. End when every sentence changes what would be printed.

- **Single cover.** Default to a full-bleed landscape image with no typography. Render page copy and code as abstract rules. When type is requested, quote it exactly and remove the no-type language. Keep any unrelated text out.
- **Series.** Keep print texture, tonal contrast and crop discipline consistent. Vary the verb, silhouette, viewpoint, dominant ink and position of the focal point. Lay the scenes out mentally before generating. A repeated layout with different props will read as a template. Honor deliberate recurring motifs.
- **Style reference or edit.** Distinguish the image to preserve from a reference for the printing style. Inspect local inputs before use. For an edit, name the subject, pose, likeness or layout to preserve and state exactly what can change. For a fresh subject, the text brief alone is the original method.
- **Prompts only.** Return the complete, paste-ready prompt for each requested image. For an explanation or request for the originals, show the shared paragraph and the relevant original scene or link the archive. Skip generation for these requests.

## Render and review

For image requests, use the built-in image generator, one complete prompt per independent asset. Follow the host imagegen workflow for reference inputs, edits, saving and delivery. If the user asks for a grid, assemble the requested deliverable from separate finished images unless they want a single collage. Keep new project files out of the skill itself.

Inspect each result. At thumbnail size, can you tell what is happening and where to look? At full size, check screen dots in the midtones, sharp cut edges, paper texture, anatomy, source counts and contacts. Check whether the accent actually follows the action. For a continuous line, inspect its origin, direction, point of contact and exit. If it misses, describe those positions in the correction. Look for stray letters or accidental logos. If the action is unclear, simplify the objects or change the crop first. If it looks digitally glossy, specify matte ink and visible halftone dots. Correct one failure at a time, preserving the rest. Supply the final images and their exact prompts.

## Prompt book

When the user wants to learn or reuse the prompts, the [offline prompt book](references/prompt-book.html) pairs each picture with its exact text. It can assemble a new prompt without running a generator. For a worked correction, compare the [first record print](references/plates/needle-drop-first.png) with the [revised print](references/plates/needle-drop.png). Their [two prompts](references/needle-drop.txt) show how to reroute the ink into the groove while preserving the rest of the composition.

## Original plates

Use the [seven verbatim prompts](references/frontier-prompts.txt) to recover a particular brief. To inspect a visual precedent, open the relevant local PNG. These examples are optional. Borrow the visual logic and develop a new subject.

| Plate | What carries the meaning |
|---|---|
| [Eject](references/plates/eject.png) | Only the object changing hands gets color. |
| [Ghost Shift](references/plates/rehearsal.png) | One solid path survives a fan of faded possibilities. |
| [Eyeline](references/plates/eyeline.png) | A cropped eye and two dotted sightlines connect separate targets. |
| [Third Ear](references/plates/patchbay.png) | Three ink colors keep the sources identifiable after they join. |
| [Undertone](references/plates/undertone.png) | Fine lines trace vibration back to the quieter object. |
| [Unwind](references/plates/unwind.png) | Tweezers lift the one red line shared across many pages. |
| [Faultline](references/plates/faultline.png) | The lens isolates a single crossing and magnifies the print dots. |
