# Endurance Coach

A personal coach for running, cycling, swimming and triathlon, built on [Claude Code](https://code.claude.com/docs) and your Garmin watch. It makes your plan, sends the workouts to your watch, looks at how your training and your body are doing, and adjusts the plan every week. Your own dashboard shows it all.

**[Try the live demo](https://w8jm89sjyp-code.github.io/endurance-coach/)** in your browser, as [a triathlete](https://w8jm89sjyp-code.github.io/endurance-coach/triathlon/) or as [a runner](https://w8jm89sjyp-code.github.io/endurance-coach/running/). Nothing to install, and all the data in it is invented.

![The wall dashboard: today's workout, the week, the weather, your body and the way to the race, in front of the Alps](docs/wall.webp)

*The wall dashboard, 53 days before Ironman Thun. The race is real, the athlete and all the training data are invented.*

## The coach
- **Works towards your race.** It plans the season back from your goal, around your hours, your history and your injuries.
- **Knows what you really did.** It reads your activities, sleep, HRV and resting heart rate from Garmin.
- **Puts workouts on your watch.** With heart rate, watts or pace for every step. Bike workouts can go to Zwift too.
- **Plans every Sunday.** You fill in a short check-in. It plans the next week and says what it changed and why.
- **Reports every Monday.** What went well, what didn't, and what matters this week.
- **Careful by design.** Fixed limits on hours, load and pain guard every automatic change, and it leaves everything on Garmin alone that it didn't make itself.
- **Looks after your food.** Calories, carbs and protein for each day, and what to eat during long sessions.

## At home or in the cloud
The [setup guide](SETUP.md) puts the coach on your computer. It can also run completely in the cloud, behind a login and without any computer that has to stay on: you then talk to it in the Claude app on any device. See [docs/cloud.md](docs/cloud.md).

## Chat with your coach
Rain? Tired legs? Only 40 minutes? Ask. The coach suggests another workout, and your plan and your watch change only after you tap **Use this**.

![A chat in which the coach swaps a hard ride for an easy one](docs/chat.webp)

## The dashboard
For the wall, your desk, a tablet and your phone. New activities appear within about 5 minutes, and by default only you can open it, with a PIN.

There are four pages: **Home**, **Progress**, **Race** and **More**.

**Home shows everything at a glance.** Put it on a tablet or a monitor and leave it on. The bigger the screen, the more it shows: here with next week, the charts and every step of today's workout.

![The wall dashboard on a big monitor](docs/wall-large.webp)

The Alps behind it follow the real sun and moon.

| | |
|---|---|
| ![The wall dashboard at sunset](docs/wall-sunset.webp) | ![The wall dashboard at night](docs/wall-night.webp) |
| **20:35**, the sun goes down behind the mountains | **22:15**, dark and calm |

### Routes that fit the workout
Three loops for every run and ride outside, from 3 to 180 km: a flat one, one on roads you know, one that is new. You see the heights, the busy roads and where you need a headlamp. Pick one and send it to your watch or bike computer.

![Three loops for a 10 km run, with the parts without street lights marked on the map](docs/routes.webp)

<sub>Map: OpenFreeMap © OpenMapTiles, data © OpenStreetMap contributors</sub>

### Strength in 3D
The exercises in your plan move in 3D. Turn them around, see which muscles work, and compare the common mistakes with the right form. There are 680 exercises to look through.

| | |
|---|---|
| ![A squat in 3D, with the working muscles in colour](docs/strength.webp) | ![The exercises in your plan](docs/moves.webp) |

*Routes and 3D exercises are extras: ask your coach to set them up when the rest works.*

### Only running? That works too
Tell your coach which race you train for, from a 5 km to a marathon. Swimming and cycling disappear from the plan and the dashboard. On the race page you slide your pace and see your finish time, your splits and what to eat on the way.

| | |
|---|---|
| ![The wall dashboard of a runner](docs/wall-runner.webp) | ![The race page of a marathon runner: 3h46, with the time at 10 km, halfway, 30 km and 40 km](docs/race-runner.webp) |

### A page for every detail

| | |
|---|---|
| ![A workout, step by step](docs/workout.webp) | ![The way to race day](docs/progress.webp) |
| **Workouts** step by step, next to what you really did | **The way there**: the season and your longest sessions so far |
| ![The race simulator](docs/race.webp) | ![Fitness, fatigue and form](docs/fitness.webp) |
| **Race day**: slide your paces and see your finish time | **Fitness**: fitness, fatigue and form, and where the plan takes them |

### On your phone
Home becomes one day on one screen: your workout with its main target, your body, the weather, your food and tomorrow. Swipe for another day, or open the whole week. Your coach is in the middle of the menu.

<p>
<img src="docs/phone-today.webp" width="24%" alt="Home on a phone: today's workout, your body, the weather and what comes next">
<img src="docs/phone-week.webp" width="24%" alt="The week on a phone">
<img src="docs/phone-routes.webp" width="24%" alt="Routes on a phone">
<img src="docs/phone-strength.webp" width="24%" alt="A strength exercise on a phone">
</p>

Also inside: weather with the best hour for your run, swim sheets to print, and a leaderboard for you and your friends.

## Get started
You need a computer, a Garmin watch or bike computer, and [Claude Code](https://code.claude.com/docs/en/setup) with a Claude subscription. The rest is free.

Paste this one line in a terminal (PowerShell on Windows):

```
git clone https://github.com/w8jm89sjyp-code/endurance-coach; cd endurance-coach; claude "Follow SETUP.md and set everything up for me"
```

Claude installs everything and tells you what it needs from you, such as signing in to Garmin. You type passwords in a separate window, never in the chat. After that your coach starts, asks about your goals and makes your plan. The online dashboard, the Sunday planning and the chat are choices you make along the way.

No `git` yet? Windows: `winget install Git.Git`. macOS: `xcode-select --install`.

**Just looking?** Open the [live demo](https://w8jm89sjyp-code.github.io/endurance-coach/). On your own computer, with Python and Node.js: `python demo/run.py`, or `python demo/run.py --runner`.

## Good to know
- **Your data stays yours.** Your plan and notes are on your computer. With the online dashboard, a copy goes to your own free Cloudflare account. Claude reads your training data when it coaches you.
- **Garmin has no official connection for private persons.** This uses an open-source tool that signs in like the Garmin app. It can stop working when Garmin changes something.
- **Made and tested on Windows.** The coach is written for macOS and Linux too, but the automatic planning and the chat have not been tested there.
- **A coach, not a doctor.** With pain, illness or doubt, see a professional.

## More
- [SETUP.md](SETUP.md): the full setup, written for Claude Code
- [Creatine reminder](creatine-reminder/README.md): a small iPhone widget that reminds you until you took it
- [NOTICE.md](NOTICE.md): the work of others in here, with thanks. The coaching skill started from the one by freezin-tm
