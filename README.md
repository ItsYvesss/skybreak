# SKYBREAK

YVZ’s side-view 3v3 volleyball game. Serve the repository root as a static website. No build step or server credentials required.

## Lobby music

Golden Hour is an original 60-second instrumental loop. Use the music button beside the eye to mute or resume it. The browser remembers your preference. If autoplay is blocked, tap Play music. The track fades away for the intro, training, dialogue and gameplay, and pauses when the tab is hidden.

## Controls

Use portrait or landscape. Drag the stick left or right and release to stop. Push it farther to run faster. You can jump or hit with another finger while moving.

| Action | Control |
| --- | --- |
| Move | Glide the stick, A / D or arrow keys |
| Aim and toss | Hold Toss, left click or F, then release |
| Opponent serve | Starts automatically after two seconds. Move into position and tap Bump to receive. |
| Jump | Tap Jump, Space, W or Up |
| Spike | Tap Spike or click in the air |
| Bump | Tap Bump or click on the ground |
| Block | Tap Block or press Q at the net |
| Basic serve | Tap Basic or press B before tossing |
| Slide or float serve | Tap Slide or Float, or press X |
| Replay tutorial line | R |
| Pause | Esc |

The reticle shows the predicted peak of your toss. Tap for a low toss or hold for a higher toss. Jump as the ball drops, then click as it comes within reach of your hitting shoulder.

Matches default to manual movement. Options can set auto-run for future matches. Training starts with auto-run and slows the ball for practice. Toggle running assistance at any time.

## Jump skills

Venoms earns one skill point (SP) each time the team scores in Story, Quick Match or the tournament. Practice does not award SP. Open Skills from the menu or before either team serves. Spending one SP raises the ace’s jump by one level. Progress saves in this browser and follows the ace slot when players swap.

The fifth upgrade unlocks Boom Jump. Jump normally and hit near your peak with the ball above and slightly in front of you for a faster Boom Spike or Boom Serve. Use Preview Boom on the Skills screen to see it in action without spending points.

## Clubhouse

The ten-second intro starts automatically and opens the locker room when it ends. If the browser blocks sound, tap Sound off to enable it. Use Skip or Escape to enter the locker room immediately. Tap the SKYBREAK logo or choose Options → Play intro to replay the ten-second film with music. Match opens Story, Tournament, Quick Match and Training.

* Win against Ember, Frost and Eclipse in order to finish Story. Quick Match lets you practice against any of them without changing chapter progress.
* You start with 100 coins. The tournament costs 100 coins to unlock once. Win three matches in the eight-team bracket to take the cup. After a loss or a title, start another bracket for free.
* Score a point to get 10 coins and 1 SP. A win earns 50 extra coins. Winning the cup adds 150 coins and a trophy. Training gives no rewards.
* Collect 40 coins once per local day and claim completed missions. Shop kits change your team on court. Open Recruit to preview a player and sign them with coins.
* All progress is local to the current browser. Clearing site data resets your club.

## Manage Players

Tap a player to open Growth. Spend 10 coins for +5 in a stat, up to eight times per stat. The minus button refunds each purchase in full. Winning with a player earns one Grit fragment for them. Two fragments unlock one permanent Breakthrough, adding 2 to all four stats, up to five times.

Attack speeds up spikes and jump serves. Defense improves dig duration and reach. Speed changes movement on court. Jump adds to the vertical jump you already earned through Skills. The ace contributes 70% of each team rating, and the other two starters contribute 15% each.

Use the arrows beside Preset to switch between three saved starting lineups. Preset Management lets you pick a slot on the left and its replacement on the right. You can also tap Starter or Bench in a signed player's profile to choose their position. Skills stay with the ace slot. Growth stays with the player.

## Voices

Before a match, Coach Renji and YVZ speak four lines. Replay, advance, mute or skip the scene. Dialogue uses the device's available English speech voices. Captions advance even if speech is unavailable. The tutorial plays the bundled ElevenLabs recording.

## Testing

Run `node tests/club.cjs` from the repository root for a headless check of the tournament, club economy, story unlocks, roster, dialogue and serving. The test uses stand-ins for browser graphics, storage and audio.
