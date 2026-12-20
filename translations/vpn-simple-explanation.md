# 【译文】用最简单的方式讲清 VPN -- By Vineer

作者 Vineer（[@vineerpasam](https://x.com/vineerpasam)）

译文说明：原帖共 6 张图（2400×3000），用手绘的明信片、信封和隧道讲 VPN。逐页忠实翻译，示意图、箭头、框和颜色原样保留，只替换说明文字。每页标题保留原编号 1. 到 6.。图中标注只擦掉原文字的墨迹范围，再在原位置用相同颜色写中文。原卡没有页脚、水印和页码，译文也不加。VPN、HTTPS、IP、Google、Instagram、YouTube、yourbank.com，以及图中的 VPN server、wifi，保留英文。内容是中文译文卡文稿，不是原作者的中文原文。

[原文链接](https://x.com/vineerpasam/status/2133806886487216267)

原帖正文：my non-tech friend asked me to explain VPNs in the dumbest way possible. so i drew this:
译：我一个不懂技术的朋友让我用最简单的方式解释 VPN。所以我画了这个：

---

## 第 1 页

对应卡片：`cards/p01.png`

- 标题：1. Your internet is a postcard.
- Imagine you're at a cafe on their free wifi. Everything you do passes through their router first.
- Most sites use HTTPS now, so the router can't read what you send. That part is sealed.
- But the address on the outside often isn't. Whoever runs the wifi can still see you went to, say, yourbank.com.

译：
- 1. 你的网络是一张明信片。
- 想象你在一家咖啡馆，用的是店里的免费 wifi。你做的每一件事，都会先经过他们的路由器。
- 现在大多数网站都用 HTTPS，所以路由器读不到你发送的内容。那部分是密封的。
- 但外面的地址往往没有密封。运营这个 wifi 的人，仍然能看到你去了哪里，比如 yourbank.com。

图中标注：
- can see → 能看到
- you → 你
- cafe wifi → 咖啡馆 wifi
- to: yourbank.com → 寄往：yourbank.com（明信片上，yourbank.com 保留）
- where it's going: visible → 寄往哪里：看得见（红）
- what you send: sealed → 你发送的内容：已密封（蓝）

## 第 2 页

对应卡片：`cards/p02.png`

- 标题：2. A VPN is an envelope inside an envelope.
- Imagine putting your letter inside a second envelope, addressed to a friend in another city.
- The cafe only sees "going to the friend". Nothing else.
- Your friend opens the outer envelope and sends the real letter on for you. That friend is the VPN server.
- This wrapping is called tunneling.

译：
- 2. VPN 是套在信封里的信封。
- 想象你把信放进第二个信封，上面写着寄给另一个城市的朋友。
- 咖啡馆只能看到“寄给那个朋友”。别的什么都看不到。
- 你的朋友拆开外面的信封，替你把真正的信继续寄出去。这个朋友就是 VPN server。
- 这种包裹方式叫作隧道（tunneling）。

图中标注：
- to: VPN server → 寄往：VPN server（外层信封，蓝）
- to: yourbank.com → 寄往：yourbank.com（内层信封）
- sees only: to VPN server → 只能看到：寄往 VPN server（红）
- you → 你
- cafe wifi → 咖啡馆 wifi
- the bank → 银行

## 第 3 页

对应卡片：`cards/p03.png`

- 标题：3. Why websites think you're in another country.
- Every website sees an address for whoever is asking. That's your IP address.
- With a VPN, the site sees the VPN server's address, not yours.
- Pick a server in Tokyo, and as far as the site can tell, you're in Tokyo.

译：
- 3. 网站为什么以为你在另一个国家。
- 每个网站都会看到发起请求的人的地址。那就是你的 IP 地址。
- 打开 VPN 后，网站看到的是 VPN server 的地址，不是你的。
- 选一台东京的服务器，在网站看来，你就在东京。

图中标注：
- you, in the USA → 你，在美国（灰）
- tunnel → 隧道（蓝）
- you → 你
- VPN server, Tokyo → VPN server，东京（蓝）
- any website → 任意网站
- "hello, visitor from Tokyo!" → “你好，来自东京的访客！”（蓝）
- your real address never reaches the site → 你的真实地址从未到达网站（灰）

## 第 4 页

对应卡片：`cards/p04.png`

- 标题：4. What a VPN doesn't hide.
- You didn't get rid of the person watching. You swapped the cafe for the VPN company.
- They can see where your traffic goes, so who you pick matters more than how fast it is.
- And if you're logged in to Google or Instagram, they still know it's you. A VPN changes your address, not your account.

译：
- 4. VPN 藏不住的东西。
- 你并没有摆脱那个在监视的人。你只是把咖啡馆换成了 VPN 公司。
- 他们能看到你的流量去向，所以你选哪家，比速度快慢更重要。
- 而且如果你登录了 Google 或 Instagram，他们仍然知道是你。VPN 改变的是你的地址，不是你的账号。

图中标注：
- without a VPN → 不用 VPN（灰）
- cafe → 咖啡馆
- the site → 网站
- with a VPN → 用 VPN（蓝）
- the watcher moved here → 监视者挪到了这里（红）
- VPN company → VPN 公司（蓝）
- still sees: logged in as you → 仍能看到：以你的身份登录（红）

## 第 5 页

对应卡片：`cards/p05.png`

- 标题：5. The VPN your company makes you use.
- At work it does the opposite job. The point isn't hiding, it's getting in.
- The company's files and tools sit on a private network you can't reach from the internet.
- The VPN gives your laptop at home a tunnel straight in, as if you were sitting at your desk in the office.
- Some setups send only work stuff through the tunnel, and YouTube goes direct. That's split tunneling.

译：
- 5. 公司让你用的那种 VPN。
- 在工作中，它做的是相反的事。重点不是隐藏，而是进入内部。
- 公司的文件和工具放在一个私有网络里，你从互联网上访问不到。
- VPN 给你在家的笔记本电脑开一条直接进去的隧道，就像你正坐在办公室的工位上。
- 有些配置只让工作内容走隧道，YouTube 则直接连接。这叫作分流隧道（split tunneling）。

图中标注：
- goes direct → 直接连接（灰）
- the internet → 互联网（灰）
- company network → 公司网络（蓝）
- files → 文件
- database → 数据库
- internal tools → 内部工具
- your tunnel → 你的隧道（蓝）
- you, at home → 你，在家

## 第 6 页

对应卡片：`cards/p06.png`

- 标题：6. Why a VPN can slow you down.
- Your data takes a detour now: to the VPN server first, then to the site.
- Every piece also gets wrapped, locked, and unwrapped on the way.
- The farther away the server, the longer the trip.

译：
- 6. VPN 为什么会让你变慢。
- 你的数据现在要绕一段路：先到 VPN server，再到网站。
- 每一份数据在路上还会被包裹、上锁，然后再拆开。
- 服务器离得越远，路程就越长。

图中标注：
- without a VPN → 不用 VPN（灰）
- short trip → 路程短（灰）
- the site → 网站
- far-away VPN server → 远处的 VPN server（蓝）
- with a VPN → 用 VPN（蓝）
- every piece: wrap, lock, travel, unwrap → 每一份：包裹、上锁、传输、拆开（灰）
