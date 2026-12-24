---
title: "How recordings preserve rhythm and tone"
nav: "Hearing and sampling"
order: 92
---

**A transcript of “sure” preserves only the word.** To tell whether pitch rose or fell, whether a long pause preceded it or music played nearby, obtain audio carrying those signals. Even a recording cannot establish true intent from intonation alone.

## Why sample first?

A microphone converts air vibrations to an electrical signal. A sampler records a number at fixed intervals. The diagram uses 16 points for easy verification. With $k$ cycles per window the sample at index $n$ is

$$
x_n=\cos(2\pi kn/16),\quad n=0,\ldots,15.
$$

Select 3, then 13. The second continuous curve changes faster but sampled dots coincide. For integer $n$, $\cos(2\pi n-2\pi\cdot3n/16)=\cos(2\pi\cdot3n/16)$. This is [aliasing](https://www.dspguide.com/ch3/2.htm). Limit high frequencies before sampling. Later networks cannot uniquely reconstruct lost information.

## Find cycles in a row of points

Match a cosine and sine at frequency bin $j$ against the input. Compute two dot products and combine them into a magnitude. Stronger matches reveal more prominent cycles in the samples. This is one way to read the [discrete Fourier transform](https://www.dspguide.com/ch8/2.htm).

[[run:soundbins]]

For $k=3$, normalized magnitude at bin 3 is 0.5. The other half appears at symmetric bin 13. The plot shows the first half of a two-sided spectrum without summing sides. At $k=3.5$, integer bins cannot capture all energy in one pair. Energy spreads into neighboring bins.

:::note dropdown From this experiment to Whisper input tensors

Compare the [Whisper paper](https://arxiv.org/abs/2212.04356) and [OpenAI's audio.py](https://github.com/openai/whisper/blob/main/whisper/audio.py). The open implementation samples at 16,000 Hz with 400-sample windows and 160-sample hops. Windows last about 25 milliseconds and start 10 milliseconds apart. Audio padded to 30 seconds has 480,000 samples. Center padding and last-frame trimming yield 3,000 frames.

1. Apply a Hann window per frame and compute the short-time Fourier transform. The nonredundant part for real signals has 201 frequency bins.
2. Square complex magnitudes for power. Apply a Mel filter bank to obtain 80 or 128 feature rows depending on model, preserving the time axis.
3. Floor tiny values, take logarithms and compress dynamic range. Initial convolutions further reduce temporal resolution. A decoder produces text from encoded audio.

The direct transform costs $O(N^2)$ operations. A fast Fourier transform reduces this to $O(N\log N)$. This page shows one frame without windowing, Mel filtering or training. Other models may use different acoustic representations.
:::

## Testable audio pipelines

|Need|Connection|Acceptance check|
|---|---|---|
|Meeting index|[Separate transcription service](https://developers.openai.com/api/docs/guides/speech-to-text) → text model organizes|Spot-check names, negations and amounts against original audio clips|
|Who was speaking when the doorbell rang?|Give original sound to an [audio understanding model](https://ai.google.dev/gemini-api/docs/audio) supporting environmental sounds|Listen near the returned timestamp and include a negative example with no bell|
|Real-time voice collaboration|[End-to-end audio model](https://openai.com/index/hello-gpt-4o/) or chained transcription, generation and synthesis|Alongside text accuracy, measure stopping delay after interruption and missed constraints|

Attach the same transcript to two recordings with different background sounds. A program sending only that transcript cannot reliably distinguish which recording contains the bell. Return to [multimodality](multi.md) and disconnect transcription to see what evidence remains.
