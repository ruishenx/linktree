---
title: "00 How people exchange information with the world"
nav: "00 People and the world"
order: 0
---

**How hot is this tea?** A model with a photo might point to steam. To know the temperature right now, you need a thermometer, a reading and a timestamp. A more detailed question cannot supply a missing measurement.

## Picking up tea takes four kinds of ability

|Information flow|What a person does|What a machine needs|
|---|---|---|
|Sense the surroundings|See the handle, hear water, feel heat, smell tea, taste bitterness|Channels for images, sound waves, contact or temperature, gases and liquids|
|Estimate internal state|Know where your arm is with eyes closed, adjust your posture as you lean, feel thirsty|Joint encoders, an inertial measurement unit, partial proxies for physiological signals|
|Coordinate through symbols|Understand the reference and negation in “Don't take the cup on the left,” whether spoken, signed or written|Speech, gesture or text interfaces plus contextual reasoning|
|Act on the world|Reach, grasp, set down, adjust grip when the cup slips|An action policy, actuators and fresh observations|

This learning map follows **information flow**. Language can travel through hearing, sight or touch, as in speech, print and Braille. Memory, prediction and choice operate throughout. Pain and temperature have distinct mechanisms. We group skin signals here for convenience. See [OpenStax on sensation and perception](https://openstax.org/books/psychology-2e/pages/5-summary) and [NIH on interoception](https://www.nccih.nih.gov/about/nccih-strategic-plan-2021-2025/top-scientific-priorities/interoception-research) for physiological classifications.

## Trace the evidence before judging the model

1. **Where did the signal originate?** “I smell burning” might come from a customer complaint. The model read text. Independent assessment at the scene requires a suitable sensor.
2. **Who turns the signal into a conclusion?** A microphone samples, a speech model transcribes, a language model summarizes. An end-to-end system can combine recognition and answering in one network.
3. **Is there fresh feedback?** A robot receiving “grip the cup” confirms receipt alone. Check the next image or change in force to tell whether the cup left the table.

Reverse the example. Send only “white mist at the rim” and ask the model to distinguish freshly boiled water, room-temperature water beside a humidifier and an old photo. All three can yield the same text. **If an input cannot distinguish possibilities, it cannot uniquely determine the answer.** A model can guess from prior experience. When it matters, ask a follow-up or measure again.

## Where the chart gets 95%

**How readily can a real signal become reusable, verifiable training data?** Digital text is the 100% reference. Digitization maturity covers capture and interoperability. Data richness covers usable scale and scene coverage. Give each factor 0 to 5 points, add the four scores and divide by 20 to obtain a percentage.

Vision earns 5, 5, 5 and 4, giving $(5+5+5+4)/20 \times 100\% = 95\%$. Cameras and image formats are common. A caption can still omit location, occlusion and the result of an action. Select any category above to inspect the evidence and try other scores.

[[run:senseindex]]

:::note dropdown How to assign points and interpret small differences

The handbook uses these scoring anchors. Zero means we found no verifiable example. Published studies and datasets inform the estimates. The editorial team assigns the scores.

|Score|Capture|Interoperability|Usable scale|Coverage|
|---|---|---|---|---|
|1|Custom lab setup|Specific to one instrument|One small experiment|Few controlled samples|
|2|Dedicated device|Related devices need recalibration|Several focused collections|Few contact types or states|
|3|Common wearable or industry device|Shared fields require device mapping|Large domain dataset|Many scenes within a domain|
|4|Widely available with extra setup|Standard units require alignment|Large multi-source collections|Broad, with gaps in fine labels|
|5|Routine capture on everyday devices|Common formats decode directly|Web-scale corpora|Cross-domain with routinely verifiable context|

As of December 23, 2026, we count recordings and measured signals. Hearing covers audio recordings, interoception covers physiological readings, and movement covers actions linked to before-and-after observations. Odor descriptions and recipes cannot substitute for sensor readings. Usable scale accounts for access and redundancy. Consecutive frames, hours and tokens have incompatible units.

Moving a single rating by one step changes the index by five percentage points. Raising the weight of coverage from 1 to 3 gives vision $(5+5+5+3\times4)/(5\times6)=90\%$. This sensitivity reflects the scoring assumptions. The index cannot establish accuracy, subjective experience or a fraction of human ability.

To test a product, fix equipment, model version, input quality, time limit and human baseline first. Give people and systems the same unseen samples. Separately record correct answers, refusals, timeouts and serious errors, then compare for your use case. List tasks with missing sensors as unobservable. Scores cannot establish subjective experience.
:::

## Start with signals that are easy to record

Most symbols can be stored, copied and ordered. Old sequences readily supply “what comes next?” questions. Start by [preparing text](data.md). After training a completion model, revisit [vision, hearing and specialized tools](multi.md) to see what new evidence actually reaches it.
