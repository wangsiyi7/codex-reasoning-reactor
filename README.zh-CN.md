# Codex Reasoning Reactor

<div align="center">

**让推理预算可见。**

![Codex Reasoning Reactor Ultra 控制器](media/native-ultra.png)

[English](README.md) · [项目宣言](docs/manifesto.md) · [架构](docs/architecture.md) · [Releases](https://github.com/wangsiyi7/codex-reasoning-reactor/releases)

</div>

Codex Reasoning Reactor 把难以感知的模型和推理档位，转化为紧凑、可观察的控制面。在三个项目自定义配置和六种工作档位之间切换时，它会在任务开始前给出本地计算的耗时区间、相对额度压力、速度、任务适配度和估算置信度。

同一套预算语义驱动两个界面：

- 基于 MCP 的可安装 Codex 插件与交互控件；
- 可选、实验性的 Windows Codex 原生界面适配器。

> 这是独立社区项目。所有估算均为本地启发式结果，不代表 OpenAI 的账单、额度、延迟、可靠性或模型性能承诺。Luna、Terra、Sol 是本项目的配置名称，不是官方产品名称或 SKU。

## 为什么需要 Reactor

一个档位词背后往往同时影响等待时间、相对资源消耗、任务适配度，以及工作应该集中深入还是并行拆分。Reactor 希望把这份隐藏的预算呈现在选择发生的地方。它不追求伪精确，也不把视觉效果当作目的；它让用户在开始任务前就能看见选择的方向、代价和不确定性。

宇宙视觉在这里是一种状态编码：

- 天体质量表达任务深度；
- 冷色到橙金的升温表达预算强度；
- 能量尾迹表达逐步增加的投入；
- Ultra 的奇点终态表达执行方式从单任务深入转向并行协作。

动效始终限制在选择器内部，保持明亮、紧凑和可读。

## 三个配置 × 六个档位

| 配置 | 适用方向 |
|---|---|
| Luna | 清晰、重复、高频任务 |
| Terra | 日常工程和均衡工具调用 |
| Sol | 复杂、开放、高价值、需要判断力的任务 |

| 档位 | 含义 |
|---|---|
| Light | 快速处理范围明确的轻任务 |
| Medium | 速度、深度和预算的日常平衡 |
| High | 多步骤工程任务的稳定默认档 |
| XHigh | 困难任务的更深规划与检查 |
| Max | 为单个任务提供更多推理深度 |
| Ultra | 为可拆分任务启用并行子代理工作 |

Max 和 Ultra 不是同一根标尺上相邻的两个数值。Max 增加单任务深度；Ultra 改变执行拓扑，引入并行、协调开销和不同的时间—额度权衡。

## 完整交付内容

- 三个配置，每个配置六档，共 18 种组合。
- 耗时区间、相对额度、速度、适配度和置信度的本地估算。
- MCP 估算工具、配置列表、交互控件与主动校准工具。
- 明亮玻璃材质、真实生成的天体与能量纹理，不出现黑屏式全页科幻效果。
- 键盘方向键、可见焦点、单选语义、44 px 点击区和减少动态效果模式。
- 复用 Codex 原有回调的可逆 Windows 原生适配器。
- 八张完整分辨率原创生成素材、轻量运行时副本、四张脱敏演示图、SHA-256、尺寸与来源记录。
- 不依赖托管后端，也不读取账号账单 API。

## 安装插件

需要 Git、Node.js 22+、支持插件的 Codex 版本，以及可用的 `codex` 命令。

```powershell
git clone https://github.com/wangsiyi7/codex-reasoning-reactor.git
cd codex-reasoning-reactor
codex plugin marketplace add .
codex plugin add reasoning-budget@codex-reasoning-reactor
```

也可以运行：

```powershell
.\scripts\Install-Reactor.ps1
```

安装后请新建一个 Codex 任务，让 Skill 和 MCP 工具被重新加载。可以直接说：

```text
显示这个任务的推理预算，并比较 Max 和 Ultra。
```

无需安装即可启动独立预览：

```powershell
npm run preview
# http://127.0.0.1:43191
```

## 可选 Windows 原生适配器

插件是主产品；原生适配器只是希望在已安装 Codex 选择器中显示同一控件的实验性桥梁。

```powershell
cd native-adapter\windows
.\Start-Codex-Energy.ps1 -ForceRestart
```

它会让已安装的 Codex 通过本机回环调试端口启动，注入只存在于渲染层的增强，并调用 Codex 自己已有的模型与档位回调。它不会修改 `app.asar`、不会替换签名文件，也不会制造另一个 Dev 版本。停止 watcher 或正常重启 Codex 即可清除界面。

在当前已验证的宿主版本中，Ultra 还会选择 Codex 现有的 priority 服务档位。这是真实的宿主设置，不只是动画；使用前请确认原生触发器和账户影响。

启用前请阅读[原生适配器的安全与回滚说明](docs/native-adapter.md)。

## 一套引擎，两个渲染面

```mermaid
flowchart LR
    E["本地预算引擎"] --> M["stdio MCP 服务"]
    M --> W["对话内交互控件"]
    E --> A["可选 Windows 适配器"]
    A --> C["Codex 现有选择回调"]
    H["主动记录的本地校准"] --> E
```

插件控件和原生适配器导入同一份模型、档位与估算定义，不会因为第二个渲染器产生第二套含义。

## 效果展示

| 插件 · Medium | 插件 · Ultra |
|---|---|
| ![插件 Medium](media/plugin-medium.png) | ![插件 Ultra](media/plugin-ultra.png) |

| 原生控件 · Medium | 原生控件 · Ultra |
|---|---|
| ![原生 Medium](media/native-medium.png) | ![原生 Ultra](media/native-ultra.png) |

<details>
<summary>390 × 844 移动视口验收</summary>

![移动视口插件控件](media/plugin-mobile.png)

</details>

## 视觉灵感与署名

本项目的视觉方向受到 [@xiaohu 在 X 发布的公开概念](https://x.com/xiaohu/status/2076171955401793832)启发。我们研究了其中的轨道运动、能量尾迹、材质密度以及冷色向暖色过渡的视觉语言，并围绕推理预算重新独立设计和实现了紧凑控制器。

仓库不会镜像、下载或重新分发原推文的视频和截图；原内容始终保留在来源链接，也不属于本项目的任何开源授权范围。详见[视觉灵感与版权边界](docs/inspiration.md)。

## 估算边界

估算器会组合任务规模、文本复杂度信号、文件数量、上下文规模、配置系数、档位系数、可并行性以及可选的本地历史校准。输出是区间和相对于项目基线的倍率，不是价格、账单或账户额度预测。

完整公式与限制见[预算模型](docs/budget-model.md)。

## 开发与验证

```powershell
npm test
npm run check
npm run assets:manifest
```

自动化检查覆盖预算引擎、MCP 协议与资源、18 种组合、PNG 素材、注入表达式、仓库结构、公开文本隐私检查和素材哈希。原生适配器的 18 组合实机检查需要已安装的 Codex，因此保留为手动验收门槛。

## 更多文档

- [项目宣言](docs/manifesto.md)
- [架构](docs/architecture.md)
- [预算模型](docs/budget-model.md)
- [原生适配器](docs/native-adapter.md)
- [素材与来源记录](docs/assets.md)
- [无障碍](docs/accessibility.md)
- [故障排查](docs/troubleshooting.md)
- [路线图](ROADMAP.md)
- [参与贡献](CONTRIBUTING.md)

## 授权

代码采用 MIT License。项目原创插画在贡献者拥有可授权权利的范围内以 CC BY 4.0 提供。演示截图中出现的第三方软件界面与商标不属于素材授权。详见 [ASSET_LICENSE.md](ASSET_LICENSE.md) 与 [NOTICE.md](NOTICE.md)。
