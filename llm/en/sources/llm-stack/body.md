---
title: "Who decides what happens after touching the cup?"
nav: "Touch and movement"
order: 93
---

**Advance five steps, push left, then advance five more.** Repeat in single-command mode. That mode reaches the target faster initially but stops at 58 mm after the disturbance. Understanding “move right” and detecting that someone pushed you away are separate abilities.

## Separate bodily signals

|What people need to know|Closest machine channel|Prevent confusion|
|---|---|---|
|Touch. Is the cup slipping?|Force sensors, fingertip deformation and tactile image sequences|Arm position alone cannot detect slipping between fingers|
|Proprioception. How bent is the arm?|Joint angles, velocities and link geometry|Recheck after changes to zero points, direction, units or structure|
|Balance. Which way am I leaning?|Gyroscope, accelerometer and state estimation|Motion acceleration interferes with gravity-based tilt estimates|
|Interoception. What is changing inside?|Limited proxies like heart rate and breathing|Readings cannot uniquely reconstruct hunger or tension|
|Movement. How do I change the situation?|Policy sets a goal, controller tracks it, actuators apply force|Log command dispatch separately from goal achievement|

These are functional analogies. See [OpenStax](https://openstax.org/books/psychology-2e/pages/5-5-the-other-senses) on human proprioception and the vestibular system. [NIH's definition of interoception](https://www.nccih.nih.gov/about/nccih-strategic-plan-2021-2025/top-scientific-priorities/interoception-research) also includes integrating and regulating internal signals. Connecting analytics to a watch cannot establish that the program has visceral sensations.

## Build a controller without language

In a one-dimensional simulation, target $r=70$ and initial position $x_0=20$. Each step reads position and moves half the remaining distance. Let $e_t=r-x_t$ and gain $K=0.5$.

$$
u_t=K e_t,\qquad x_{t+1}=x_t+u_t,\qquad e_{t+1}=(1-K)e_t.
$$

Move from 20 to 45, then 57.5, then 63.75. Push back by 12 and the next step recalculates from 51.75. Three equations govern the entire decision.

[[run:feedback]]

:::note dropdown When does error shrink or grow?

Without new disturbances $e_t=(1-K)^t e_0$. Only in this ideal model does $0<K<2$ imply error magnitude tends to zero. $K=1$ arrives in one step, $1<K<2$ overshoots alternately, and $K=2$ oscillates at constant amplitude. Set `closed` to `false` and inspect the disturbance after step three.

Real mechanisms have mass, friction, speed limits, delays and sensor noise. Directly adding displacement omits all dynamics. This range describes only the exercise's difference equation. Do not use it as a physical device setting.

Start reading ROS 2 code with [JointState](https://github.com/ros2/common_interfaces/blob/rolling/sensor_msgs/msg/JointState.msg) and [Imu](https://github.com/ros2/common_interfaces/blob/rolling/sensor_msgs/msg/Imu.msg). Match timestamps, angles and units. Then see how [robot_state_publisher](https://github.com/ros/robot_state_publisher) combines joint state with geometry to derive coordinate transforms between components.
:::

## Where the language model fits

“Move the left cup onto the tray” includes object, goal and constraints. A language model can split subtasks. Vision locates the handle, an action policy selects a trajectory and a low-level controller corrects error continuously. After contact, check tactile signals for slipping. Take a fresh picture to verify final positions.

Another route trains jointly on text, images and action demonstrations so the model directly produces an action sequence. A **vision-language-action model** (VLA) still requires physical actuators, sensors and independent stopping conditions.

:::tip dropdown Four implementations distinguish representations, policies and execution

- [Meta's Sparsh overview](https://ai.meta.com/blog/fair-robotics-open-source) and [open code](https://github.com/facebookresearch/sparsh) turn tactile images into features for estimating force and slip. Shuffle input frames to test tasks that depend on timing.
- [ETH's quadruped project](https://leggedrobotics.github.io/rl-blindloco/) learns locomotion from proprioceptive feedback. Walking on some unfamiliar terrain says little about interpreting a verbal description of it.
- [Google DeepMind's Gemini Robotics](https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/) and the [OpenVLA paper](https://arxiv.org/abs/2406.09246) show how actions can become training targets. Find `predict_action`, action normalization and hardware data conventions in the [OpenVLA implementation](https://github.com/openvla/openvla).
- [High- and low-level robot interfaces](https://www.unitree.com/opensource/) distinguish velocity targets from individual joint control. When a model outputs “forward,” trace which layer translates that into actuator commands.
:::

**Acceptance exercise.** Design three failure records. Correct gripper position with a dropped cup indicates a need for contact feedback. The right cup on the wrong tray suggests checking goal localization and task wording. A disconnected actuator reporting success calls for receipt verification. Continue through [tool calling](tools.md) and [agents](agent.md).
