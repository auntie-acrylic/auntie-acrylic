# Auntie Acrylic

A personal agent that knits your to-do list into one very ugly sweater. Kevin, a cat who did not agree to this, has to wear it.

![Two needles knit a sweater onto a grumpy cat while someone types chores](docs/auntie.gif)

Built for [Fly.io Hack-mas 2026](https://fly.io/hackmas).

**Try her:** https://mcp-auntie-acrylic-caq3m.sprites.app

## What she does

- You talk to her. She decides what is a chore, when it is due and what picture it gets, and knits it onto the sweater row by row.
- Her replies are knitted on the chest, so she keeps them short. She has opinions.
- Late chores get moth holes. A long list makes a long sweater.
- She looks out of the window. "Wash the car on the next dry day" makes her check the forecast and pick the date.
- "Knit the issues from superfly/flyctl" makes her read a public GitHub project and choose what goes on the wool.
- She remembers what you tell her about yourself, changes the lights to suit the mood, and nags you when you come back after a while.
- Cast off a finished sweater and it hangs in the closet forever. You can save it as a picture. You cannot return it.

## How she works

She lives entirely on one Fly.io Sprite, brain included. There is no model API key and no token bill.

**She writes a pattern, the code follows it.** The model is Gemma 4 E4B, running next to the web server with llama.cpp on the Sprite's CPUs. It does not write prose or call functions. It writes a knitting pattern:

```
WORK
KNIT Submit the thesis | by monday | book
KNIT Water the ferns | - | plant
SAY A thesis AND ferns. I will need a bigger cat.
```

A grammar, rebuilt for every message, only allows steps that make sense for your sweater. She cannot finish chore 7 if you have six. She copies your time words and plain code turns them into a date in your time zone, because small models are bad at calendars.

**The connector is her window.** The forecast comes from Open-Meteo through a Sprites connector. She uses the main city of your browser's time zone, so nobody asks where you are and your address goes nowhere. When a chore depends on the weather, she knits it, looks out, and then tells you which day she chose.

**There is nothing to steal.** The Sprite holds no keys. GitHub is read without a token, so she can only see public projects. The model cannot run code, open links or write outside the grammar, so the worst thing a hostile message or issue title can do is become an ugly patch.

**She naps.** Twenty seconds after the last visitor leaves, the app suspends its own Sprite with the model still in memory. The next visit wakes it up mid-thought instead of loading 5 GB again.

**She keeps everything.** Sweaters are plain JSON files on the Sprite's disk. Casting off also takes a Sprite checkpoint, so the closet can be restored.

**She has backup needles.** If the model is still waking up, a small rule-based version of her keeps knitting.

Every stitch is drawn on a canvas from hand-made 13 x 13 charts. No images, no libraries, no build step.

## Run your own

She can be cloned from her own Sprite. Inside a new Sprite of yours:

```sh
git clone https://mcp-auntie-acrylic-caq3m.sprites.app/auntie.git auntie && cd auntie && ./setup.sh
```

Then make its URL public (`fly sprites config update --url-auth public`). To open her window, add a Custom API connector for `https://api.open-meteo.com` in the Fly.io dashboard and allow this Sprite to use it. Open-Meteo needs no key, so any word will do as the token.

## The files

| File | What it does |
| --- | --- |
| `brain.js` | The rules, the lessons, the grammar and the pattern reader. Start here. |
| `needles.js` | Starts the model and talks to it |
| `weather.js` | Looks out of the window through the connector |
| `github.js` | Reads public GitHub issues, without a token |
| `server.js` | The website, the sweaters, the naps and the checkpoints |
| `public/knit.js` | Turns a sweater into stitches |
| `public/motifs.js` | The 28 charts |
| `public/app.js` | The needles, the googly eyes, the jingle |

Weather data by [Open-Meteo.com](https://open-meteo.com/). Made with a lot of help from Claude.
