---
title: "Limits of intelligent systems"
nav: "I Limits of intelligent systems"
description: "Describe problems through matter, energy and information. Assess solvers through algorithms, compute and data."
workflowId: "part1"
order: 10
foundations: "intro"
children: "list"
---

**Scope**　This section covers intelligent systems running on general-purpose digital computers. If every step is effective and the system has no external source of noncomputable answers, changing the model, adding computable tools or extending collaboration cannot produce an algorithm that decides halting for arbitrary programs. The same conclusion covers future architectures under those assumptions.

## Four limits

- [**A　Computability**　Can it be computed?](ch01.md#limit-a) Can one algorithm terminate with a correct answer for every valid input?
- [**B　Complexity**　Can we afford it?](ch01.md#limit-b) Even given an algorithm, do time, memory, energy and communication budgets suffice?
- [**C　Identifiability**　Can we know it?](ch02.md#limit-c) Does the available evidence uniquely determine the target under the assumptions?
- [**D　Normative underdetermination**　What should we pursue?](ch02.md#limit-d) Even if all consequences are known, who sets the priorities and has authority to act?

These questions can arise together. They concern the existence of algorithms, the cost of computation, the sufficiency of evidence and the basis for choice. A claim needs explicit assumptions and a conclusion before we can say what would prove or refute it.

## Computers, Turing machines and agents

A **general-purpose digital computer** is a physical device that can run different programs. Its memory, time and energy are finite. A **Turing machine** models effective computation with finite rules and storage that can grow as needed. A fixed device and an unrestricted family of programs raise different questions. [Turing §6][turing] · [Finite states and halting](ch01.md#p02)

Here **large language model (LLM)** refers to an autoregressive model that predicts a distribution for the next token given its context. An **agent** organizes a model, memory, planning, tools and feedback into a decision process. Evaluate the entire system and count observations from tools as inputs. [Transformer][transformer] · [Autoregressive models][gpt] · [ReAct][react]

**Why can a theorem cover different architectures?** A universal machine can simulate the steps of a system with finitely described programs and parameters, effective operations and no access to a noncomputable answer source. For ongoing interaction, specify what information the environment supplies. Simulating an interaction given its inputs differs from predicting all future inputs.

The Church–Turing thesis relates the intuitive idea of an effective procedure to formal computation. Undecidability of halting is a theorem within a model. Neither proves that every physical process or biological intelligence must be equivalent to a Turing machine. [Discussion of the thesis][ct] · [Halting](ch01.md#p03)

## Describe the problem and the solver

### Problem · matter, energy and information

- **Matter**　Which entities, media and devices are involved? Which states can physically change?
- **Energy**　What powers computation, communication and action? What limits power and duration?
- **Information**　Which possible states must be distinguished? Which relations are known and which require observation?

For abstract problems, matter and energy constrain the physical work of representing, solving and checking. Truth depends on the definitions and logical conditions. [Physical limits of computation][lloyd] · [Information theory][shannon]

### Solver · algorithms, compute and data

- **Algorithms** describe how a system works. Architecture, learning, search, planning and verification govern the transformation of inputs. [Research on algorithmic progress][alg]
- **Compute** describes how much work is possible. We use it broadly for the resource budget, recording operations, time, memory, bandwidth and energy separately. [Training budgets][chinchilla]
- **Data** describe the evidence available through training, context, tools and feedback. Relevance, reliability and coverage matter alongside volume. [Identifiability](ch02.md#p25)

**In what sense are three dimensions enough?** Fix the task, environmental interface, authority and acceptance criteria. We require a description to state the method, resource budget and evidence base separately. Removing any one leaves one required question unanswered. Minimality here is relative to these reporting requirements.

Weights can be treated as program constants or as a carrier of learned information, so comparisons need a consistent convention. Mathematical minimality or uniqueness would require formal definitions and a criterion for completeness.

|Change one dimension|What may improve|What this alone cannot guarantee|
|---|---|---|
|Algorithms|Expressivity, search, quality of approximations|[Halting decisions for every program](ch01.md#p03)|
|Compute|Work completed by a deadline|[Recovery of missing evidence by reprocessing](ch02.md#p21)|
|Data|Distinguishable states and identifiable effects|[A unique governing value standard](ch02.md#p40)|

The two sets have no fixed one-to-one pairing. Matter and energy enable compute. Measurement records information as data. Algorithms determine what to acquire and how to spend resources. The task separately specifies goals, values, authority and responsibility.

## How to assess a capability claim

A single counterexample satisfying the premises refutes a universal claim. Excluding every possible algorithm requires an impossibility proof. Performance on a specific task calls for reproducible measurements, and extrapolation requires additional evidence.

|Claim|Assessment|
|---|---|
|Turing completeness solves everything|**Refuted.** [Universal simulation](ch01.md#p01) does not ensure termination.|
|Enough compute will decide all halting cases|**Refuted.** The [halting theorem](ch01.md#p03) permits any finite number of steps per input. Reading a result after infinitely many steps changes the model.|
|Enough data from the same source reveal causation|**Counterexamples exist.** [Identical observations](ch02.md#p26) can mask different intervention effects.|
|NP-complete problems provably require exponential time|**Unproved.** [P versus NP][pnp] remains open. Even a separation alone would not establish an exponential lower bound.|
|Computers cannot reason about causes|**Refuted.** [Causal identification methods][pearl] can run algorithmically under explicit assumptions.|
|Highly capable AI must be opaque|**Underspecified.** Reading weights, tracing execution, [verifying properties][relax] and explaining mechanisms are distinct requirements.|
|Scaling laws are universal laws of nature|**Empirical.** [Scaling studies][scale] depend on architectures, measured ranges and metrics.|
|Vanishing marginal gain implies a finite ceiling|**Invalid inference.** A rate can approach zero while cumulative growth remains unbounded. A total bound needs a separate argument.|
|Thermodynamics forbids creating intelligence greater than one’s own|**Does not follow.** [Heat bounds on erasure](ch01.md#p36) impose no intelligence ranking between creator and creation.|
|Biological neural systems exceed Turing computation|**Unestablished.** Testing this requires a computational model and evidence. Biology alone cannot settle the [scope of effective procedures][ct].|
|These results rule out artificial general intelligence (AGI)|**Does not follow.** Define the required abilities first. A proof applies only if a requirement entails an excluded guarantee.|

## From principles to tasks

Measurements produce data. Algorithms consume resources to generate results. Verification addresses stated specifications. Goals and authority guide choices. Actions change the world and the next data stream. [Feedback from predictions][perform]

Recheck the guarantee whenever scope, evidence or goals change. [II · Assess a task](../part2/index.md)

[alg]: https://arxiv.org/abs/2403.05812
[chinchilla]: https://arxiv.org/abs/2203.15556
[ct]: https://plato.stanford.edu/entries/church-turing/
[gpt]: https://arxiv.org/abs/2005.14165
[lloyd]: https://arxiv.org/abs/quant-ph/9908043
[pearl]: https://bayes.cs.ucla.edu/R218-B.pdf
[perform]: https://proceedings.mlr.press/v119/perdomo20a.html
[pnp]: https://www.claymath.org/millennium/p-vs-np/
[react]: https://arxiv.org/abs/2210.03629
[relax]: https://arxiv.org/abs/1702.01135
[scale]: https://arxiv.org/abs/2001.08361
[shannon]: https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf#page=1
[transformer]: https://arxiv.org/abs/1706.03762
[turing]: https://theory.stanford.edu/~trevisan/cs172-07/turing36.pdf#page=5
