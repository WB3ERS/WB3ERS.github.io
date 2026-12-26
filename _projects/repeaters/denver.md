---
title:     Denver, CO Repeater Map
summary:   An interactive map of the coordinated repeaters around Denver and across Colorado.
parent:    /projects/repeaters/
subjects:  [Repeaters, Maps]
posted:    2026-12-26
image:     /assets/images/repeaters/denver_repeater_map.png
published: true
---

**[Open the map](https://natersoz.github.io/radio/repeaters/denver/dist/)**

[![Map of repeaters around Denver, with a count at each town][denver-map]](https://natersoz.github.io/radio/repeaters/denver/dist/)

The [Colorado Council of Amateur Radio Clubs](https://www.ccarc.net/) (CCARC) coordinates
repeaters in Colorado. Its [public list](https://coordination.ccarc.net/cgi-bin/ccarc/fcpub?OPT=LIST)
is a table of 476 repeaters with town names, but no map. This project puts the list on one.

## Using the map

- Search for a town, callsign or frequency.
- Filter by band or mode.
- Click a pin to see the frequency, offset, tone and mode of each repeater there,
  with a link to its CCARC record.
- Tick "Show off air" to include repeaters that CCARC lists as off air.

The map opens on Denver and covers the whole state.

To use the repeaters in [Google My Maps](https://www.google.com/mymaps) or Google Earth,
download the [KML file](https://natersoz.github.io/radio/repeaters/denver/dist/colorado-repeaters.kml) and import it.

## Limits

- **Most pins mark a town, not a tower.** CCARC's list usually names only the town,
  so the map does not show coverage or line of sight.
- Named mountain sites are approximate, and a few are best guesses.
- 41 repeaters have no usable location. The web map lists them below the others;
  the KML file leaves them out.
- The list is a snapshot from December 26, 2026.
  Check the CCARC record before programming a radio.

## How it works

Python scripts download the list, look up each town, and build the web page and the KML file.
The code was written by Claude, an AI assistant, and is
[on GitHub](https://github.com/natersoz/radio/tree/main/repeaters/denver).

[denver-map]:  /assets/images/repeaters/denver_repeater_map.png  "Repeaters around Denver. A number is the count at that town."
