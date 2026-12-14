# Photo characters

All photos were supplied by Dave on 12 Dec 2026 (Wikimedia Commons was unreachable from the build network). Cut out with rembg (birefnet-general; isnet-general-use for Evil Cat) and given a white sticker edge. Drawn as-is in game, no face or limbs drawn on top.

| Character | Treatment |
|---|---|
| Good Cat | orange cat, head only |
| Evil Cat | dark grey cat, head only; wider crop of the original photo, shadows brightened (gamma 0.45) so both eyes show, black border |
| Toilet | cut out of a bathroom photo, rainbow border |
| Astronaut | tiny figure from a lunar photo, cut as a soft ellipse with a generous margin of moon around the figure |
| Frog, Pigeon, Hamster | cut out, no border (hamster lifted out of a hand) |
| Goldfish | whole photo, no cut-out, frame fading aqua to blue to violet |

Code: the script block with id "photo-chars" at the end of ../index.html embeds these as WebP data and swaps each character's d() for drawImage. face() skips characters with c.photo set.
