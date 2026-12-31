---
title: "这份任务，哪条路线值得先试？"
workflowId: part4
nav: "Ⅳ　挑选模型"
lab: picker
order: 40
date: "2026-12-31"
description: "点分支切换候选。试选分用于安排测试顺序，真实可靠性用同一批任务检验。"
---

## 逐类复核后的起测组合

下表固定 R3、节省额度优先。每格为 **A 与 B 同题对照**，不是经过你业务数据验证的排名。先看左列应由谁负责，再看是否值得测试模型。若助手不会接收图片、调用所需工具或保留状态，直接剔除不满足条件的配置。

|任务与分工|国际云|大陆云 · 免费或月付|16 GB 本地|
|---|---|---|---|
|T0 A0 订单算术交程序，助手拟测试|Luna Medium / Sol Medium|V4.1 Flash / K3.2 Flash 标准|Qwen 8B / R1 蒸馏 14B|
|T1 A1 逐字摘录|Luna None / Low|V4.1 Flash / K3.2 Flash 标准|Qwen 8B / OSS 20B Low|
|T2 A1 客服意图归类|Luna Medium / Sol Medium|K3.2 Flash 标准 / V4.1 Flash|R1 蒸馏 14B / OSS 20B Medium|
|T3 A2 采购条款冲突|Sol High / Astra High|V4.1 Flash / V4 Pro 专家|OSS 20B Medium / High|
|T4 A2 让日志改变排障路径|Sol XHigh / Astra XHigh|K3.1 Pro 进阶 / 极致|OSS 20B High / R1 蒸馏 14B|
|T4 A3 多轮修复与回归|Sol MAX / Astra MAX|K3.1 Pro 进阶 / 极致|OSS 20B High / R1 蒸馏 14B|
|T5 A3 人工筛选创意|Luna Medium / High|K3.2 Flash 标准 / 进阶|R1 蒸馏 14B / OSS 20B Medium|
|T5 A3 委托试验和修订|Sol MAX / Astra MAX|K3.1 Pro 进阶 / 极致|OSS 20B High / R1 蒸馏 14B|
|T6 A0 人决定取舍，只比较材料|Sol High / Astra High|Qwen4-Max / V4 Pro 专家|OSS 20B Medium / High|

表内 OSS 指 gpt-oss，Qwen 8B 指 Qwen3-8B Q4_K_M。切到 128 GB，T3 优先比较 Qwen3.8-27B Q4 与 gpt-oss-120b Medium，T4 A3 比较 gpt-oss-120b High 与 Qwen3.8-27B Q4。强度与内存都不授予执行权。两套配置的共同上限低于所需授权时，先由人执行，模型只提下一步。R0–R1 一律只做澄清或追索原件。

**三处会改变结论的证据。** [Sol](https://arcprize.org/results/openai-gpt-6-2-sol) 的 ARC-2 High、XHigh、MAX 同为 85.83%，先在 T3 测 High。[Luna](https://arcprize.org/results/openai-gpt-6-luna) MAX 的 ARC-2 为 59.31%，ARC-3 标准环境约 0.10%，静态得分不能替代交互测试。[V4.1 Flash 1214](https://arcprize.org/results/deepseek-v4-1-flash-1214) 和 [V4 Pro 0813](https://arcprize.org/results/deepseek-v4-pro-0813) 的 Max 在 ARC-2 分别为 80.83% 和 61.25%。因此大陆云先把 Flash 放进规则对照，仍要检查客户端实际档位。以上来自 [07 快照](ch07.md)，部分送测有覆盖提示。

**升级预算。** 同等交付下，B 多花 30 元，若时薪 90 元，全批至少要省 20 分钟才打平。若能多交付两件，每件新增贡献 10 元，所需节省降为 6 分 40 秒。若低档已通过但高档仍能减少昂贵的复核，就让两者继续对照。[用实际数字求分界](../part6/ch12.md)

“导出 112 种起测组合”使用当前分工、优先级、数据范围和设备，按每格的案例组重算三路默认 A/B、适配分和共同授权。单例、自填次数与手选型号不向其余格外推。未授权项只供对照。

## 先匹配必要能力，再比较合格件成本

蓝条衡量原任务独立完成，绿条只衡量限定步骤。**两条分数的交付物不同。** 每路先按候选 A 计算，点分支可换配置。未授权路线仅供比较。页面不会发送材料。

|III 带来的要求|先测什么|什么时候值得升级|
|---|---|---|
|Ⅰ 归纳迁移|未见样本、反例和弃答|已经给出区分性示例，仍靠表面规律猜测|
|Ⅱ 组合判断|两条冲突约束，同一线索换语境|原件无误，仍混淆版次与例外|
|Ⅲ 反馈探索|两种真实返回，下一步应该不同|工具、授权和回放条件齐全，仍重复失败动作|
|T5 人筛选|先低成本生成不同候选|候选高度重复或筛选时间抵消节省|
|T6 人决定|助手按不同偏好分别列后果|必要时拆出 T3 核验和 T4 取证，决定权保留给人|

同为 T5，人工筛选时先看 M2 起测组合。若还要根据试验结果改方案，优先看具备反馈能力的候选。T0 先让程序复算，T6 独立裁决适配为 0，R0、R1 先补证。每一种都能查看必须使用语言助手时如何缩小范围。

**只为已证实的短板付费。** 先把两套配置放到同一批任务上。淘汰越权、合格率不足或超时的方案，再比较包含重试、工具、人审和月摊费用的每件合格成本。[07 成绩与适配公式](ch07.md) · [09 录入同题结果](../part5/ch09.md)

## 推理档怎样选

下表按单个型号列出可尝试的职责，上表给出默认对照。以下是备选建议，不能用档位直接推断可靠性。若低档已过线且加档无法节省总成本，保留低档。外部工具、文件权限和发布权始终另批。

|任务单|GPT-6 Luna|GPT-6.2 Sol|GPT-6.3 Astra|加档前先检查|
|---|---|---|---|---|
|T1 R3 A1|None 或 Low 摘原句|Low 抽字段|Low 复测难句|漏否定、数字改变|
|T2 R2 A1|Medium 分类，High 查边界|Medium 归类|Medium 处理反例|是否缺少区分样例|
|T3 R3 A2|XHigh 找条文，MAX 列冲突|High 列交叉条件|High 找例外|是否引用错误版本|
|T4 R2 A2|只提取日志与报错|XHigh 做下一步计划|XHigh 解释失败日志|人能否复现、拿到反馈|
|T4 R3 A3 或 T5 需连续验证|只整理证据，交人复验|MAX 限步探索|MAX 尝试推翻方案|隐藏回归、独立实验和停止预算|

[GPT-6 Luna 的公开档位](https://developers.openai.com/api/docs/models/gpt-6-luna)里，None 表示关闭推理，Medium 是默认值。先用短样本检查漏项，再决定是否加档。这里列出送测配置，具体可选项以使用入口为准。

**怎样看上方两张卡。** “节省额度”优先试较轻的配置，“减少返工”把后一档放进对照。它们是试验顺序，具体消耗以账户记录为准。可手动选同一型号的相邻档。T 越高、R 越薄、允许试错越多，越需要先确认模型能验证自己的每一步。工具按任务、资料和两套候选中最窄的范围安排同题试验。

## 大陆云从哪个入口开始

|直接入口|第一轮|什么情况换档|
|---|---|---|
|[Kimi 官网](https://www.kimi.com/help/others/model-mode-selection)|Instant 标准或进阶做短问答。K3.2 Flash 标准做批量提取|Flash 进阶查反例，极致复核难项。K3.1 Pro 标准起草、进阶排障、极致做限步研究|
|[DeepSeek 官网](https://www.deepseek.com/) / WorkBuddy|内置 V4.1 Flash 处理 T1–T2，记录客户端实际强度|T3 用 [V4 Pro 专家模式](https://api-docs.deepseek.com/zh-cn/news/news260813/) 对照。不要把送测 Max 当成网页按钮|
|[WorkBuddy 内置模型](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Model)|指定 Qwen4-Max 核对长文引用，也可同题试 Kimi K3、K3.1 Pro、K3.2 Flash|若能调强度，固定模型后一次只改一档。快速、均衡、极致是平台模式，自动切换后另记版本|

只使用免费入口或个人月付内置权益。试用额度和可选型号随账号变化。若型号不可见，从可用项中替换。[Kimi 连续包月](https://www.kimi.com/help/membership/membership-pricing) Go、Plus、Pro、Max、Ultra 分别为 49、99、199、699、1,399 元。[WorkBuddy](https://www.workbuddy.cn/docs/workbuddy/Pricing) 体验版免费，标准、高级、旗舰月付 99、199、999 元，连续包月另有折扣。先算实际月处理量，再看是否值得升级。套餐名、推理强度和模型名分开登记。

## 数据留在本地

- **16 GB 单卡**先试 Qwen3-8B Q4_K_M 抽取。再用 [DeepSeek-R1-Distill-Qwen-14B](https://huggingface.co/deepseek-ai/DeepSeek-R1-Distill-Qwen-14B) 的可信量化文件做分类对照。若运行时支持 MXFP4，试 [gpt-oss-20b](https://openai.com/index/introducing-gpt-oss/) Low、Medium、High 分析同一条规则，逐档记延迟和复核分钟。
- **128 GB 统一内存**再加入 Qwen3.8-27B 量化版和 gpt-oss-120b。后者先用 Low 查证据、Medium 查规则、High 复核冲突。验证模型文件、模板、缓存和峰值占用。T4–T5 先由人操作，模型交建议。

[逐档查 ARC 与缺测项](ch07.md) · [估算本地显存](ch08.md) · [回到三维任务单](../part3/index.md)
