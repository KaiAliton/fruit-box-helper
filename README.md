# Fruit Box Helper

A Chromium extension that uses the game's stored solution to play Classic rounds on https://fruitboxgame.com/.

## Install

1. Download and extract this repository.
2. Open edge://extensions or chrome://extensions, enable Developer mode, choose Load unpacked, and select this folder.

## Use

Click "Fruit Box: solve" in the top-right corner to start and solve a fresh Classic round. This replaces an active round. Click it again to stop.

To solve a Challenge, choose a leaderboard entry and click "Start challenge". The helper starts automatically.

The helper uses React internals and may break if the site changes. Score submission is manual. Tested in Edge: 170/170 in a fresh Classic round. The English site interface is required.

## Target time

Enter a target clear time in seconds (1 to 119) in the field next to the solve button before starting a round or challenge. Leave it blank for the default pace.

The helper waits before the final move to approach the target. Actual clear time can differ because of browser timing, game updates, device performance, or a target too short for the moves to finish.

In three local Edge tests, a 1-second target cleared 170/170 in 1.6–1.7 seconds. Very short targets are not guaranteed.