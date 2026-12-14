# Event commentators (commentary.js)

During every event, one duo of off-duty contestants calls the action from a small strip at the bottom of the screen. Nothing in it takes taps or keys, so the controls are never blocked. It pauses during TIME OUT, says the duo's names and styles on the event's intro card, and gives a final call on the results card. With Read Aloud on, each line is spoken in that character's own voice and the next line waits for the voice to finish.

- **24 fixed duos**, each built on a clash of commentary styles: Toaster (wants mayhem) & Teapot (doing it properly), Battery (hype machine) & Traffic Cone (couldn't care less), Pigeon (gets the rules wrong) & Toothbrush (neat freak), Old Radio & Peanut (conspiracy theories), Mirror (only talks about themselves) & Scissors (brutally honest), and so on. The full list is in `CM_DATA.STYLE` and in the Collection.
- **444 exchanges, 1,122 lines.** Each duo has lines for: the open, someone taking the lead, a lead change or comeback, a bonk, a death, neck and neck, a win, a tie, and chatter between plays. Competitor names, the event name and the place are fill-in blanks.
- **Rotation:** duos are chosen least-seen first (eliminated or benched contestants are a bit more likely), and each exchange goes through the same seen-tracking as story scenes, so nothing repeats until that duo's pool for that moment is used up. A duo can only appear when neither member is competing in the event.
- **Collection:** a "Commentator duos" section lists every duo, seen or not.
- **Leads** come from a per-event probe (`LEAD` in commentary.js). Events without a probe still get opens, bonks, deaths, chatter and results.

To add a duo, add a `'Name A|Name B'` entry to `CM_DATA.PAIRS` (one exchange per line, `o A: ... || B: ...`) and a style for each name in `CM_DATA.STYLE`.
