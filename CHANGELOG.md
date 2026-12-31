# Changelog

All notable changes to Go2FGym. Generated from `releases.json`; edit that file, not this one.

## 1.40.0 (2026-12-31): Your exercises, one tap away

- 👇 **Show button in view**: Pick a muscle group and Show exercises is right there above the tabs, with no scrolling.
- 🩹 **Works around injuries**: Every AI workout now takes the injuries or limits saved on your Body tab into account.
- 📄 **Clearer credits**: The app no longer says the exercise photos are public domain; their copyright is unclear.

**Changes**

- Train: with a muscle group picked, Show exercises stays above the tab bar while you scroll
- Build my workout shows your saved injuries or limits
- Privacy texts say that injuries or limits go to your AI provider when you build a workout
- Credits: exercise data is under the Unlicense; the photos' copyright is unclear

**Fixes**

- Build next and Build my workout ignored the injuries or limits saved on the Body tab; only the AI report and sport workouts used them
- In a sport workout, a long note could cut off the injury

## 1.39.0 (2026-12-28): Always upright

- 📱 **Always upright**: Turn your iPhone or iPad sideways and Go2FGym stays upright in your hand, as if rotation were locked.
- 👆 **Everything still works**: Sideways, taps, scrolling, swipes and pull to refresh follow your finger as they do upright.
- 🔖 **Your place is kept**: Turn the phone and turn it back: you're at the same spot on the page.

**Changes**

- Sheets keep their full height sideways, and the header and bottom bar clear the notch and the home indicator
- On an iPad in Split View or Slide Over, a window that is already tall is left as it is
- The keyboard, iOS prompts and the share sheet still turn with the phone: iOS draws those

## 1.38.0 (2026-12-23): Real sports facts

- 📅 **Facts, not jokes**: The sports fact on your achievement card is now told straight, from Wikipedia.
- 🏅 **What the athlete did**: A birthday also says what the athlete won or does today, not just when they were born.
- 🎲 **Half birthdays, half events**: Roll the dice and get birthdays and sports events in equal numbers.

**Changes**

- Achievement card: the sports fact is neutral, with no jokes and nothing about your workout
- Birthdays include the athlete's achievement or current team, taken from their Wikipedia page
- 🎲 Another fact deals birthdays and events 50:50, in random order
- Accidents, attacks and deaths are left out of the events
- With an AI key, the AI only shortens the text; a line with a wrong name or a number that isn't in the source is refused

**Fixes**

- A long sports fact could be cut off on the card

## 1.37.1 (2026-12-22): Safer widget

- 🛡️ **Safer widget**: The Home Screen widget only reads your settings now; it never writes them.

**Fixes**

- With no saved settings yet, the widget created the settings file itself; now only the app saves it

## 1.37.0 (2026-12-20): Training load across sports

- 📈 **One load for every sport**: Gym workouts, runs and rides scored the same way, minutes × effort (1–10), so you can compare and add them up.
- ➕ **Add activity**: Log a run, ride, swim or any of your sports on the Body tab in a few taps.
- 🟢 **80 : 20 and form**: See your easy versus hard split, your form (fresh, steady, building or very tired), and monotony.

**Changes**

- Rate how hard each gym workout was (1–10) on History; unrated workouts count as 6
- Body tab: new Training load section with this week's load against a usual week, form, and the easy : hard split; Full adds a weekly chart by sport, monotony and recent sessions
- New risk flags: load jump across all sports, fatigue well above fitness, the same load every day, and too few easy sessions
- The AI physique report now uses your training load

## 1.36.0 (2026-12-20): Short and Full views

- 📏 **Short or Full**: Body and Progress open in a short view with just the key points. Switch to Full for every detail; the app remembers your choice per tab.

**Changes**

- Body, short: BMI and VO2 max, the AI report's headline and top 3 improvements, one line per sport, the top 3 risks and strength as chips
- Progress, short: this month, your goal and what to train next in one line, the sets-per-week chart and your top 3 lifts
- Links at the end of each short section open the Full view

## 1.35.0 (2026-12-20): Body tab

- 🧍 **New Body tab**: Age, sex, height and weight give your BMI and strength per kilo. Add VO2 max, resting heart rate or body fat for sharper advice.
- 🏃 **A path for each sport**: Pick running, cycling, swimming or 12 other sports. Each gets its own focus, key exercises, what to watch, and a one-tap workout.
- ⚠️ **Risks**: Flags load jumps, push and pull imbalance, legs too weak for your sport, short sleep, a high resting heart rate and more.
- ✨ **AI physique report**: Strengths, what to improve first, risks, a plan for each sport and the next 4 weeks, from your profile and workouts.

**Changes**

- New Body tab with your profile, sports, risks, training balance (push : pull, upper : lower), workouts and sets a week, and strength for your size with levels for squat, deadlift, bench and overhead press
- VO2 max rated for your age and sex, BMI category, and a report-accuracy meter that says which measurement to add next
- AI physique report (Claude or OpenAI key); it shows a note when new workouts or profile changes make it out of date
- The profile is saved in body-profile.json and included in the iCloud backup

## 1.34.4 (2026-12-20): Compact calendar

- 📅 **Compact calendar**: The History calendar is about a third shorter, so the month summary and your workouts sit higher on the screen.

**Changes**

- Calendar days are shorter, with the muscle-group dots in one small row under the date (up to four, then +N)
- Tighter month header and spacing

**Fixes**

- The first week of a month could be taller than the others

## 1.34.3 (2026-12-20): Centred AI button

- ✨ **Tidier AI button**: The ✨ new caption button in the Lift show is centred and a little bigger, and spins while it works.

**Fixes**

- The ✨ button next to the Lift show caption sat off-centre in its circle
- The 🎲 button in the card editors is centred too

## 1.34.2 (2026-12-20): The card stays in view

- 👀 **Stays in view after ✓**: Ticking a set keeps the whole card in view, even when the keyboard closes.

**Changes**

- After ticking or adding a set, the card is checked again over the next second and when the keyboard closes; if iOS moved the page, the card comes back into full view. Scrolling yourself stops it

**Fixes**

- Ticking a set right after typing reps could leave the card hidden under the pinned stats

## 1.34.1 (2026-12-20): The whole card in view

- 👀 **See the whole card**: Logging or adding a set brings the whole exercise into view, below the stats and above the rest timer.

**Changes**

- After ticking, adding or removing a set, the exercise card scrolls gently into full view if any part of it was hidden; a card already in full view stays still

**Fixes**

- The card in progress could stay half hidden under the pinned workout stats after logging a set

## 1.34.0 (2026-12-20): The real sky behind your achievement

- 🌤 **Sky theme**: The achievement card's background shows the real sky when you finished: sun, moon or stars.
- 🌨 **Weather included**: Clouds, rain, snow or fog from the weather at your location, plus a snowy ground in winter.
- 🌙 **Sun and moon where they were**: The sun at its real height; after dark, the moon in its real phase.

**Changes**

- Achievement card theme 🌤 Sky: the background follows the time you finished, from night through sunrise and daylight to sunset
- Weather from Open-Meteo (free, no account) at your phone's location, rounded to about 1 km; only the result is saved with the workout, not where you were
- The header shows the weather, e.g. ❄️ −3° · Vilnius, and the editor says what the sky shows ("light snow · night · moon 86% lit")
- If Location is off for Scriptable, the card explains how to allow it and keeps working with the other themes

## 1.33.0 (2026-12-20): QR code to the app

- ▦ **Scan to get Go2FGym**: Achievement cards carry a QR code to the Go2FGym site, so friends can get the app.

**Changes**

- Achievement cards show a QR code with GET GO2FGYM beside the big number; it opens gadominas.github.io/Go2FGym, where the tour and install steps are
- A big total shrinks to fit beside it; ▦ QR code to the app turns it off

## 1.32.1 (2026-12-20): Compact cards

- ▶️ **Compact cards, preview on the left**: Exercises not started are half the height, with the animated photo on the left.

**Changes**

- Workout cards not started: animated photo on the left (about 30%), name, last time and sets on the right, smaller buttons; tap the photo for the preview
- Once in progress, the card switches to the full layout

## 1.32.0 (2026-12-20): On this day in sport

- 📅 **A sports fact on your card**: The achievement card adds a real sports fact from that date, made funny by your AI coach.

**Changes**

- The achievement card looks up Wikipedia's "On this day" for the workout's date and picks a sports fact: an athlete's birthday or a sports event (Baltic ones first)
- With an AI key, the coach turns it into one funny line about your workout; without one, it's the fact plus "Me today: …"
- 🎲 Another fact, and Hide or Show it on the card; on 4:5 the comparison becomes one line to make room, Story keeps everything, Square uses the fact as its caption
- Offline: the card still works and offers Try again

## 1.31.0 (2026-12-20): Previews on cards, no more jumping

- ▶️ **See it before you start**: Exercises not started yet show their animated photos right on the workout card.
- 📌 **Stays where you tapped**: Logging a set keeps that set exactly where your finger is; the screen no longer jumps.

**Changes**

- Workout cards not started show the start and end photos as an animation; tap it for the 10-second preview. It goes away once the exercise is in progress
- After ticking a set, adding a set or starting an exercise, the screen keeps what you tapped in the same place, even when cards change size or pair up side by side

**Fixes**

- Logging a set could make the workout list slide up or down

## 1.30.0 (2026-12-20): Achievement cards

- 🏆 **Achievement card**: A shareable picture of your workout: kg lifted, time, sets, reps. No photo needed.
- 🪜 **The lift ladder**: Cows, cars, tractors, dinosaurs: what you passed, where you landed, what's next.
- 📈 **Vs last time**: How much more (or less) you lifted than last time, with your recent workouts as bars.

**Changes**

- Every workout's Strava section has an Achievement card: kg lifted and what it equals, minutes, sets, reps and exercises
- The lift ladder shows the milestones you passed (✓), a YOU marker where you landed, the next one with kg to go, and the one after
- Vs last time: the change in kg and %, last time's total, and bars for your last six workouts
- Three themes (Night, Fire, Lime) and three shapes (4:5, Square, Story); caption is an achievement line, your AI Strava title or a 🎲 joke
- New milestone: a farm tractor 🚜 at 4,000 kg

## 1.29.1 (2026-12-20): Even side-by-side cards

- ⇆ **Same height**: Side-by-side exercise cards are now the same height, with their set rows lined up.

**Fixes**

- Side-by-side exercise cards had different heights when one had a longer note

## 1.29.0 (2026-12-20): Two exercises, side by side

- ⇆ **Side by side**: Two exercises in progress sit next to each other, so you see both without scrolling.

**Changes**

- When two exercises next to each other are both in progress, they share one row in a compact layout: kg, reps, ✓, × and Remove, Add set and Complete all fit
- Completing one puts the other back at full width; starting the next one pairs it up again
- Drag ⠿ is hidden in the side-by-side row; it returns at full width

## 1.28.0 (2026-12-14): Widget: what to train next

- 🎯 **Train next on your widget**: Your widget shows which muscle groups to train next for your goal, fresh at each refresh.

**Changes**

- Small widget: Train next (e.g. Glutes + Core) as the headline, your goal under it and the last workout in the footer
- Medium and large widgets: a 🎯 Next row with why (sets this week against the goal's target); large also says what to ease off
- Lock Screen widgets: Next: Glutes + Core
- The widget works it out at each refresh with the same rules as Progress › Your goal, and follows a goal changed in the app

## 1.27.1 (2026-12-14): Easier ⋯ on workout cards

- ⋯ **Bigger menu button**: The ⋯ on saved workout cards is larger, centred and easier to tap.

**Fixes**

- The ⋯ button on saved workout cards was small and its dots sat off-centre

## 1.27.0 (2026-12-14): Your workouts, one tap away

- ★ **Save and reuse workouts**: Save any workout, now or from History, and start it again with one tap.
- 🔥 **Most used first**: Cards show muscle groups, photos, average time and how often you've done each.
- ⏱ **Restart the clock**: Built a workout but haven't started? Restart the clock with ↺ or one tap.

**Changes**

- ★ Save as workout on the current workout and on any past workout in History; name it as you like
- The Train tab shows Your workouts as colourful cards, sorted by how many times you've finished each: muscle groups, exercise photos, average time from your past sessions (or an estimate), number of exercises and when you last did it
- Starting a saved workout fills in last time's weights and reps; ★ Update saves changes back to it
- ⋯ on a card renames or deletes it (deleting keeps your past sessions)
- The workout clock has ↺ next to TIME (tap twice once sets are logged), and offers Start the clock now while no set is logged yet

**Fixes**

- The workout clock kept the time from when the workout was built, even if you started later

## 1.26.1 (2026-12-08): Photo card: faster and tidier

- 📸 **Straight to your photos**: Choose photo or Take photo opens the picker on the first tap. The close button is clearer.

**Changes**

- The Strava section has Choose photo and Take photo buttons that go straight to the photo picker or camera
- In the editor: Choose another and Take another

**Fixes**

- The first tap on Photo card sometimes didn't open your photos
- The photo card's close button was faint and off-centre
- The photo card sheet slid under Scriptable's Close and Share buttons

## 1.26.0 (2026-12-08): Photo cards for Strava

- 📸 **Your photo, your stats**: Pick or take a photo; Go2FGym puts kg lifted, time, sets and reps on top.
- 🐘 **Jokes included**: What you lifted in elephants or cows, plus a joke or your AI Strava title. 🎲 for another.
- 💾 **Save or share**: Bold, Poster or Minimal, in 4:5, square or original. Save to Photos or share it.

**Changes**

- Every workout's Strava section has a Photo card button: choose a photo or take one
- The card shows kg lifted, what it equals (e.g. 1.2 African elephants 🐘), minutes, sets, reps, exercises, the date and the Go2FGym mark
- The caption starts with your AI Strava title when there is one; 🎲 cycles through jokes, or type your own
- Three layouts (Bold, Poster, Minimal) and three shapes (4:5, Square, Original), drawn at 1080 px wide
- Save to Photos or Share… to send it on; large camera photos are shrunk on the phone first

## 1.25.0 (2026-11-28): Your music never stops

- 🎧 **Music keeps playing**: Logging a set no longer stops Spotify, YouTube or podcasts. The app plays no audio itself.
- 🔔 **Rest-over sound**: A notification sound tells you rest is over, on top of your music, even with the phone locked.
- 🟢 **GO! stays**: The green GO! banner and flash still show when the rest ends.

**Changes**

- The end-of-rest beep is now an iOS notification with sound (Rest over: GO! and your next set); +30 s moves it and Skip cancels it
- Settings › Workout: Sound when rest is over (on) replaces Beep with silent mode on
- The first time, iOS asks to allow notifications for Scriptable

**Fixes**

- Logging a set stopped music and video playing in other apps

## 1.24.1 (2026-11-18): Preview in the Lift show

- ▶️ **Quick look in the show**: Tap the exercise photo or name in the Lift show for the 10-second animated preview.

**Changes**

- In the Lift show, tapping the exercise photo or name opens the same animated preview as the workout screen; it closes by itself after 10 seconds, or tap Close or outside it
- The photo has a small ▶ badge so you know it can be tapped

## 1.24.0 (2026-11-18): Never lose your place

- 📍 **Back where you left off**: The Lift show remembers your exercise and set, even after closing it or restarting.
- ⏱ **Rest you can't miss**: A big rest banner with countdown, next set, +30 s and Skip sits on top of the show.
- 🟢 **GO! when time's up**: A beep, a green GO! with your next set and a flash across the screen.

**Changes**

- The current exercise and set are kept with the workout: logging a set moves on to the next one, tapping or typing in a set makes it current, and the show opens there
- The Lift show has a rest banner above the animation and the Workout view: big countdown, draining bar, the next set, +30 s and Skip
- When the rest is over: the beep, a pulsing green GO! with the next exercise and set, and a green flash over the show; on other screens the rest bar pulses and the screen flashes

**Fixes**

- Reopening the Lift show jumped back to the first open exercise and set instead of the one you were on

## 1.23.0 (2026-11-18): Train for your goal

- 🎯 **Pick your goal**: Running, sprinting, strength, aesthetics or bodybuilding: it steers every suggestion.
- 🧍 **Muscle map**: See which muscles need attention, are low, on track or overtrained this week.
- ✨ **Build the next one**: Train next picks the biggest gaps for your goal; build it with AI or pick exercises.

**Changes**

- Progress opens with your goal: chips for Running, Sprinting, Strength, Aesthetics and Bodybuilding, each with weekly set targets per muscle group and a rep and rest scheme
- A front and back muscle map colours each group by its last 7 days against the goal: needs attention, low, on track or overtrained; groups trained in the last day show as recovering
- Train next suggests the two biggest gaps for your goal, skipping recovering groups, with ✨ Build next workout (AI) and Pick exercises
- After a workout, the newest session in History shows What's next with the same goal chips, map and buttons
- The goal steers the AI plan builder and the AI review, and the ✨ Build next button

## 1.22.1 (2026-11-18): Smooth gallery

- 🎞 **Smooth switching**: Picking another exercise in the gallery glides straight to it, with no flicker.

**Changes**

- The filmstrip stays in place when you switch: the highlight moves and the strip glides only as far as needed
- The page keeps its scroll position, and the new photo fades in

**Fixes**

- Switching exercises in the gallery redrew the filmstrip and replayed its scroll from the first thumbnail

## 1.22.0 (2026-11-18): Exercise gallery

- 🎞 **Browse without going back**: A filmstrip under the photo shows the exercises you came from. Tap one to switch.
- 👆 **Swipe or tap the arrows**: Swipe the photo or use ‹ › to step through the list in place.
- ➕ **Add from the photo**: ＋ Add on the photo puts the exercise in your workout; a ✓ marks the added ones.

**Changes**

- The exercise page shows a filmstrip of the list you opened it from (filtered exercises, your workout or a built plan), with the current one highlighted and a counter
- Tap a thumbnail, swipe the photo or use ‹ › to switch exercises on the same page
- ＋ Add / ✓ Added on the photo; thumbnails of exercises already in your workout show a ✓
- Back returns to the list you came from, with your filters

## 1.21.0 (2026-11-18): Clear muscle choices

- 🎯 **See what you picked**: Chosen muscle groups get a red ring and a ✓; the others fade back. ✕ Clear all resets them.

**Changes**

- Selected muscle plates are larger, ringed in red with a ✓ badge, and unselected ones fade when anything is chosen
- The line above the plates says what's selected, e.g. 2 selected: Chest + Arms
- ✕ Clear all unselects every muscle group in one tap

## 1.20.1 (2026-11-17): Set editor always there

- 🎛 **Set editor stays put**: Reopening the Lift show always shows the kg and reps editor, ready for the next set.

**Fixes**

- After leaving the Lift show and opening it again, the set editor was an empty bar until you picked a set in the Workout view

## 1.20.0 (2026-11-17): Train without leaving the show

- 🎛 **Edit sets in the show**: Change kg and reps with − and + or by typing, then log or undo the set.
- 🖼 **See the current exercise**: A small animated photo shows which exercise and set you're on.
- ≡ **Your workout inside the show**: Swap the animation for your whole workout: pick any set or add one, without leaving.

**Changes**

- The Lift show has a set editor: an animated photo of the exercise, its name and set number, kg and reps with − / + (2.5 kg or 5 lb steps) or typed, and Log set or Undo
- ‹ and › step through the sets of the workout
- ≡ Workout swaps the animation for every exercise and its sets: tap a set to edit it, ＋ adds one; clock, stats, captions and the editor stay on screen
- Changes made in the show appear in the workout when you go back

## 1.19.0 (2026-11-17): The Lift show

- 📊 **Milestone progress bar**: Watch the bar fill from a grizzly bear to a cow to a small car as you lift.
- 🎬 **Full-screen Lift show**: Tap the bar for a big animated view made for screen recording and Strava.
- ✨ **Funny live captions**: Captions about your total, pace and next milestone; the AI writes new ones when you pass one.

**Changes**

- The workout header shows a progress bar from the last milestone you passed to the next one, with how far you have to go
- Tap it for the full-screen Lift show: the next object rises as you lift, a celebration plays when it falls, plus clock, kg, sets, reps, pace and the milestones lifted so far
- A big Log set button in the show ticks the next set, so you can keep filming; the rest countdown shows there too
- Built-in captions rotate every few seconds; with an AI key, ✨ writes a fresh one from your numbers, and one is written automatically at each milestone
- Tap the collapse button to go back to the workout

## 1.18.1 (2026-11-17): Keep your music playing

- 🎧 **Your music keeps playing**: Go2FGym no longer pauses Spotify, YouTube or podcasts when you open it or start a rest timer.

**Changes**

- The rest-timer beep now mixes with other apps' audio and follows the Ring/Silent switch
- No audio is started until you tick a set; opening or tapping around the app never touches audio
- Beep with silent mode on is now off by default (it pauses other apps' music while a rest timer runs); existing installs are switched off once

**Fixes**

- Opening Go2FGym stopped music or video playing in other apps

## 1.18.0 (2026-11-07): Built with, explained

- 🧩 **Know what's inside**: Tap any blueprint in Settings › Built with to see what it is, what it does, what it drives and why it matters.
- 📴 **Works offline**: The descriptions come with Go2FGym, so they open instantly, with or without a connection.
- 🔗 **No dead links**: Built with no longer sends you to web pages you can't open.

**Changes**

- Settings 2.0.1: Settings › Built with opens an About sheet for each blueprint (What it is, What it does, What it drives, Why it matters) from text bundled in the script (BLUEPRINT_ABOUT), plus an About blueprints row; the links to the private blueprints repository are gone
- Blueprint trace: Stability patterns 1.0.2, In-app updates 1.1.1, AI configuration 1.0.2, Launch screen 1.0.2, AI invitation 1.2.2, Sound in silent mode 1.0.2, Anonymous usage analytics 1.1.1 (About sections, no code change)

**Fixes**

- Tapping a blueprint in Settings › Built with opened a page that no longer exists (404)

## 1.17.2 (2026-11-07): Ready for the App Store

- 📱 **Ready for the App Store**: Built as an app of its own, Go2FGym gets new versions from the App Store instead of downloading them.
- ✅ **Checked on every change**: Every change now runs the shared app tests: start-up, widget, updates and usage counts.
- ⏰ **Later still means later**: Tap Later on an update and Go2FGym won’t ask again for two days. Settings › Updates checks any time.

**Changes**

- In-app updates 1.1.0: in a native shell (BuildIt) there is no update check or installer, and Settings › Updates says new versions come through the App Store
- Portable bridge recipe: checked; the page's messages already reach Scriptable through a queue it collects, so nothing changed
- Testing recipe: the app-blueprints testkit (lint and five conformance packs) runs on every push (.github/workflows/tests.yml)
- Blueprint trace: Stability patterns 1.0.1, AI configuration 1.0.1, Launch screen 1.0.1, Widgets 1.1.1, Sound in silent mode 1.0.1

## 1.17.1 (2026-11-04): Opens on any iPhone

- 📱 **Opens on any iPhone**: Go2FGym opens on iPhones that aren't signed in to iCloud, every time.
- 📥 **Installs on new phones**: The installer works on a brand-new iPhone without iCloud too.
- 🛡 **Updates safely**: Updating can no longer stop on a phone without iCloud.

**Changes**

- iCloud is used only when Scriptable keeps its scripts in iCloud Drive; otherwise everything stays on the phone
- Settings › Built with lists Stability patterns 1.0.0, Settings 1.1.2 and In-app updates 1.0.1

**Fixes**

- On an iPhone not signed in to iCloud, Go2FGym or its installer could still stop with "iCloud is not supported"

## 1.17.0 (2026-11-03): Hear the timer in silent mode

- 🔔 **Beep in silent mode**: The rest-timer beep plays with the Ring/Silent switch on.
- 🎚 **Your choice**: Turn it off in Settings › Workout if you'd rather keep music playing.
- 🎵 **Music comes back**: Other apps' music can play again right after the beep.

**Changes**

- Settings › Workout › Beep with silent mode on (on): while a rest timer runs, Go2FGym tells iOS it's playing sound, so the beep is heard with the Ring/Silent switch on; music from other apps pauses until the beep

**Fixes**

- The rest-timer beep was silent with the Ring/Silent switch on

## 1.16.4 (2026-11-03): Works without iCloud

- 📱 **No iCloud needed**: Go2FGym now opens on iPhones that aren't signed in to iCloud, keeping everything on the phone.

**Changes**

- Settings and backups use iCloud Drive only when Scriptable keeps your scripts there; otherwise they stay on the phone

**Fixes**

- On an iPhone not signed in to iCloud, opening or installing Go2FGym failed with “iCloud is not supported”

## 1.16.3 (2026-11-02): Round buttons for every action

- ⭕ **Matching round buttons**: Remove, Add set, Up next and Complete are now round buttons with a small label.

**Changes**

- The exercise card's bottom row uses round icon buttons with labels: Remove (left), Add set and Up next (middle), Complete (right)
- Remove turns red and asks to tap again before removing

## 1.16.2 (2026-11-02): Tidier exercise buttons

- 👍 **Buttons where you expect them**: Remove on the left, Add set in the middle, Complete on the right of every exercise.

**Changes**

- The bottom row of each exercise is now Remove (left), Add set and Up next (middle), Complete (right)

## 1.16.1 (2026-11-02): Complete where your thumb is

- ✅ **Complete at the bottom right**: The round green check now sits at the bottom right of each exercise, next to Remove.

**Changes**

- The Complete button moved from the top-right corner of an exercise card to the bottom-right, after Add set and Remove

## 1.16.0 (2026-10-31): The AI does what you say

- 🗣 **Your note comes first**: Ask for 5 sets, super hard or a set rep count and the AI follows it literally.
- 🏃 **Runs between sets**: Laps, stairs or skipping between sets show on each exercise and in the rest timer.
- ✅ **See every request met**: A Your requests checklist shows how the plan handles each thing you asked for.

**Changes**

- Rewritten AI plan instructions with a clear priority order: safety, then your note, then the form choices, then defaults
- Explicit numbers in your note (sets, reps, rounds, minutes) are followed exactly; effort words like super hard set the intensity
- New between-sets activities (for example a stadium lap) on each exercise, counted in the rest time and shown in the rest timer
- Your requests checklist on the built plan, with how each request was met or why it couldn't be
- An explicit set count in your note, like 5 sets or 4x10, is guaranteed even if the AI drifts; up to 10 sets per exercise

**Fixes**

- The AI builder could ignore requests in your note, such as runs between sets or a specific number of sets

## 1.15.0 (2026-10-31): Anonymous usage, if you agree

- 📊 **Help shape Go2FGym**: If you agree, Go2FGym sends anonymous counts of the features you use. Nothing else.
- 🔒 **Anonymous by design**: A random ID made on your phone, never your content, names or accounts.
- 🎛️ **Your choice, any time**: Settings › Privacy turns it on or off, and Send test shows what happened.

**Changes**

- Anonymous usage analytics (app-blueprints · usage-analytics 1.1.0): opt-in, anonymous counts to PostHog's US cloud, with a one-time question and Settings › Privacy (switch and Send test)
- Events: app_open (layout, theme, ai_key, unit), workout_finished (sets), plan_made, review_made (provider), strava_post_copied (part), library_updated, history_exported, app_updated
- Never sent: exercise names, weights, reps, notes, workout titles or your Strava account

## 1.14.0 (2026-10-31): Clearer Settings

- 🗂️ **Sections you can see**: Each Settings section now sits in its own card, so you can tell where it starts and ends.
- 🔤 **Quieter headings**: Section names are small grey capitals, so they no longer look like settings.
- 🎨 **In every palette**: The cards follow your colours, text size and layout, light or dark.

**Changes**

- Settings (app-blueprints · settings 1.1.0): each section's rows sit in one card, with a thin border and a slightly lighter background, under a small muted uppercase heading
- The changed-count line and a section's explanation sit outside the cards; Built with is a card too

## 1.13.0 (2026-10-30): Opens every time

- 🚀 **Opens every time**: The app comes up at once, even from the widget, after quick taps or with slow iCloud.
- ✦ **Meet your AI coach**: No AI key yet? Now and then a short card shows what the coach adds, never during a workout.
- 🛡️ **Your workouts stay safe**: A file iCloud hasn’t delivered is never saved over; a damaged one is kept aside as a copy, so saving carries on.

**Changes**

- Safe start-up (app-blueprints · recipe safe-startup 1.1.0): an empty window in the logo’s dark colour first, then the launch screen, then your workouts and the exercise library, read after the window is on screen and handed to the page in pieces
- One window at a time: quick taps on the widget open one Go2FGym, not several; a new run waits at most 1.5 s for the old window and never refuses to open
- The update check (3.5 s) and the widget’s logo tile (6 s) start after the first screen; the widget snapshot is saved after 0.7 s
- Settings › Updates › Start-up log shows what happened the last times the app opened (kept on this iPhone, replacing startup-log.txt); a start that stalls for 25 s says so on screen
- AI invitation (app-blueprints · ai-invitation 1.2.1): without an AI key, a card names three things the AI coach adds and leads to AI settings with Add key highlighted on the provider in use; at most every 3 days (weekly after the fourth Later), never on a launch that offers an update, never over Settings, a preview or the disclaimer, never during a workout or a library download, and Don’t remind me again ends it
- Removing your last AI key brings the invitation back from the next launch
- Settings › Built with lists the AI invitation blueprint
- A damaged file (settings, workouts, the workout in progress, the disclaimer, AI settings or usage) is copied aside as <name>.broken-<time>.json and started fresh, and Go2FGym says so; damaged workouts come back from the iCloud backup first when there is one

**Fixes**

- Opening the app could show a blank screen, most often from the widget or with slow iCloud
- Restoring workouts from the iCloud backup could hang the start-up; it now waits at most 10 s, and until the backup is in, a new workout can’t replace it
- A file that couldn’t be read (workouts, the workout in progress, the disclaimer, settings, AI settings or usage) could be saved over with empty data
- One damaged file stopped Go2FGym from ever saving again; it now keeps a copy and carries on
- Turn on AI could highlight Add key on the provider that isn’t in use

## 1.12.0 (2026-10-29): Your week at a glance

- 🏋️ **A widget with the logo**: The Home Screen widget wears the Go2FGym dumbbell and colours, in every size.
- 📅 **Your week at a glance**: Last workout, this week’s sessions and, on the large widget, the week as dots.
- 🔒 **Lock Screen too**: Add Go2FGym to the Lock Screen to see your last workout in one line.

**Changes**

- New widget in the shared frame of the author’s apps (app-blueprints · widgets 1.0.0): logo tile and name at the top, one hero, rows and a footer, on the logo’s dark ground
- Shows the last workout (Today, Yesterday or N days ago, its muscle groups and sets) and how many workouts this week; medium adds this week’s other workouts, large also the week as dots
- Small, medium and large Home Screen widgets, plus inline, circular and rectangular Lock Screen widgets
- The widget reads a small snapshot the app saves when it opens and after a workout is saved or deleted, so it is fast and works offline
- Settings › Widget: how often to ask iOS to refresh the widget
- Settings › Built with lists the widgets blueprint

**Fixes**

- A widget never shows Scriptable’s error text: a problem shows the empty state or a plain “Tap to open”
- Widget runs no longer touch the AI settings file (the old key migration now runs only when the app opens)

## 1.11.0 (2026-10-29): Your workout, live

- ⏱ **Live workout clock**: Total time ticks at the top of your workout, always in view.
- 🏋️ **Running totals**: Kilos lifted, sets, reps and exercises done update as you tick sets.
- 🐄 **Fun milestones**: See what you've lifted so far: a grizzly bear, a dairy cow, a small car…

**Changes**

- The Workout header stays pinned and shows the total time, kg (or lb) lifted, sets, reps and completed exercises
- A fun line compares your total to animals and vehicles, with the next milestone to beat
- Totals update as you tick sets, complete exercises or edit a logged set

## 1.11.0 (2026-10-29): Pick. Lift. Log.

- 🏋️ **A logo of its own**: A dumbbell on the rise: lime plates and two teal motion lines.
- 🎬 **Launch screen**: The dumbbell draws itself and the tagline appears for about 2 seconds; tap to skip.
- ✨ **Branded everywhere**: The logo sits in the header, on the empty Workout tab and in the README.

**Changes**

- New Go2FGym logo (dumbbell on the rise): docs/logo.svg and a 1024 px app icon, docs/icon-1024.png
- Launch screen shown for 2.4 s with a short animation and the tagline "Pick. Lift. Log."; tap to skip; still with Reduce Motion (shared launch-screen blueprint 1.0.0)
- Logo mark and Go2FGym wordmark in the header, the logo on the Workout tab when it is empty, and at the top of the README
- Settings › Built with lists the launch-screen blueprint

## 1.10.0 (2026-10-29): Fewer mis-taps

- ✅ **Complete in the corner**: The round green check sits at the top of each exercise, away from the set ticks.
- 👆 **Tap to start**: Tap an exercise or start typing in it and it's marked In progress.
- 🔍 **Review finished exercises**: Tap a completed exercise to see its sets; ↺ Resume only when you mean it.

**Changes**

- Complete moved from next to Add set to a round green check in the top-right corner of each exercise; Remove moved to the bottom row
- Tapping an exercise card, or typing in its weight or reps, marks it In progress and highlights it; an exercise that was only tapped steps back when you start another
- Tapping a completed exercise opens a review with every set and the start and finish time, plus Exercise page and ↺ Resume
- ↺ Resume reopens a completed exercise as In progress

**Fixes**

- Complete sat right below the last set's tick, so it was easy to hit by mistake
- Tapping a completed exercise reopened it instead of just showing it

## 1.9.0 (2026-10-29): Train in your own order

- ⠿ **Drag to reorder**: Hold the ⠿ handle on any exercise and drag it where you want it.
- ↑ **Up next**: One tap moves an exercise right after the ones you've started, ideal for supersets.
- ✅ **Complete and move on**: Complete folds an exercise into one line with kg, reps and time, and jumps to the next.

**Changes**

- Drag and drop exercises in a workout by the ⠿ handle, with touch or mouse; the list scrolls while you drag
- ↑ Up next moves an exercise right after the exercises in progress, or to the top of the open ones
- ✓ Complete marks the remaining logged sets done, folds the exercise into one line (muscle group, kg lifted, reps, minutes spent) and moves it to the completed stack at the top
- The next exercise is highlighted (In progress or Up now) and scrolled into view
- Tap a completed line to reopen it
- Each ticked set records its time, so time spent per exercise is shown

## 1.8.0 (2026-10-29): Easier to get around

- ＋ **Add exercises anytime**: ＋ Add exercises in the workout header opens the list for that workout's muscles.
- 👁 **Quick preview**: Tap the eye on any exercise in your workout to see it moving, without leaving.
- 🧭 **Clear way back**: Bigger back buttons, and a Workout button on every Train screen while you train.

**Changes**

- ＋ Add exercises in the Workout header and under the exercises opens the exercise list filtered to the workout's muscle groups, with a short hint
- ✓ Workout (n) button in the header of the exercise list and exercise pages while a workout is running
- Built plans: Start in the header, Start and add exercises at the bottom, and ‹ Options instead of ‹ Settings
- Preview pop-up from the eye button on workout and plan exercises: photo demo, muscles, last time, and Open exercise; closes itself after 10 seconds with a countdown
- Back buttons are now clearly visible buttons instead of small text links
- Empty Workout tab offers Choose muscles and, with an AI key, Build next workout

## 1.7.2 (2026-10-29): No more black screen

- 🖤 **Opens reliably**: If iOS fails to start the screen on opening, the app now notices and reloads it by itself.

**Changes**

- Startup problems are noted in startup-log.txt next to the app's data, to help track down rare issues

**Fixes**

- Opening the app sometimes showed a black screen until it was closed and opened again

## 1.7.1 (2026-10-28): A tidier header

- 🧹 **Tidier header**: The Settings button now sits neatly in the top bar at every text size.

**Fixes**

- The Settings button on the Train tab overlapped the line under the Go2FGym header
- With Large or Larger text, the 7AM Club link pushed the Settings button off the screen

## 1.7.0 (2026-10-28): Settings, your way

- 🎛 **A real Settings screen**: Equipment, kg or lb, rest timer, backup and AI coach in one place, behind the sliders icon.
- 🎨 **Colours and layout**: Six palettes or Auto, plus Compact and a one-line Tiny layout for long lists.
- 🔠 **Text size and font**: Pick Small to Larger text and the condensed or a serif headline font.

**Changes**

- New Settings sheet (sliders icon on the Train tab): Appearance, Workout, Library, History, AI coach, Updates, Timing, Downloads and Built with; changes apply at once, nothing to edit in the code
- Appearance shared with the other apps: Auto plus six palettes (Go2FGym red in all), Comfortable, Compact or Tiny layout, four text sizes, condensed or serif headlines
- Tiny layout: one line per exercise without photos and one line per workout in History; logging sets stays full size
- Equipment and exercise types are switches; the library updates when you close Settings, and Update library fetches photos for new equipment
- Rest timer and photo downloads are adjustable with ranges and Reset
- Check for updates now, in Settings › Updates
- Settings are saved in settings.json in iCloud Drive › Scriptable › Go2FGym, so updates no longer undo your changes
- AI settings moved from the Train tab footer into Settings › AI coach
- Built with: the blueprints this app follows, with links to read them

## 1.6.0 (2026-10-28): Your AI coach, Claude or OpenAI

- 🤖 **Claude or OpenAI**: Workout plans, reviews and Strava posts now work with either provider. Switch any time in AI settings.
- 🧠 **Pick any model**: Load the models your own key can use, choose one and test the connection.
- 📊 **See your token usage**: Tokens per day, feature and model, so you always know what AI costs you.

**Changes**

- New AI settings sheet (Train tab › AI settings): Claude and OpenAI keys, model picker loaded from your key, connection test, token usage per day, feature and model
- Keys are entered in a native secure prompt and stored in the iOS Keychain; the page only ever sees them masked
- Every AI coach request goes through one shared AI call, following the app-blueprints AI configuration
- One switch under What AI does turns the after-workout review and Strava post on or off
- Without a key, AI-only buttons are hidden and the Strava post offers the Neutral template, labelled “Template — no AI”
- Workout plans, reviews and Strava posts are labelled with the provider that wrote them
- Your existing OpenAI key moves over automatically
- The thinking-effort setting is gone: choose a model instead

## 1.5.0 (2026-10-27): Never miss an update

- 🔔 **Update reminders**: The app tells you when a new version is out, and waits two days if you tap Later.
- ⬆️ **One-tap update**: Update right from the app. No need to run the installer again.
- ✨ **See what's new first**: Every update shows its three best features before you install it.

**Changes**

- Update check on start, with an update sheet showing the release's three highlights
- Update now downloads the new version over the running script after checking it is newer and really Go2FGym
- Later, or tapping outside the sheet, snoozes the offer for two days
- Version shown at the bottom of the Train screen
- checkUpdates setting to turn update checks off
- releases.json, CHANGELOG.md and docs/RELEASING.md for release notes

## 1.4.0 (2026-10-27): Your next workout in one tap

- ⚡ **Instant next workout**: Build next creates a plan straight from your history, no form to fill in.
- 🕒 **Last workout at a glance**: A small chip at the top shows when you last trained, which muscles and how long.
- 👆 **Buttons where you need them**: Build workout and Build next now sit in the header of their screens.

**Changes**

- Build next in History and Progress builds the plan immediately from the coach's suggestion or your most-due muscle groups, your usual workout length and all your equipment
- Loading screen while the next workout is built; Settings opens the pre-filled form
- Last-workout chip in the top bar, tap it to open that day in History
- Build workout button moved to the builder's header
- Export CSV moved to the bottom of History

**Fixes**

- A stray white dot showed at the top of the screen
- The last-workout chip sat under the camera on iPhones with a Dynamic Island

## 1.3.0 (2026-10-26): See your progress

- 🗓 **Training calendar**: See every workout on a month calendar, with dots for the muscle groups trained.
- 📈 **Progress charts**: Weekly sets by muscle group, muscle balance, your streak and a trend for each lift.
- 🏃 **Strava posts**: Get a ready-made Strava title and description in a serious, funny or neutral tone.

**Changes**

- History opens on a month calendar with monthly totals per muscle group; List view still available
- New Progress tab: 12 weeks of sets stacked by muscle group, 4-week muscle balance with the most-due group, weekly streak, lift trends
- Strava title and description per workout in Serious, Funny or Neutral tone, written automatically after each workout; copy title, description or both
- Neutral Strava post works without an AI key

**Fixes**

- The AI review of a workout could be overwritten when the Strava post was saved right after it

## 1.2.0 (2026-10-26): Meet your AI coach

- ✨ **AI-built workouts**: Pick muscles, equipment, time and intensity, and get a plan with weights from your history.
- 🧠 **Post-workout review**: After each workout, see what went well, what to focus on next and how hard.
- 🔐 **Your own OpenAI key**: Uses your OpenAI key, kept in the iPhone Keychain. Everything else works without it.

**Changes**

- AI workout builder using only exercises from your library, with sets, reps, rest, weights and form cues
- Plan preview with warm-up and cool-down; Start this workout pre-fills every set and uses each exercise's rest time
- Automatic AI review after Finish workout, saved with the workout in History
- Disclaimer updated to cover AI suggestions and asked again once
- One-line installer, like Reading Stars

## 1.1.0 (2026-10-21): Safer training, more equipment

- 🟢 **Resistance bands**: 20 band exercises join the library, from pull-aparts to banded squats.
- 🛡 **Train-safe reminders**: A short own-risk notice to accept once, and a safety tip on every exercise.
- 📸 **Missing-photo hint**: The app tells you when some exercises still need their photos downloaded.

**Changes**

- Resistance bands added to the default equipment
- Own-risk disclaimer to accept on first launch, always available from the Train screen
- Safety note under each exercise's steps
- Hint on the Train screen when exercises are missing photos

## 1.0.0 (2026-10-20): Your home gym coach

- 🏋️ **Pick by muscle**: Tap the plates for the muscles you want and get exercises you can do at home.
- 🖼 **See it done**: Start-to-end photo demos and step-by-step instructions for 446 exercises.
- ⏱ **Log every set**: Weights and reps prefilled from last time, with a rest timer after each set.

**Changes**

- Offline exercise library from free-exercise-db for bodyweight, dumbbell and barbell
- Workout logging with rest timer, history, CSV export and iCloud backup
- Home Screen widget with your last workout and weekly count
- Compact header with a credit to the 7AM Club community
