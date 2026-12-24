---
title: 手碰到杯子后，下一步由谁决定
nav: 触觉、本体觉与运动
order: 93
---

**先点「连走五步」，向左推一下，再走五步。** 切换到「只发一次指令」，重复一遍。后者第一次到达目标更快，受扰以后却停在 58 mm。看懂“向右移动”与知道自己刚才被推开了，是两件事。

## 把身体拆成几条信号

|人要知道什么|机器里最接近的通道|怎样防止认错|
|---|---|---|
|触觉，杯子是否滑动|力传感器、指端形变与连续触觉图像|仅靠机械臂位置无法判断杯子是否在指间下滑|
|本体觉，手臂弯了多少|关节角度、速度、连杆几何模型|零点、方向、单位或机械结构改变都要重新核对|
|平衡觉，身体往哪边倾|陀螺仪、加速度计与状态估计|运动加速度会干扰用重力推断倾角|
|内感受，身体内部有什么变化|心率、呼吸等有限的代理指标|传感器读数无法唯一还原饥饿、紧张等体验|
|运动，要怎样改变现状|策略给目标，控制器跟踪，执行器施力|命令已发送与目标已实现分开记录|

这是一组功能类比。人体的本体觉和前庭系统见 [OpenStax](https://openstax.org/books/psychology-2e/pages/5-5-the-other-senses)。[NIH 对内感受的定义](https://www.nccih.nih.gov/about/nccih-strategic-plan-2021-2025/top-scientific-priorities/interoception-research)还包括对内部信号的整合和调节。给手表接上一套分析程序，并不能据此推断程序自己有内脏感觉。

## 先实现一个完全不需要语言的控制器

在一维仿真里，目标 $r=70$，当前位置 $x_0=20$。每一步读取位置，取剩余距离的一半作为位移。记 $e_t=r-x_t$，增益 $K=0.5$。

$$
u_t=K e_t,\qquad x_{t+1}=x_t+u_t,\qquad e_{t+1}=(1-K)e_t.
$$

第一次从 20 走到 45，第二次到 57.5，第三次到 63.75。此时被推回 12，下一步会根据 51.75 重新计算。这里的决策完全由三条算式构成。

[[run:feedback]]

:::note dropdown 误差为什么会缩小，什么时候反而越走越远

没有新扰动时，$e_t=(1-K)^t e_0$。仅在这个理想模型中，若 $0<K<2$，误差幅度趋向零。$K=1$ 一步到位，$1<K<2$ 会来回越过目标，$K=2$ 等幅振荡。把 `closed` 改成 `false`，再观察第三步后的干扰。

真实机构有质量、摩擦、限速、延迟和传感噪声。此处直接把位移加到位置，省掉了全部动力学。这个范围只描述练习里的差分方程，不能作为实体设备的控制参数。

读开源代码时，可先看 ROS 2 的 [JointState](https://github.com/ros2/common_interfaces/blob/rolling/sensor_msgs/msg/JointState.msg) 与 [Imu](https://github.com/ros2/common_interfaces/blob/rolling/sensor_msgs/msg/Imu.msg)，对齐时间、角度和单位，再看 [robot_state_publisher](https://github.com/ros/robot_state_publisher) 怎样把关节状态与几何模型变成各部件的坐标关系。
:::

## 语言模型放在哪里

“把左边杯子移到托盘上”包含对象、目标与约束。可以让语言模型拆成子任务，由视觉模型找杯柄，动作策略选择轨迹，底层控制器不断修正误差。接触后，再从触觉信号判断是否滑动。最后拍一张新图核对杯子和托盘的位置。

另一条路线是把文字、图像和动作示范放到共同训练中，让模型直接输出一段动作。这一类系统称为**视觉—语言—动作模型**，简称 VLA。它仍需要实际执行器、传感器和独立的停止条件。

:::tip dropdown 沿四份实现区分表示、策略和执行

- [Meta Sparsh 说明](https://ai.meta.com/blog/fair-robotics-open-source)与[开源代码](https://github.com/facebookresearch/sparsh)展示了如何把触觉图像变成可用于估计力和滑移的特征。试把输入帧打乱，检查依赖时间顺序的任务会怎样变化。
- [ETH 四足机器人项目](https://leggedrobotics.github.io/rl-blindloco/)从本体反馈中学习运动策略。它能在一些陌生地形行走，不代表它能解释地形的语言描述。
- [Google DeepMind 的 Gemini Robotics](https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/)与 [OpenVLA 论文](https://arxiv.org/abs/2406.09246)展示动作也可以是学习目标。对照 [OpenVLA 实现](https://github.com/openvla/openvla)，找 `predict_action`、动作归一化和目标硬件的数据约定。
- [机器人的高层与低层接口示例](https://www.unitree.com/opensource/)区分速度目标和单关节控制。模型输出“向前”时，要追查是哪一层将它变成了执行命令。
:::

**验收练习。** 设计三条失败记录。夹爪位置正确但杯子滑落，说明需要接触反馈。杯子拿对了却放错托盘，先查目标定位和任务描述。执行器断开却报告成功，先补上回执检查。沿[工具调用](tools.md)和[智能体](agent.md)继续跟踪同一问题。
