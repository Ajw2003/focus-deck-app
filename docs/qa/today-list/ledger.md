# Design review loop: deviations and parked decisions

Every change from the approved build plan, and every question parked instead of asked. Each row says what the plan said, what was done, why, and how to undo it. aj reviews this on the QA page.

## Choices

| # | Step | Choice made | Assumption | Why | How to undo |
|---|---|---|---|---|---|
| K1 | plan | The app opens on Today at every launch, ignoring the remembered tab | Choice 1A 'the app opens on it' means every launch, not only the first ever | Your day should be the first thing you see each time; inside a visit the tabs work as now | Restore loadScreen in app/js/app.js to read the remembered tab |
| K2 | plan | The Today list syncs between devices like the Sort inbox | Eden uses more than one device and expects the same list on each | The proposal said 'on this device', but every other list in the app syncs, and a list that differs per device would be a surprise | Leave today out of RECORD_KINDS in app/js/merge.js |

## Deviations

| # | Step | The plan said | What was done | Why | How to undo |
|---|---|---|---|---|---|

## Parked decisions

| # | Step | Question | Default taken for now | What it affects | How to answer |
|---|---|---|---|---|---|
